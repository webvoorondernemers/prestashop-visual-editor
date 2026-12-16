# PrestaShop Visual Editor

<!-- download:start -->
[![Download latest version](./download.svg)](https://github.com/webvoorondernemers/prestashop-visual-editor/releases/download/v0.1.8/visualeditor.zip)

**v0.1.8** · Pre-release · [Release notes](https://github.com/webvoorondernemers/prestashop-visual-editor/releases/tag/v0.1.8)
<!-- download:end -->

Upload `visualeditor.zip` in PrestaShop Module Manager. Test on a staging shop first.

**webvoorondernemers.nl** · PrestaShop 9

## Free on unlimited domains

**Everyone can use this module free of charge on an unlimited number of domains, including commercial stores and client websites. No subscription or activation key is required.**

Copyright © 2026 webvoorondernemers.nl  
Licensed under the Academic Free License version 3.0 ([AFL-3.0](LICENSE.md)). Please read the license before using, modifying or sharing the module.

## What’s new in 0.1.9

A nine-step tour highlights the controls in the editor. Choose English, Dutch, German, French, Spanish or Polish on the welcome screen. Select **Skip** or press **Esc** to leave at any time. Choose **Help → Restart tour** to try it again. The tour leaves your design unchanged.

The updated **Help** guide includes step-by-step instructions and screenshots in all six languages. You can also extract a copy of the ZIP and open **visualeditor/guide/en.html** offline. Use the language menu to switch languages.

## Getting started

Build a page from scratch, or preview Meridian (watches), Riviera (fashion), Botanica (beauty) and Tempo (sport). Use the Hero banner shortcut on Home. Pages → Footer adds a new section or edits the existing draft. Pages → Contact puts text above the native contact form. PrestaShop still manages the form fields, delivery, account and checkout logic.

Use the installable visualeditor.zip attached to a release. GitHub's automatic source archive has a different folder structure. No account, API key or domain activation is required by this module. The demo images are AI generated. Product previews use the shop's own catalogue.

To export, choose File → Export design → Download file or Copy design. Import with Import design or Paste design, then confirm. A design may contain store-specific content. Do not include production exports in public reports.

Back up your test shop before installing the original ZIP.

One self-contained module. Each shop/language has one draft and publication in PREFIX_visualeditor. Photos go to img/visualeditor/SHOP_ID. Unpublish before uninstall. Removing the module retains these records and files. Back them up alongside the database. Test with JavaScript and GD enabled. The storefront uses client-side rendering. Check SEO, cache, accessibility, forms and theme compatibility before considering production use. Native forms remain managed by PrestaShop. The preview represents layouts, not working checkout forms. The selector loads up to 500 catalogue items on demand without calculating prices and the storefront up to 60 per page. Images and catalogue items are not embedded in exported designs.

## Translation
Duplicate locales/en.json as a two-letter locale such as it.json. Edit language and the values in messages and tour, keep the keys in English. Save UTF-8 JSON. Reload the editor. Missing keys use English. The language selector is browser-local. The six HTML guides are independent printable files. New languages use the English guide unless a guide is added and enabled. New examples use English by default. Choose Dutch in the editor for Dutch sample copy. Your storefront language and saved text stay unchanged. The PrestaShop module entry uses English.

For feedback include PrestaShop, PHP, browser, theme, language, steps, expected and actual behaviour. Remove tokens, customer details and admin URLs from reports.

## What changed in 0.1.8

The editor loads prices only for product cards, grids and price blocks. On product pages the current price follows the theme’s displayed price when a combination changes. PrestaShop handles pricing, discounts, tax and currency formatting.

The editor and storefront now keep a product visible when PrestaShop cannot calculate its price. The price field stays empty in that case. Valid zero prices still use the shop’s currency format.

## Test build 0.1.9
The first screen is an unsaved example. Under Themes choose Start blank to begin with a clean draft. Blank pages inherit the original theme. A product-specific layout without blocks inherits the product template. Use Disabled with blocks to suppress it on one product. Save a version before trying another layout. Invalid placements of Shop content are rejected before publishing. If another tab saves first, export your work before reloading.

