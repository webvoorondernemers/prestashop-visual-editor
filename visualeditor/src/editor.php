<?php
/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
if(!isset($boot,$assets)) exit;
$boot['locales']=[];
foreach(glob(__DIR__.'/../locales/*.json') as $path){
    $code=basename($path,'.json');
    if(preg_match('/^[a-z]{2}(-[A-Z]{2})?$/D',$code)){
        $pack=json_decode(file_get_contents($path),true);
        if(isset($pack['language'],$pack['messages']))$boot['locales'][$code]=$pack;
    }
}
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="author" content="webvoorondernemers.nl"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Visual editor · <?=htmlspecialchars($boot['site']['name'],ENT_QUOTES)?></title>
<link rel="stylesheet" href="<?=$assets?>editor.css?v=018.2"></head>
<body>
<script id="boot" type="application/json"><?=VisualEditor\Document::json($boot)?></script>
<header id="bar" title="Visual editor 0.1.8"></header><div id="work"><nav id="rail"></nav><aside id="panel"></aside>
<main id="stage"><div id="ruler"></div><div id="window"><iframe id="preview" title="Shop preview" sandbox="allow-same-origin"></iframe></div><footer id="trail"></footer></main></div>
<div id="problem" role="alert" hidden></div><dialog id="dialog"></dialog><div role="status" id="toast"></div>
<input type="file" id="importer" hidden accept=".json"><input type="file" id="photo" accept="image/jpeg,image/webp,image/png" hidden>
<script src="<?=$assets?>shop.js?v=018.2"></script><script src="<?=$assets?>editor.js?v=018.2"></script>
</body></html>
