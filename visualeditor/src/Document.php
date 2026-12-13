<?php
/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
namespace VisualEditor;

final class Document
{
    const PAGES = ['home'=>'Home','product'=>'Product page','category'=>'Category','cms'=>'CMS page','search'=>'Search results','manufacturer'=>'Brands','supplier'=>'Suppliers','contact'=>'Contact','cart'=>'Cart','order'=>'Checkout','authentication'=>'Sign in','registration'=>'Sign up','my-account'=>'My account','history'=>'Orders','password'=>'Password','pagenotfound'=>'404 page','new-products'=>'New products','best-sales'=>'Best sellers','prices-drop'=>'Special offers','header'=>'Header & navigation','footer'=>'Footer'];
    const TYPES = ['box','title','text','image','button','rule','space','faq','quote','video','gallery','chips','badge','timer','products','product','price','productname','cover','search','shopname','account','cart','nav','native','logo','contact','category','features','notice','link'];
    static function validate(array $doc,bool $publish=true):array
    {
        if(($doc['schema']??0)!==1 || !is_array($doc['pages']??null) || !is_array($doc['theme']??null) || !is_array($doc['library']??null))throw new \InvalidArgumentException('Invalid design');
        if(strlen(json_encode($doc,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES))>1800000)throw new \InvalidArgumentException('Design exceeds 1.8 MB. Reduce content.');
        foreach(['ink','accent','paper'] as $k)if(!is_string($doc['theme'][$k]??null)||!preg_match('/^#[a-f0-9]{6}$/iD',$doc['theme'][$k]))throw new \InvalidArgumentException('Invalid design');
        foreach($doc['theme'] as $v)if(!is_scalar($v))throw new \InvalidArgumentException('Invalid setting');
        $count=0;$seen=[];$products=[];$shared=[];
        $walk=function($items,$level=0,$active=false,$page='',$mode='') use(&$walk,&$count,&$seen,&$products){
            if($level>10 || !is_array($items)|| !array_is_list($items))throw new \InvalidArgumentException('Invalid layer');
            foreach($items as $item){
                if(++$count>1600||!is_array($item)||!in_array($item['type']??null,self::TYPES,true)||!is_string($item['id']??null)||!preg_match('/^n[a-zA-Z0-9_-]{1,59}$/D',$item['id']))throw new \InvalidArgumentException('Invalid block');
                if(isset($seen[$item['id']]))throw new \InvalidArgumentException('Invalid block');
                $seen[$item['id']]=true;
                foreach($item as $k=>$v){
                    if($k!=='children'&&!is_scalar($v))throw new \InvalidArgumentException('Invalid setting');
                    if(in_array($k,['ids','anchor','url','text','body','label','src','bgImage','alt'],true)&&!is_string($v))throw new \InvalidArgumentException('Invalid setting');
                }
                if($active&&$item['type']==='native'&&($mode!=='replace'||$level!==0))throw new \InvalidArgumentException('Keep one Shop content block at the top level.');
                if($active&&in_array($item['type'],['products','price','productname','cover','product'],true)){
                    $ids=trim($item['ids']??'');
                    if($ids===''&&$page!=='product')throw new \InvalidArgumentException('Select a product for this block.');
                    if($ids!==''){
                        if(!preg_match('/^[1-9]\d*(\s*,\s*[1-9]\d*)*$/D',$ids)||($item['type']!=='products'&&str_contains($ids,',')))throw new \InvalidArgumentException('Check product IDs');
                        foreach(explode(',',$ids) as $id)$products[(int)$id]=true;
                    }
                }
                if($item['type']==='box')$walk($item['children']??null,$level+1,$active,$page,$mode);
                elseif(array_key_exists('children',$item))throw new \InvalidArgumentException('Invalid layer');
            }
        };
        $sets=[];
        foreach($doc['pages'] as $name=>$pg){
            $parts=explode(':',(string)$name);
            if(!isset(self::PAGES[$parts[0]])||count($parts)>2||(isset($parts[1])&&(!in_array($parts[0],['product','category','cms','manufacturer','supplier'],true)||!preg_match('/^[1-9]\d*$/D',$parts[1])))||!in_array($pg['mode']??'', ['before','after','replace','off'],true))throw new \InvalidArgumentException('Unknown page');
            $active=$publish&&$pg['mode']!=='off'&&!empty($pg['nodes']);
            $products=[];
            $walk($pg['nodes']??null,0,$active,$parts[0],$pg['mode']);
            if(!$active)continue;
            if(in_array($parts[0],['header','footer'],true))$shared+=$products;
            else $sets[]=[$products,$parts[0]==='product'?1:0];
            $native=count(array_filter($pg['nodes'],fn($n)=>$n['type']==='native'));
            if($native>1||($pg['mode']==='replace'&&!in_array($parts[0],['home','header','footer','cms','pagenotfound'],true)&&$native!==1))throw new \InvalidArgumentException('Keep one Shop content block at the top level.');
        }
        $sets[]=[[],0];
        foreach($sets as [$ids,$reserve])if(count($ids+$shared)+$reserve>60)throw new \InvalidArgumentException('Up to 60 distinct products per page.');
        $walk($doc['library']);
        return $doc;
    }
    static function blank():array{return ['schema'=>1,'pages'=>[],'theme'=>['ink'=>'#202a2a','accent'=>'#90432e','paper'=>'#faf8f3','font'=>'Arial','heading'=>'Georgia','radius'=>5],'library'=>[]];}
    static function file(array $file,string $dir):string
    {
        if(($file['error']??1)!==0||$file['size']>8000000||!is_uploaded_file($file['tmp_name']))throw new \InvalidArgumentException('Choose an image under 8 MB.');
        $f=$file['tmp_name'];$info=@getimagesize($f);
        if(!$info || $info[0]*$info[1]>20000000||!in_array($info[2],[IMAGETYPE_JPEG,IMAGETYPE_PNG,IMAGETYPE_WEBP],true))throw new \InvalidArgumentException('Use JPG, PNG or WebP up to 20 MP.');
        $img=@imagecreatefromstring(file_get_contents($f));
        if(!$img)throw new \InvalidArgumentException('Cannot read image.');
        if(max(imagesx($img),imagesy($img))>2200)$img=imagescale($img,(int)round(imagesx($img)*2200/max(imagesx($img),imagesy($img))));
        if(!is_dir($dir)&&!mkdir($dir,0755,true))throw new \RuntimeException('Cannot save image.');
        $name=bin2hex(random_bytes(12)).'.png';
        imagesavealpha($img,true);
        if(function_exists('imagewebp')){
            $name=substr($name,0,-3).'webp';$ok=imagewebp($img,$dir.'/'.$name,86);
        }else $ok=imagepng($img,$dir.'/'.$name);
        if(!$ok||!is_file($dir.'/'.$name))throw new \RuntimeException('Cannot save image.');
        return $name;
    }
    static function json($data):string{return json_encode($data,JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_QUOT|JSON_HEX_APOS|JSON_UNESCAPED_SLASHES|JSON_INVALID_UTF8_SUBSTITUTE|JSON_THROW_ON_ERROR);}
}
