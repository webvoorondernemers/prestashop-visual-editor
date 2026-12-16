<?php
/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
if (!defined('_PS_VERSION_')) exit;
use VisualEditor\Document;
class AdminVisualEditorController extends ModuleAdminController
{
    public function displayAjaxVisualDocument()
    {
        $this->initContent();
    }
    public function initContent()
    {
        $ctx=$this->context;
        if(!$ctx->employee->isLoggedBack()||!$this->access('edit')||!$this->checkToken()||!$this->module->active){http_response_code(403);exit('Access denied. Open Visual editor from Module Manager.');}
        if(Shop::isFeatureActive()&&Shop::getContext()!==Shop::CONTEXT_SHOP)exit('Select a single shop first.');
        $langs=Language::getLanguages(true,$ctx->shop->id);
        $lang=(int)Tools::getValue('sbLang',Configuration::get('PS_LANG_DEFAULT'));
        if(!in_array($lang,array_column($langs,'id_lang')))exit('Choose an active language.');
        $nonce=hash_hmac('sha256','visualeditor|'.(int)$ctx->employee->id.'|'.(int)$ctx->shop->id.'|'.$lang.'|'.(string)$ctx->employee->passwd,_COOKIE_KEY_);
        $dir=_PS_IMG_DIR_.'visualeditor/'.(int)$ctx->shop->id;
        $url=_PS_IMG_.'visualeditor/'.(int)$ctx->shop->id.'/';
        header('Cache-Control: private, no-store');
        header('Referrer-Policy: same-origin');
        header('X-Frame-Options: SAMEORIGIN');
        if($_SERVER['REQUEST_METHOD']==='POST'){
            header('Content-Type: application/json');header('X-Editor-Response: document');
            try{
                if(!empty($_SERVER['CONTENT_LENGTH'])&&!$_POST&&!$_FILES)throw new InvalidArgumentException('File too large');
                if(!hash_equals($nonce,(string)($_POST['veToken']??'')))throw new RuntimeException(isset($_POST['veToken'])?'Check your login and try again.':'Invalid setting');
                if(isset($_FILES['photo']))$result=['url'=>$url.Document::file($_FILES['photo'],$dir)];
                else {
                    $input=json_decode($_POST['vePayload']??'',true,40,JSON_THROW_ON_ERROR);
                    if (($input['action'] ?? '') === 'catalogue') {
                        $result = ['products' => $this->module->editorProducts($lang, $input)];
                    } else {
                        if (!in_array($input['action'] ?? null, ['save','snapshot','publish','withdraw'], true)) {
                            throw new InvalidArgumentException('Invalid setting');
                        }
                        $result = $this->module->persist($lang,$input);
                    }
                }
                echo Document::json($result);
            }catch(Throwable $e){http_response_code($e->getCode()===409?409:400);echo Document::json(['error'=>in_array(get_class($e),['InvalidArgumentException','RuntimeException'],true)?$e->getMessage():'Save failed']);}
            exit;
        }
        $site=$this->module->site($lang);
        $site['media']=array_map(fn($p)=>$url.basename($p),array_slice(glob($dir.'/*.{webp,png}',GLOB_BRACE)?:[],-100));
        $site['languages']=array_map(fn($l)=>['id'=>$l['id_lang'],'name'=>$l['iso_code']],$langs);
        $site['cms']=array_map(fn($p)=>['id'=>$p['id_cms'],'name'=>$p['meta_title'],'url'=>$ctx->link->getCMSLink((int)$p['id_cms'],null,true,$lang)],CMS::listCms($lang)?:[]);
        $site['categories']=array_map(fn($r)=>['id'=>$r['id_category'],'name'=>$r['name'],'url'=>$ctx->link->getCategoryLink((int)$r['id_category'],null,$lang)],Category::getSimpleCategories($lang)?:[]);
        $site['back']=$ctx->link->getAdminLink('AdminDashboard');
        $state = $this->module->state($lang);
        if (!$state['rev']) {
            // The first-run sample has a three-product grid. No price calculation during boot.
            $site['products'] = $this->module->editorProducts($lang, ['mode'=>'sample']);
        }
        $boot=['site'=>$site,'token'=>$nonce,'pages'=>Document::PAGES,'types'=>Document::TYPES,'state'=>$state];
        $assets=$this->module->getPathUri().'assets/';
        $boot['tourScope']=substr(hash('sha256',$assets.':'.(int)$ctx->shop->id.':'.(int)$ctx->employee->id),0,20);
        require _PS_MODULE_DIR_.'visualeditor/src/editor.php';
        exit;
    }
}
