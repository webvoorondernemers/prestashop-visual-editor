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
        $this->version='0.1.9';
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
    private function formatCataloguePrice(int $productId, string $currencyCode): string
    {
        try {
            $amount = Product::getPriceStatic($productId, Product::getTaxCalculationMethod() == PS_TAX_INC);
            // A missing combination can have no amount. Zero is a valid price.
            if (!is_numeric($amount) || !is_finite((float) $amount)) {
                return '';
            }
            return $this->context->getCurrentLocale()->formatPrice($amount, $currencyCode);
        } catch (Throwable $e) {
            error_log('VisualEditor price for product '.$productId.': '.get_class($e));
            return '';
        }
    }

    // Only the authenticated editor may request a list. A list never includes prices.
    public function editorProducts(int $lang, array $input): array
    {
        $mode = $input['mode'] ?? '';
        if ($mode === 'picker' || $mode === 'sample') {
            return $this->catalogue($lang, [], [], true, $mode === 'picker' ? 500 : 3);
        }
        if ($mode !== 'preview') {
            throw new InvalidArgumentException('Invalid setting');
        }
        foreach (['ids','prices'] as $field) {
            $values = $input[$field] ?? null;
            if (!is_array($values) || count($values) > 60) {
                throw new InvalidArgumentException('Invalid setting');
            }
            foreach ($values as $value) {
                if (!is_int($value) || $value < 1) {
                    throw new InvalidArgumentException('Invalid setting');
                }
            }
        }
        return $this->catalogue($lang, $input['ids'], $input['prices'], true);
    }

    public function catalogue(int $lang, array $ids, array $prices, bool $editor = false, int $listLimit = 0): array
    {
        $list = $editor && in_array($listLimit, [3,500], true);
        $ids = array_unique(array_map('intval', $ids));
        if (!$ids && !$list) {
            return [];
        }
        $context = $this->context;
        $link = $context->link;
        $shop = (int) $context->shop->id;
        $filter = $list ? '' : ' AND p.id_product IN ('.implode(',', $ids).')';
        $rows = Db::getInstance()->executeS(
            'SELECT p.id_product AS id, p.show_price, pl.name, pl.link_rewrite, im.id_image
             FROM '._DB_PREFIX_.'product_shop p
             JOIN '._DB_PREFIX_.'product_lang pl ON p.id_product = pl.id_product
                 AND pl.id_lang = '.$lang.' AND pl.id_shop = '.$shop.'
             LEFT JOIN '._DB_PREFIX_.'image_shop im ON im.id_product = p.id_product
                 AND im.id_shop = p.id_shop AND im.cover = 1
             WHERE p.id_shop = '.$shop." AND p.active = 1 AND p.visibility IN ('both','catalog')"
             .$filter.' ORDER BY p.id_product LIMIT '.($list ? $listLimit : 60)
        );
        $currencyCode = (string) ($context->currency->iso_code ?? '');
        $showPrices = !$list && $prices && $currencyCode !== ''
            && !Configuration::get('PS_CATALOG_MODE')
            && ($editor || Group::getCurrent()->show_prices);

        $out = [];
        foreach ($rows ?: [] as $row) {
            $id = (int) $row['id'];
            try {
                if (!$editor && !Product::checkAccessStatic($id, (int) ($context->customer->id ?? 0))) {
                    continue;
                }
                $out[] = [
                    'id' => $id,
                    'name' => $row['name'],
                    'url' => $link->getProductLink($id, $row['link_rewrite'], null, null, $lang, $shop),
                    'img' => $row['id_image']
                        ? preg_replace('~^//~', 'https://', $link->getImageLink($row['link_rewrite'], (int) $row['id_image']))
                        : '',
                    'price' => $showPrices && !empty($row['show_price']) && in_array($id, $prices, true)
                        ? $this->formatCataloguePrice($id, $currencyCode) : '',
                ];
            } catch (Throwable $e) {
                error_log('VisualEditor product '.$id.': '.get_class($e));
            }
        }
        return $out;
    }

    public function pageProducts(int $lang, array $pages, int $current): array
    {
        $ids = $prices = [];
        $collect = function ($nodes) use (&$collect, &$ids, &$prices, $current) {
            foreach ($nodes as $node) {
                if (isset($node['children'])) {
                    $collect($node['children']);
                }
                $type = $node['type'];
                if (!in_array($type, ['products','product','price','productname','cover'], true)) {
                    continue;
                }
                $selected = array_filter(array_map('intval', explode(',', (string) ($node['ids'] ?? ''))));
                if (!$selected && $current) {
                    // The native product price is already rendered by the theme and follows combinations.
                    if ($type !== 'price') {
                        $ids[$current] = $current;
                    }
                    continue;
                }
                foreach ($selected as $id) {
                    $ids[$id] = $id;
                    if (in_array($type, ['product','products','price'], true)) {
                        $prices[$id] = $id;
                    }
                    if ($type !== 'products') {
                        break;
                    }
                }
            }
        };
        foreach ($pages as $page) {
            $collect($page['nodes']);
        }
        return $this->catalogue($lang, array_values($ids), array_values($prices));
    }



    public function site($lang){
        $c=$this->context;$link=$c->link;
        $urls=[];
        foreach(['index','cart','my-account','contact','search','order','authentication','new-products','best-sales','prices-drop'] as $page)$urls[$page]=$link->getPageLink($page,true,$lang);
        return ['name'=>Configuration::get('PS_SHOP_NAME'),'base'=>$link->getBaseLink(),'urls'=>$urls,'lang'=>$lang,
            'logo'=>_PS_IMG_.Configuration::get('PS_LOGO'),'products'=>[]];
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
            $site=$this->site($lang);
            $site['products']=$this->pageProducts($lang,$pages,$page==='product'?$id:0);
            if($page==='category'&&$id){$category=new Category($id,$lang);if(Validate::isLoadedObject($category))$site['category']=$category->name;}
            $data=['site'=>$site,'current'=>$page==='product'?$id:0,'key'=>$key,'theme'=>$doc['theme'],'pages'=>$pages];
            $path=htmlspecialchars($this->_path.'assets/',ENT_QUOTES);
            $html='<link rel="stylesheet" href="'.$path.'shop.css?v='.$this->version.'"><script id="visualeditor-data" type="application/json">'.Document::json($data).'</script><script defer src="'.$path.'shop.js?v='.$this->version.'.2"></script>';
            $pos=strripos($params['html'],'</body>');
            $params['html']=substr_replace($params['html'],$html,$pos,0);
        }catch(Throwable $e){error_log('VisualEditor: '.get_class($e).' '.$e->getMessage());}
    }
}
