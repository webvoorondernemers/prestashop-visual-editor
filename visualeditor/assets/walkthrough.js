/**
 * Copyright © 2026 webvoorondernemers.nl
 * Licensed under the Academic Free License version 3.0
 * SPDX-License-Identifier: AFL-3.0
 */
'use strict';
function createEditorTour({frame, packs, language, setLanguage, tr, scope}) {
    const root = document.getElementById('ve-tour');
    const card = root.querySelector('article');
    const focus = root.querySelector('.ve-spot');
    const heading = root.querySelector('h2');
    const description = root.querySelector('p');
    const count = root.querySelector('small');
    const meter = root.querySelector('progress');
    const select = root.querySelector('select');
    const [skip, previous, next] = card.querySelectorAll('button');
    const rail = document.getElementById('rail');
    const key = 'visualeditor.tour.v1.' + (scope || location.pathname);
    const targets = [
        '#pagebtn', '#rail [data-a="mode:looks"]', '#window',
        '#rail [data-a="mode:add"]', '#rail [data-a="mode:layers"]',
        '.devices', '#rail [data-a="mode:time"]', '#bar [data-a="publish"]',
        '#rail [data-a="help"]'
    ];
    let step = 0, scroll = 0, returnFocus, raf = 0;
    const words = () => packs[language()].tour || packs.en.tour;
    function remember() {
        for (const storage of ['localStorage','sessionStorage']) {
            try { window[storage].setItem(key,'1'); return; } catch {}
        }
    }
    function seen() {
        return ['localStorage','sessionStorage'].some(storage => {
            try { return window[storage].getItem(key) === '1'; } catch { return false; }
        });
    }
    function rectForStep() {
        let target = document.querySelector(targets[step-1]);
        if (rail.contains(target)) {
            const bounds = rail.getBoundingClientRect();
            const r = target.getBoundingClientRect();
            if (r.top < bounds.top || r.bottom > bounds.bottom) {
                rail.scrollTop += r.top - bounds.top - (bounds.height - r.height) / 2;
            }
        }
        // Device controls are hidden on narrow screens. Point to the preview size instead.
        if (step === 6 && !target.offsetWidth) target = document.getElementById('ruler');
        const rect = target.getBoundingClientRect();
        if (step !== 3) return rect;
        const viewport = frame.getBoundingClientRect();
        const scale = viewport.width / frame.offsetWidth;
        for (const el of frame.contentDocument.querySelectorAll('.sbx-title')) {
            const r = el.getBoundingClientRect();
            const x = viewport.x + r.x * scale, y = viewport.y + r.y * scale;
            const width = r.width * scale, height = r.height * scale;
            if (width > 12 && height > 8 && y >= rect.top && y + height <= rect.bottom) {
                return {x,y,width,height};
            }
        }
        return document.getElementById('ruler').getBoundingClientRect();
    }
    function position() {
        if (!root.open) return;
        card.style.width = '';
        const w = root.clientWidth, h = root.clientHeight;
        const margin = 12, gap = 16;
        const clamp = (x, max) => Math.max(margin, Math.min(x, max-margin));
        card.style.maxHeight = (h-2*margin)+'px';
        let cw = card.offsetWidth, ch = card.offsetHeight;
        let x = (w-cw)/2, y = (h-ch)/2;
        focus.hidden = !step;
        if (step) {
            const rect = rectForStep();
            const left = Math.max(4,rect.x-3), top = Math.max(4,rect.y-3);
            const right = Math.min(w-4,rect.x+rect.width+3), bottom = Math.min(h-4,rect.y+rect.height+3);
            focus.hidden = right<=left || bottom<=top;
            Object.assign(focus.style,{left:left+'px',top:top+'px',width:(right-left)+'px',height:(bottom-top)+'px'});
            if (!focus.hidden) {
                const rightSpace = w-right-gap-margin, leftSpace = left-gap-margin;
                // On short screens place a narrower card beside the selected control.
                const side = Math.floor(Math.max(rightSpace,leftSpace));
                if (side >= 284 && side < cw && Math.max(h-bottom,top) < ch+gap+margin) {
                    card.style.width = side+'px';
                    cw = card.offsetWidth; ch = card.offsetHeight;
                }
                if (rightSpace>=cw || leftSpace>=cw) {
                    x = rightSpace>=cw ? right+gap : left-gap-cw;
                    y = clamp((top+bottom-ch)/2,h-ch);
                } else {
                    const down = h-bottom-gap-margin, up = top-gap-margin;
                    card.style.maxHeight = Math.max(1,up,down)+'px';
                    ch = card.offsetHeight;
                    x = clamp((left+right-cw)/2,w-cw);
                    y = down>=up ? bottom+gap : top-gap-ch;
                }
            }
        }
        card.style.left = Math.round(x)+'px';
        card.style.top = Math.round(y)+'px';
    }
    function schedule() {
        if (!root.open || raf) return;
        raf = requestAnimationFrame(()=>{raf=0;position()});
    }
    function renderStep(languageChanged=false) {
        const t = words(), total = targets.length;
        const [title,copy] = t.steps[step];
        heading.textContent = title;
        description.textContent = copy.replace(/\[([^\]]+)\]/g, (_,k)=>tr(k));
        count.textContent = step ? t.progress.replace('{n}',step).replace('{total}',total) : tr('Visual editor');
        meter.hidden = !step;
        meter.max = total;
        meter.value = step;
        meter.setAttribute('aria-label',count.textContent);
        select.hidden = step !== 0;
        select.value = language();
        select.setAttribute('aria-label',tr('Editor language'));
        previous.hidden = !step;
        previous.textContent = t.previous;
        skip.textContent = t.skip;
        next.textContent = !step ? t.start : step===total ? t.finish : t.next;
        focus.setAttribute('aria-label',next.textContent);
        card.scrollTop = 0;
        position();
        if (!languageChanged) next.focus({preventScroll:true});
    }
    function open() {
        if (root.open) return;
        returnFocus = document.activeElement;
        scroll = rail.scrollTop;
        step = 0;
        root.showModal();
        renderStep();
        window.addEventListener('resize',schedule);
        frame.contentWindow.addEventListener('scroll',schedule);
        document.fonts.ready.then(schedule);
    }
    function exit() {
        remember();
        cancelAnimationFrame(raf);raf=0;
        window.removeEventListener('resize',schedule);
        frame.contentWindow.removeEventListener('scroll',schedule);
        root.close();
        rail.scrollTop = scroll;
        const target = returnFocus?.isConnected && returnFocus !== document.body ? returnFocus : rail.querySelector('[data-a="help"]');
        target?.focus({preventScroll:true});
    }
    function forward() {
        if (step === targets.length) return exit();
        step++;renderStep();
    }
    function back() { if (step) { step--;renderStep(); } }
    for (const [id,pack] of Object.entries(packs)) select.add(new Option(pack.language,id));
    select.addEventListener('change',()=>{setLanguage(select.value);renderStep(true)});
    next.onclick = focus.onclick = forward;
    skip.onclick = exit;
    previous.onclick = back;
    root.addEventListener('cancel',e=>{e.preventDefault();exit()});
    root.addEventListener('keydown',e=>{
        e.stopPropagation();
        if (e.target===select) return;
        if (e.key==='ArrowRight' || e.key==='ArrowLeft') {
            e.preventDefault();
            if (e.key==='ArrowRight') forward(); else back();
        }
    });
    return {open, start:()=>{if(!seen())open()},restartLabel:()=>words().restart};
}
