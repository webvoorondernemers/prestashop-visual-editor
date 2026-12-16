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
<link rel="stylesheet" href="<?=$assets?>editor.css?v=019"><link rel="stylesheet" href="<?=$assets?>walkthrough.css?v=019"></head>
<body>
<script id="boot" type="application/json"><?=VisualEditor\Document::json($boot)?></script>
<header id="bar" title="Visual editor 0.1.9"></header><div id="work"><nav id="rail"></nav><aside id="panel"></aside>
<main id="stage"><div id="ruler"></div><div id="window"><iframe id="preview" title="Shop preview" sandbox="allow-same-origin"></iframe></div><footer id="trail"></footer></main></div>
<div id="problem" role="alert" hidden></div><dialog id="dialog"></dialog><div role="status" id="toast"></div>
<dialog id="ve-tour" aria-labelledby="ve-tour-title" aria-describedby="ve-tour-description">
    <button type="button" class="ve-spot" tabindex="-1" hidden></button>
    <article>
        <small></small><h2 id="ve-tour-title" aria-live="polite"></h2>
        <p id="ve-tour-description"></p><select></select><progress></progress>
        <footer><button type="button"></button><button type="button"></button><button type="button" class="primary"></button></footer>
    </article>
</dialog>
<input type="file" id="importer" hidden accept=".json"><input type="file" id="photo" accept="image/jpeg,image/webp,image/png" hidden>
<script src="<?=$assets?>shop.js?v=019"></script><script src="<?=$assets?>walkthrough.js?v=019"></script><script src="<?=$assets?>editor.js?v=019"></script>
</body></html>
