<?php
/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
if (!defined('_PS_VERSION_')) exit;
require_once __DIR__.'/src/Document.php';
use VisualEditor\Document;

class Visualeditor extends Module
{
    public function __construct()
    {
        $this->name='visualeditor';
        $this->version='0.1.6';
        $this->author='webvoorondernemers.nl';
        $this->tab='front_office_features';
        $this->bootstrap=true;
        $this->need_instance=0;
        $this->ps_versions_compliancy=['min'=>'9.0.0','max'=>'9.99.99'];
        $this->tabs=[['name'=>'Visual editor','class_name'=>'AdminVisualEditor','parent_class_name'=>'AdminParentThemes','visible'=>true,'icon'=>'dashboard_customize']];
        parent::__construct();
        $this->displayName='Visual editor';
        $this->description='Design storefront pages, layouts and reusable sections.';
    }
    public function install()
    {
        return parent::install() && Db::getInstance()->execute('CREATE TABLE IF NOT EXISTS '._DB_PREFIX_.'visualeditor (
        shop INT UNSIGNED NOT NULL, lang INT UNSIGNED NOT NULL, rev INT UNSIGNED NOT NULL DEFAULT 0,
        draft MEDIUMTEXT, live MEDIUMTEXT, history LONGTEXT, PRIMARY KEY(shop,lang)) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4')
        && $this->registerHook('actionOutputHTMLBefore');
    }
    public function getContent(){
        return '<a class="btn btn-primary" href="'.htmlspecialchars($this->context->link->getAdminLink('AdminVisualEditor'),ENT_QUOTES).'">Open visual editor</a><p>webvoorondernemers.nl</p><p>Drafts, publications and uploads are retained after uninstall.</p>';
    }
    public function state($lang,$front=false){
        $fields=$front?'live':'rev,draft,live,history';
        $r=Db::getInstance()->getRow('SELECT '.$fields.' FROM '._DB_PREFIX_.'visualeditor WHERE shop='.(int)$this->context->shop->id.' AND lang='.(int)$lang,false)?:[];
        if($front)return json_decode($r['live']??'null',true);
        return ['rev'=>(int)($r['rev']??0),'draft'=>json_decode($r['draft']??'null',true)?:Document::blank(),'live'=>json_decode($r['live']??'null',true),'history'=>json_decode($r['history']??'[]',true)?:[]];
    }
    public function persist($lang,$input){
        $db=Db::getInstance();$shop=(int)$this->context->shop->id;$lang=(int)$lang;
        $db->execute("INSERT IGNORE INTO "._DB_PREFIX_."visualeditor (shop,lang) VALUES ($shop,$lang)");
        $s=$this->state($lang);$rev=$s['rev'];
        if($rev!==($input['rev']??null))throw new RuntimeException('This design changed elsewhere. Export your work before reloading.',409);
        $doc=Document::validate($input['doc'],$input['action']==='publish');
        $live=$s['live'];$h=$s['history'];
        if(in_array($input['action'],['publish','withdraw','snapshot'],true)){
            $old=$input['action']==='snapshot'?$doc:$live;
            if($old)array_unshift($h,['at'=>date('d-m-Y H:i:s'),'doc'=>$old]);
            $h=array_slice($h,0,10);
            while(strlen(Document::json($h))>6000000)array_pop($h);
            if($input['action']!=='snapshot')$live=$input['action']==='publish'?$doc:null;
        }
        $encode=fn($v)=>'FROM_BASE64(\''.base64_encode(Document::json($v)).'\')';
        $sql='UPDATE '._DB_PREFIX_.'visualeditor SET rev=rev+1,draft='.$encode($doc);
        if($input['action']!=='save')$sql.=',live='.$encode($live).',history='.$encode($h);
        if(!$db->execute($sql." WHERE shop=$shop AND lang=$lang AND rev=$rev"))throw new RuntimeException('Save failed');
        if((int)$db->Affected_Rows()!==1)throw new RuntimeException('This design changed elsewhere. Export your work before reloading.',409);
        if($input['action']==='save')return ['rev'=>$rev+1];
        return ['rev'=>$rev+1,'live'=>$live,'history'=>$h];
    }
    public function catalogue($lang,$ids=null){
        $c=$this->context;$ln=$c->link;$shop=(int)$c->shop->id;$lang=(int)$lang;
        $filter=$ids===null?'':' AND p.id_product IN ('.implode(',',array_merge([0],array_map('intval',$ids))).')';
        $rows=Db::getInstance()->executeS('SELECT p.id_product AS id,pl.name,pl.link_rewrite,im.id_image FROM '._DB_PREFIX_.'product_shop p JOIN '._DB_PREFIX_.'product_lang pl ON p.id_product=pl.id_product AND pl.id_lang='.$lang.' AND pl.id_shop='.$shop.' LEFT JOIN '._DB_PREFIX_.'image_shop im ON im.id_product=p.id_product AND im.id_shop=p.id_shop AND im.cover=1 WHERE p.id_shop='.$shop." AND p.active=1 AND p.visibility IN ('both','catalog') ".$filter.' ORDER BY p.id_product LIMIT '.($ids===null?500:60));
        $out=[];
        foreach($rows as $r){
            $id=(int)$r['id'];
            if($ids!==null&&!Product::checkAccessStatic($id,(int)($c->customer->id??0)))continue;
            $out[]=['id'=>$id,'name'=>$r['name'],'url'=>$ln->getProductLink($id,$r['link_rewrite'],null,null,$lang,$shop),
            'img'=>$r['id_image']?preg_replace('~^//~','https://',$ln->getImageLink($r['link_rewrite'],(int)$r['id_image'])):'',
            'price'=>($c->currency&&$c->currency->iso_code&&!Configuration::get('PS_CATALOG_MODE')&&($ids===null||Group::getCurrent()->show_prices))?$c->getCurrentLocale()->formatPrice(Product::getPriceStatic($id,Product::getTaxCalculationMethod() == PS_TAX_INC),$c->currency->iso_code):''];
        }
        return $out;
    }
    public function site($lang,$ids=null){
        $c=$this->context;$link=$c->link;
        $urls=[];
        foreach(['index','cart','my-account','contact','search','order','authentication','new-products','best-sales','prices-drop'] as $page)$urls[$page]=$link->getPageLink($page,true,$lang);
        return ['name'=>Configuration::get('PS_SHOP_NAME'),'base'=>$link->getBaseLink(),'urls'=>$urls,'lang'=>$lang,
            'logo'=>_PS_IMG_.Configuration::get('PS_LOGO'),'products'=>$this->catalogue($lang,$ids)];
    }
    public function hookActionOutputHTMLBefore($params)
    {
        try {
            $c=$this->context;
            if(!($c->controller instanceof FrontController)||!isset($params['html'])||!is_string($params['html'])||!empty($c->controller->ajax)||stripos($params['html'],'</body>')===false)return;
            $lang=(int)$c->language->id;$doc=$this->state($lang,true);
            if(!$doc)return;
            $page=$c->controller->php_self??'';
            if($page==='index')$page='home';
            if(!isset(Document::PAGES[$page]))return;
            $id=in_array($page,['product','category','cms','manufacturer','supplier'],true)?(int)Tools::getValue('id_'.$page):0;
            $key=!empty($doc['pages'][$page.':'.$id]['nodes'])?$page.':'.$id:$page;
            $pages=[];
            foreach(['header',$key,'footer'] as $k){
                $pg=$doc['pages'][$k]??null;
                if($pg&&!empty($pg['nodes'])&&$pg['mode']!=='off')$pages[$k]=$pg;
            }
            if(!$pages)return;
            $ids=$page==='product'?[$id]:[];
            $collect=function($nodes)use(&$collect,&$ids){foreach($nodes as $n){
                if(in_array($n['type'],['products','product','price','productname','cover'],true))$ids=array_merge($ids,array_map('intval',explode(',',(string)($n['ids']??''))));
                if(isset($n['children']))$collect($n['children']);
            }};
            foreach($pages as $pg)$collect($pg['nodes']);
            $site=$this->site($lang,array_values(array_unique($ids)));
            if($page==='category'&&$id){$category=new Category($id,$lang);if(Validate::isLoadedObject($category))$site['category']=$category->name;}
            $data=['site'=>$site,'current'=>$page==='product'?$id:0,'key'=>$key,'theme'=>$doc['theme'],'pages'=>$pages];
            $path=htmlspecialchars($this->_path.'assets/',ENT_QUOTES);
            $html='<link rel="stylesheet" href="'.$path.'shop.css?v='.$this->version.'"><script id="visualeditor-data" type="application/json">'.Document::json($data).'</script><script defer src="'.$path.'shop.js?v='.$this->version.'"></script>';
            $pos=strripos($params['html'],'</body>');
            $params['html']=substr_replace($params['html'],$html,$pos,0);
        }catch(Throwable $e){error_log('VisualEditor: '.get_class($e).' '.$e->getMessage());}
    }
}
