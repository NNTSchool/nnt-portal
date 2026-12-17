/* NNT full listening mock engine. One engine for both tracks.
   IELTS  : one recording, four sections on four pages, the student may move between pages while the audio runs. One play, no pause, no position bar.
   MULTI  : six recordings, one page per recording. Each file is played once (it already holds both plays). A 10-second interval comes before every next file.
   Flow   : intro -> notes (sound only) -> exam -> result and analysis. */
(function(g){
"use strict";
var BANDS = [[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[2,2],[1,1]];
var RB = [[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5],[0,2]];
function rband(n){ for (var i = 0; i < RB.length; i++) if (n >= RB[i][0]) return RB[i][1]; return 0; }
function band(n){ for (var i = 0; i < BANDS.length; i++) if (n >= BANDS[i][0]) return BANDS[i][1]; return 0; }
function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function norm(s){ return String(s == null ? "" : s).toLowerCase().replace(/[‘’`´]/g, "'").replace(/-/g, " ").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim(); }
function mmss(t){ t = Math.max(0, Math.round(t)); return Math.floor(t / 60) + ":" + ("0" + (t % 60)).slice(-2); }

var CSS = ''
+ '.mx{--ink:#18233f;--mut:#62708f;--line:#d5dbe8;--acc:#c8102e;--blue:#1f4fbf;--soft:#f3f6fc;--ok:#12805c;--bad:#c62828;font-family:Arial,Helvetica,sans-serif;color:var(--ink);background:#fff;min-height:100vh;display:flex;flex-direction:column}'
+ '.mx *{box-sizing:border-box}.mx button,.mx input,.mx select,.mx textarea{font:inherit}'
+ '.mx .top{display:flex;align-items:center;gap:14px;padding:10px 18px;background:#14234a;color:#fff;flex:0 0 auto}'
+ '.mx .top b{font-size:17px;letter-spacing:.2px}.mx .top .sp{flex:1}.mx .top .st{font-size:13px;opacity:.9}'
+ '.mx .tag{background:var(--acc);color:#fff;border-radius:5px;padding:3px 9px;font-weight:700;font-size:12px;letter-spacing:.6px}'
+ '.mx .wrap{max-width:1020px;margin:0 auto;width:100%;padding:22px 20px 40px}'
+ '.mx h1{font-size:26px;margin:6px 0 10px}.mx h2{font-size:20px;margin:4px 0 8px}.mx p{line-height:1.55}.mx .mut{color:var(--mut)}'
+ '.mx .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:16px 0}'
+ '.mx .cd{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:var(--soft)}.mx .cd b{display:block;margin-bottom:4px}.mx .cd small{color:var(--mut);line-height:1.45;display:block}'
+ '.mx .rn{display:inline-flex;width:26px;height:26px;border-radius:50%;background:var(--blue);color:#fff;align-items:center;justify-content:center;font-weight:700;margin-bottom:6px}'
+ '.mx .go{background:var(--acc);color:#fff;border:0;border-radius:9px;padding:12px 26px;font-weight:700;font-size:16px;cursor:pointer}.mx .go:disabled{opacity:.45;cursor:not-allowed}'
+ '.mx .pill{background:#fff;border:1px solid var(--line);border-radius:999px;padding:8px 16px;cursor:pointer;font-weight:700;color:var(--ink)}'
+ '.mx .pill.on{background:var(--ink);color:#fff;border-color:var(--ink)}'
+ '.mx .gate{position:fixed;inset:0;background:rgba(10,20,50,.93);z-index:50;display:flex;align-items:center;justify-content:center;padding:20px}'
+ '.mx .gate>div{background:#fff;border-radius:16px;max-width:520px;padding:28px 26px;text-align:center}.mx .gate .big{font-size:56px}'
+ '.mx .notes textarea{width:100%;min-height:340px;border:1px solid var(--line);border-radius:10px;padding:12px;font-size:16px;line-height:1.5;resize:vertical}'
+ '.mx .bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap;height:auto;overflow:visible;background:none;border-radius:0}'
+ '.mx .aud{display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line);border-radius:10px;padding:8px 14px;font-size:14px}.mx .aud i{width:10px;height:10px;border-radius:50%;background:#aaa;display:inline-block}.mx .aud.on i{background:var(--acc);animation:mxp 1s infinite}'
+ '@keyframes mxp{50%{opacity:.25}}'
+ '.mx .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 4px}.mx .tab{border:1px solid var(--line);background:#fff;border-radius:8px 8px 0 0;padding:9px 16px;cursor:pointer;font-weight:700;color:var(--ink)}.mx .tab.on{background:var(--ink);color:#fff;border-color:var(--ink)}.mx .tab small{display:block;font-weight:400;font-size:11px;opacity:.85}'
+ '.mx .paper{border:1px solid var(--line);border-radius:0 10px 10px 10px;padding:18px 20px;background:#fff;line-height:1.6}'
+ '.mx .qh{background:#14234a;color:#fff;border-radius:8px;padding:9px 14px;margin:18px 0 10px;font-weight:700}.mx .qh:first-child{margin-top:0}'
+ '.mx .ins{color:#3d4b6b;margin:6px 0;font-size:15px}.mx .ins b{color:var(--ink)}'
+ '.mx .qgh{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:linear-gradient(120deg,#d7f5ef,#d9e6ff 55%,#eadcff);border:2px solid #7f9de0;margin:18px 0 12px}.mx .qgh b{font-size:17px;display:block;color:#10204a}.mx .qgh small{display:block;font-size:14.5px;line-height:1.45;color:#2d3f73;margin-top:3px}.mx .qgh .qi{font-size:26px;line-height:1}.mx .qgh small b{display:inline;font-size:inherit}.mx .tw{display:inline-block;white-space:nowrap}.mx .rsum{margin:10px 0 14px;padding:16px 18px;border:2px solid #c9d4f5;border-radius:14px;background:#f7f9ff;line-height:2;font-size:17px;color:#1b2559}.mx .rsum .rsumt{font-weight:800;margin-bottom:6px;font-size:18px}.mx .rsum p{margin:0 0 6px}.mx .rsum .ttl{color:#1b2559;font-size:18px;font-weight:800;margin:0 0 6px}.mx .rsum .blk{border:0;background:none;padding:0;margin:0}.mx .rsum .blk ul{padding-left:22px;margin:2px 0 6px}.mx .rsum .blk li{margin:2px 0}.mx .rsum .blk .sub{font-weight:800;margin-top:6px}.mx .rsum table.tb{background:#fff}.mx .rsum input.bl{width:150px;font-size:16px;margin:0 3px;border:2px solid #9fb1e6;border-bottom-width:2px;border-radius:9px;background:#fff;padding:3px 8px}.mx .rsum input.bl:focus{border-color:#3e63d8;outline:0;box-shadow:0 0 0 3px rgba(62,99,216,.2)}.mx .rsum .nb{background:#3e63d8;border-radius:7px;font-size:13px;font-weight:800;padding:1px 6px}'
+ '.mx .ttl{font-size:17px;font-weight:700;margin:14px 0 6px;color:var(--blue)}'
+ '.mx .blk{border-left:4px solid var(--blue);background:var(--soft);padding:10px 16px;border-radius:0 8px 8px 0;margin:8px 0}.mx .blk ul{margin:4px 0;padding-left:20px}.mx .blk li{margin:4px 0}.mx .blk .sub{font-weight:700;margin-top:8px}'
+ '.mx input.bl{border:0;border-bottom:2px solid #7d8bb0;background:#fffbe6;width:130px;padding:2px 6px;margin:0 4px;font-size:15px;text-align:center;border-radius:3px 3px 0 0}.mx input.bl:focus{outline:2px solid var(--blue);background:#fff}.mx .nb{display:inline-block;background:var(--blue);color:#fff;border-radius:5px;font-weight:700;font-size:12px;padding:1px 6px;margin-right:8px}.mx .rsum .nb{margin-right:4px}'
+ '.mx .mc{margin:12px 0;padding:10px 12px;border:1px solid var(--line);border-radius:10px}.mx .mc label{margin:0;display:flex;gap:10px;align-items:flex-start;padding:7px 6px;font-size:15.5px;line-height:1.45;cursor:pointer;border-radius:6px}.mx .mc label:hover{background:var(--soft)}.mx .mc .q{font-weight:700;margin-bottom:6px;font-size:16.5px;line-height:1.5}'
+ '.mx .box{border:1px solid var(--line);border-radius:10px;background:var(--soft);padding:10px 16px;margin:8px 0}.mx .box .bt{font-weight:700;margin-bottom:4px}.mx .box div{margin:2px 0}'
+ '.mx .row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;align-items:start;padding:12px 8px;border-bottom:1px dashed var(--line)}.mx .row .nb{margin-top:2px}.mx .row .l{line-height:1.55;font-size:16.5px}.mx .row.sh{grid-template-columns:auto minmax(0,1fr) auto;align-items:center;padding:8px}.mx .row.sh select{grid-column:auto;width:auto;min-width:110px}.mx .row select{grid-column:2;width:100%;max-width:340px;border:1.5px solid #7d8bb0;border-radius:9px;padding:8px 10px;min-width:70px;background:#fffbe6;font-size:15.5px}'
+ '.mx .map{text-align:center;margin:8px 0}.mx .map svg{max-width:100%;height:auto;border:1px solid var(--line);border-radius:10px;background:#fff}'
+ '.mx .nav{display:flex;flex-wrap:wrap;gap:5px;margin:14px 0 0;align-items:center}.mx .nav button{width:30px;height:30px;border:1px solid #9aa6c4;background:#fff;border-radius:6px;cursor:pointer;font-weight:700;font-size:12px}.mx .nav button.d{background:#14234a;color:#fff;border-color:#14234a}.mx .nav .pn{font-size:12px;color:var(--mut);margin:0 6px 0 12px;font-weight:700}'
+ '.mx .ban{background:#fff4d6;border:1px solid #f0cf7a;border-radius:10px;padding:12px 16px;margin:10px 0;font-weight:700;display:flex;gap:12px;align-items:center}.mx .ban .cd2{font-size:26px;color:var(--acc);min-width:46px;text-align:center}'
+ '.mx .ring{width:150px;height:150px;border-radius:50%;margin:10px auto;display:flex;align-items:center;justify-content:center;background:conic-gradient(var(--c) var(--a),#e6eaf3 0)}.mx .ring>div{width:118px;height:118px;border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center}.mx .ring b{font-size:30px}.mx .ring small{color:var(--mut)}'
+ '.mx .sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:14px 0}.mx .sum .cd{text-align:center}.mx .sum .cd b{font-size:22px;margin:0}'
+ '.mx .rv{border:1px solid var(--line);border-radius:10px;margin:8px 0;overflow:hidden}.mx .rv.g{border-left:6px solid var(--ok)}.mx .rv.b{border-left:6px solid var(--bad)}.mx .rv .h{display:flex;gap:10px;padding:9px 12px;align-items:flex-start}.mx .rv .h b.n{min-width:28px}.mx .rv .h span{flex:1}.mx .rv .d{padding:2px 12px 12px 50px;font-size:14px;line-height:1.5}.mx .rv s{color:var(--bad)}.mx .rv strong{color:var(--ok)}'
+ '.mx .otx{color:#44506f;font-size:13px}.mx .wy{background:#eef4ff;border-left:4px solid #3e63d8;border-radius:8px;padding:9px 12px;margin-top:8px;font-size:14.5px;line-height:1.55}.mx .wy b{display:block;margin-bottom:3px;color:#1d3d9c}.mx .wy.uz{background:#eefaf2;border-left-color:#2fa365}.mx .wy.uz b{color:#0b5d33}'
+ '.mx .hlg{background:#3fcf60;color:#04210d;border-radius:3px;box-shadow:0 0 0 1px #2fb350;cursor:pointer;padding:0 1px}.mx .hltip{font-size:12px;color:#5a6685;margin:6px 0 0}.mx .ev{background:#fff8dc;border-radius:8px;padding:8px 12px;margin-top:6px;font-style:italic}.mx .ev button{margin-left:8px;font-style:normal}'
+ '.mx .rvp{position:sticky;top:0;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin:10px 0;z-index:5;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.mx .rvp audio{flex:1;min-width:240px}'
+ '.mx .modal{position:fixed;inset:0;background:rgba(10,20,50,.55);z-index:60;display:flex;align-items:center;justify-content:center;padding:20px}.mx .modal>div{background:#fff;border-radius:14px;padding:22px 24px;max-width:460px}'
+ '.mx table.tb{border-collapse:collapse;width:100%;margin:8px 0}.mx table.tb th,.mx table.tb td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top;line-height:1.7}.mx table.tb th{background:var(--soft)}'
+ '.mx.rd{height:100vh;overflow:hidden}.mx .rdtop{display:flex;align-items:center;gap:8px;padding:6px 14px;border-bottom:1px solid var(--line);background:#fff;flex:0 0 auto;flex-wrap:wrap}'
+ '.mx .rdtop .tb2{border:1px solid #9aa6c4;background:#fff;border-radius:7px;padding:5px 10px;cursor:pointer;font-weight:700;color:var(--ink)}.mx .rdtop .tmr{font-weight:800;font-size:17px;min-width:92px;text-align:center;border-radius:8px;padding:4px 10px;background:#eef2fb}.mx .rdtop .tmr.red{background:#c62828;color:#fff;animation:mxp 1s infinite}'
+ '.mx .rdmain{flex:1 1 auto;display:flex;min-height:0}.mx .rdl{flex:0 0 50%;overflow:auto;padding:18px 22px;line-height:1.65;border-right:1px solid var(--line);font-size:var(--fs,16px)}.mx .rdr{flex:1 1 0;overflow:auto;padding:16px 22px 30px;font-size:var(--fs,16px);min-width:0}'
+ '.mx .rdres{flex:0 0 8px;cursor:col-resize;background:linear-gradient(90deg,#fff,#dfe5f3,#fff)}.mx .rdl h3{margin:0 0 4px;font-size:1.2em}.mx .rdl .pl{margin:.7em 0}.mx .rdl .pnum{display:inline-block;min-width:1.6em;font-weight:800;color:var(--blue)}.mx .rdl .tx{border:1px solid var(--line);border-radius:10px;padding:8px 12px;margin:10px 0;background:#fcfdff}'
+ '.mx .rdl .by{color:var(--mut);font-size:.88em;margin:0 0 10px}.mx .rdsingle .rdl{display:none}.mx .rdsingle .rdres{display:none}.mx .rdsingle .rdr{max-width:900px;margin:0 auto}'
+ '.mx .rdbot{flex:0 0 auto;border-top:1px solid var(--line);background:#f7f9fd;padding:6px 12px;display:flex;gap:10px;align-items:center;overflow:visible}.mx .rdbot .nav{margin:0;flex-wrap:nowrap;flex:1 1 auto;min-width:0;overflow-x:auto;padding:2px 0}.mx .rdbot .go{padding:8px 16px;font-size:14px;white-space:nowrap;flex:0 0 auto}'
+ '.mx .rdsw{display:none}.mx .tfo{display:flex;gap:8px;flex-wrap:wrap}.mx .tfo label{border:1px solid var(--line);border-radius:8px;padding:6px 12px;background:#fff}.mx .tf .q{margin-bottom:6px}'
+ '.mx.hc1,.mx.hc1 .rdl,.mx.hc1 .rdr,.mx.hc1 .mc,.mx.hc1 .rdtop,.mx.hc1 .rdbot,.mx.hc1 .box,.mx.hc1 .blk,.mx.hc1 .rdl .tx{background:#000!important;color:#ffeb3b!important;border-color:#ffeb3b!important}.mx.hc2,.mx.hc2 .rdl,.mx.hc2 .rdr,.mx.hc2 .mc,.mx.hc2 .rdtop,.mx.hc2 .rdbot,.mx.hc2 .box,.mx.hc2 .blk,.mx.hc2 .rdl .tx{background:#fffbd0!important;color:#000!important}'
+ '.mx.hc1 .qh,.mx.hc1 .top{background:#222!important}.mx.hc1 input.bl,.mx.hc1 select{background:#111!important;color:#ffeb3b!important}.mx .nts{width:100%;min-height:90px;border:1px solid var(--line);border-radius:8px;padding:8px;margin-top:6px}'
+ '@media(max-width:820px){.mx .rdmain{flex-direction:column}.mx .rdl{flex:1 1 auto;border-right:0;display:none}.mx .rdr{display:none}.mx .rdmain.sl .rdl{display:block}.mx .rdmain.sr .rdr{display:block}.mx .rdres{display:none}.mx .rdsw{display:flex;gap:6px;width:100%}.mx .rdsw button{flex:1}.mx .rdsingle .rdr{display:block}}'
+ '.mx .hide{display:none!important}'
+ '.mx .lk{opacity:.6;background:#eaf6ef!important;border-radius:8px}.mx .lk input:disabled,.mx .lk select:disabled{cursor:not-allowed}.mx .nav button.lkn{background:#cfe9db;border-color:#9ad8c2;color:#2b6b58}.mx .lkb{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:30;background:#12805c;color:#fff;font-weight:700;font-size:13.5px;border-radius:999px;padding:8px 18px;box-shadow:0 6px 18px rgba(18,128,92,.4);pointer-events:none;max-width:92vw;text-align:center';

function MockExam(cfg){
  var R = cfg.root, ie = cfg.track === "ie", one = ie || !!cfg.single, rd = cfg.kind === "read", WORD = rd ? "reading" : "listening", S = {stage: "intro", part: 0, ans: {}, notes: {}, rec: 0, done: false, endedAt: 0, result: null};
  var K = cfg.key, N = []; Object.keys(K).forEach(function(k){ N.push(+k); }); N.sort(function(a, b){ return a - b; });
  var GR = cfg.groups || [], grOf = {}; GR.forEach(function(g2, i){ g2.forEach(function(n){ grOf[n] = i; }); });
  var A = null, timers = [], labels = {}, INTERVAL = cfg.interval == null ? 10 : cfg.interval, urls = {};
  function $(id){ return R.querySelector("#" + id); }
  function save(){ try { cfg.onSave && cfg.onSave({stage: S.stage, part: S.part, ans: S.ans, notes: S.notes, rec: S.rec, endAt: S.endAt || 0, retook: !!S.retook}); } catch (e) {} }
  function clearT(){ timers.forEach(function(t){ clearInterval(t); clearTimeout(t); }); timers = []; }
  function stopAudio(){ if (A){ try { A.pause(); } catch (e) {} A.onended = null; A.ontimeupdate = null; A = null; } }
  function recUrl(i){ if (urls[i]) return Promise.resolve(urls[i]); return Promise.resolve(cfg.recordings[i].load()).then(function(u){ urls[i] = u; return u; }); }
  /* green highlighter: select text to highlight it, click a highlight to remove it (the text pane keeps its highlights while you move between parts) */
  var HL = {}, hlOn = false;
  function hlKeep(){ var o = R.querySelector("#rdl"); if (o && o.getAttribute("data-p") != null) HL["l" + o.getAttribute("data-p")] = o.innerHTML; }
  function hlBack(single){ var o = R.querySelector("#rdl"); if (o){ o.setAttribute("data-p", S.part); if (HL["l" + S.part] != null && !single) o.innerHTML = HL["l" + S.part]; } }
  function hlWire(){
    if (hlOn) return; hlOn = true;
    R.addEventListener("mouseup", function(){
      var sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      var rg = sel.getRangeAt(0), a = rg.commonAncestorContainer, host = a.nodeType === 1 ? a : a.parentNode;
      if (!host || !host.closest || !R.contains(host) || host.closest("input,textarea,button,select,.top,.rdtop,.rdbot,.modal,.nts")) return;
      var tn = [], w = document.createTreeWalker(a.nodeType === 3 ? a.parentNode : a, NodeFilter.SHOW_TEXT, null);
      while (w.nextNode()){ var n = w.currentNode; if (rg.intersectsNode(n) && n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest("input,textarea,button,select,.hlg"))) tn.push(n); }
      if (a.nodeType === 3 && !tn.length && !(a.parentNode.closest && a.parentNode.closest(".hlg"))) tn.push(a);
      tn.forEach(function(n){ var s0 = n === rg.startContainer ? rg.startOffset : 0, e0 = n === rg.endContainer ? rg.endOffset : n.nodeValue.length; if (e0 <= s0) return;
        var rr = document.createRange(); rr.setStart(n, s0); rr.setEnd(n, e0); if (!rr.toString().trim()) return; var sp = document.createElement("span"); sp.className = "hlg"; try { rr.surroundContents(sp); } catch (x) {} });
      sel.removeAllRanges();
    });
    R.addEventListener("click", function(e){ var t = e.target; if (t && t.classList && t.classList.contains("hlg")){ var p = t.parentNode; while (t.firstChild) p.insertBefore(t.firstChild, t); p.removeChild(t); p.normalize(); } });
  }
  function topbar(st){ return '<div class="top"><span class="tag">' + (ie ? "IELTS" : "MULTI-LEVEL") + '</span><b>' + esc(cfg.title) + '</b><span class="sp"></span><span class="st" id="mxst">' + esc(st || "") + '</span>' + (cfg.onBack && S.stage === "intro" ? '<button class="pill" id="mxback" style="margin-left:12px;padding:5px 12px">← Back</button>' : '') + '</div>'; }
  function setHTML(h){ R.innerHTML = '<div class="mx"><style>' + CSS + '</style>' + h + '</div>'; }

  /* ---------- blocks -> html ---------- */
  function blank(n){ return '<span class="tw"><span class="nb">' + n + '</span><input class="bl" data-n="' + n + '" type="text" autocomplete="off" spellcheck="false" autocapitalize="off" aria-label="Question ' + n + '" value="' + esc(S.ans[n] || "") + '"></span>'; }
  function inl(t){ return esc(t).replace(/\{\{(\d+)\}\}/g, function(m, n){ return blank(+n); }); }
  function lab(n, t){ labels[n] = String(t).replace(/\{\{\d+\}\}/g, "…"); }
  function sel(n, letters){ var v = S.ans[n] || ""; return '<select data-n="' + n + '" aria-label="Question ' + n + '"><option value="">--</option>' + letters.map(function(l){ return '<option value="' + l + '"' + (v === l ? " selected" : "") + '>' + l + '</option>'; }).join("") + '</select>'; }
  function blocksHtml(bl){
    var h = "", sumOpen = false, GAPB = {p: 1, blk: 1, tbl: 1, sum: 1, ttl: 1};
    function hasGap(b){ return b.t !== "ttl" && /\{\{\d+\}\}/.test(JSON.stringify(b)); }
    function closeS(){ if (sumOpen){ h += '</div>'; sumOpen = false; } }
    bl.forEach(function(b, bi){
      if (!GAPB[b.t]) closeS();
      if (b.t === "qh"){
        var j = bi + 1, ins = (bl[j] && bl[j].t === "ins") ? bl[j] : null, gap = false;
        for (var k = bi + 1; k < bl.length && bl[k].t !== "qh"; k++) if (hasGap(bl[k])) gap = true;
        if (gap){ b._g = 1; if (ins) ins._skip = 1; h += '<div class="qgh"><span class="qi">' + (/summary/i.test(ins ? ins.x : "") ? "📝" : /table/i.test(ins ? ins.x : "") ? "🧩" : /sentence/i.test(ins ? ins.x : "") ? "✏️" : "🗒️") + '</span><div><b>' + esc(b.x) + '</b>' + (ins ? '<small>' + inlB(ins.x) + '</small>' : '') + '</div></div>'; }
        else h += '<div class="qh">' + esc(b.x) + '</div>';
        return;
      }
      if (GAPB[b.t] && !sumOpen){ var inG = false; for (var m = bi; m >= 0; m--){ if (bl[m].t === "qh"){ inG = !!bl[m]._g; break; } } if (inG){ h += '<div class="rsum">'; sumOpen = true; } }
      if (b.t === "sum"){ h += (b.title ? '<div class="rsumt">' + esc(b.title) + '</div>' : '') + '<div>' + inl(b.x) + '</div>'; lab(+(b.x.match(/\{\{(\d+)\}\}/) || [0, 0])[1], b.x); (b.x.match(/\{\{\d+\}\}/g) || []).forEach(function(m2){ lab(+m2.replace(/\D/g, ""), b.x); }); }
      else if (b.t === "ins"){ if (!b._skip) h += '<p class="ins">' + inlB(b.x) + '</p>'; }
      else if (b.t === "ttl") h += '<div class="ttl">' + esc(b.x) + '</div>';
      else if (b.t === "p"){ h += '<p>' + inl(b.x) + '</p>'; (b.x.match(/\{\{\d+\}\}/g) || []).forEach(function(m){ lab(+m.replace(/\D/g, ""), b.x); }); }
      else if (b.t === "blk"){ h += '<div class="blk">'; var open = false;
        b.l.forEach(function(it){ if (typeof it === "string"){ if (open){ h += '</ul>'; open = false; } h += '<div class="sub">' + esc(it) + '</div>'; }
          else { if (!open){ h += '<ul>'; open = true; } h += '<li>' + inl(it.x) + '</li>'; (it.x.match(/\{\{\d+\}\}/g) || []).forEach(function(m){ lab(+m.replace(/\D/g, ""), it.x); }); } });
        if (open) h += '</ul>'; h += '</div>'; }
      else if (b.t === "mc"){
        h += '<div class="mc"><div class="q"><span class="nb">' + b.n + '</span>' + esc(b.q) + '</div>' + b.o.map(function(o, i){ var L = String.fromCharCode(65 + i); return '<label><input type="radio" name="q' + b.n + '" data-n="' + b.n + '" value="' + L + '"' + (S.ans[b.n] === L ? " checked" : "") + '><span><b>' + L + '</b>&nbsp; ' + esc(o) + '</span></label>'; }).join("") + '</div>';
        lab(b.n, b.q); }
      else if (b.t === "tf"){
        h += '<div class="mc tf"><div class="q"><span class="nb">' + b.n + '</span>' + esc(b.q) + '</div><div class="tfo">' + b.o.map(function(o){ return '<label><input type="radio" name="q' + b.n + '" data-n="' + b.n + '" value="' + esc(o) + '"' + (S.ans[b.n] === o ? " checked" : "") + '><span>' + esc(o) + '</span></label>'; }).join("") + '</div></div>';
        lab(b.n, b.q); }
      else if (b.t === "multi1"){
        var g1 = "x" + b.n, cur1 = S.ans["m" + g1] || [];
        h += '<div class="mc" data-g="' + g1 + '"><div class="q"><span class="nb">' + b.n + '</span>' + esc(b.q) + ' <span class="mut">(choose ' + b.pick + ')</span></div>' + b.o.map(function(o, i){ var L = String.fromCharCode(65 + i); return '<label><input type="checkbox" data-g="' + g1 + '" data-max="' + b.pick + '" value="' + L + '"' + (cur1.indexOf(L) > -1 ? " checked" : "") + '><span><b>' + L + '</b>&nbsp; ' + esc(o) + '</span></label>'; }).join("") + '</div>';
        lab(b.n, b.q); }
      else if (b.t === "multi"){
        var gi = b.n.join("-"), cur = S.ans["m" + gi] || [];
        h += '<div class="mc" data-g="' + gi + '"><div class="q"><span class="nb">' + b.n[0] + '–' + b.n[b.n.length - 1] + '</span>' + esc(b.q) + ' <span class="mut">(choose ' + b.n.length + ')</span></div>' + b.o.map(function(o, i){ var L = String.fromCharCode(65 + i); return '<label><input type="checkbox" data-g="' + gi + '" data-max="' + b.n.length + '" value="' + L + '"' + (cur.indexOf(L) > -1 ? " checked" : "") + '><span><b>' + L + '</b>&nbsp; ' + esc(o) + '</span></label>'; }).join("") + '</div>';
        b.n.forEach(function(n){ lab(n, b.q); }); }
      else if (b.t === "box"){ h += '<div class="box"><div class="bt">' + esc(b.title) + '</div>' + b.i.map(function(it){ return '<div><b>' + it[0] + '</b>&nbsp; ' + esc(it[1]) + '</div>'; }).join("") + '</div>'; }
      else if (b.t === "match"){ h += b.r.map(function(r){ lab(r[0], r[1] + (b.cx ? " (" + b.cx + ")" : "")); return '<div class="row' + (r[1].length <= 26 ? ' sh' : '') + '"><span class="nb">' + r[0] + '</span><span class="l">' + esc(r[1]) + '</span>' + sel(r[0], b.L) + '</div>'; }).join(""); }
      else if (b.t === "svg"){ h += '<div class="map">' + b.x + '</div>'; }
      else if (b.t === "tbl"){ h += '<table class="tb"><thead><tr>' + b.h.map(function(x){ return '<th>' + esc(x) + '</th>'; }).join("") + '</tr></thead><tbody>' + b.r.map(function(r){ return '<tr>' + r.map(function(c){ (String(c).match(/\{\{\d+\}\}/g) || []).forEach(function(m){ lab(+m.replace(/\D/g, ""), c); }); return '<td>' + inl(c) + '</td>'; }).join("") + '</tr>'; }).join("") + '</tbody></table>'; }
    });
    closeS();
    return h;
  }
  function inlB(t){ return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function partHtml(p){ return blocksHtml(p.blocks); }
  /* build labels once */
  cfg.parts.forEach(function(p){ blocksHtml(p.blocks); (String(p.passage || "").match(/\{\{\d+\}\}/g) || []).forEach(function(m){ lab(+m.replace(/\D/g, ""), "Gap " + m.replace(/\D/g, "") + " in the text"); }); });

  /* ---------- answers ---------- */
  /* retake with 5 or fewer mistakes: the same exam, but only the missed questions are open; the correct answers stay locked (and counted) */
  function lockSet(res){
    var bad = res.rows.filter(function(r){ return !r.ok; });
    if (!bad.length || bad.length > 5) return null;
    var L = {}; res.rows.forEach(function(r){ if (r.ok) L[r.n] = 1; }); return L;
  }
  function applyLock(root){
    if (!S.lock) return;
    var nOpen = N.filter(function(n){ return !S.lock[n]; }).length;
    function locked(n){ return !!S.lock[n]; }
    [].forEach.call(root.querySelectorAll("input.bl,select[data-n],input[type=radio][data-n]"), function(i){ var n = +i.getAttribute("data-n"); if (locked(n)){ i.disabled = true; var h = i.closest(".mc,.row,.tw") || i.parentNode; if (h && h.classList) h.classList.add("lk"); } });
    [].forEach.call(root.querySelectorAll("input[type=checkbox][data-g]"), function(i){ var g2 = i.getAttribute("data-g"), ns = N.filter(function(n){ var k = K[n]; return k.multi === g2 || k.m1 === g2; }); if (ns.length && ns.every(locked)){ i.disabled = true; var h = i.closest(".mc"); if (h) h.classList.add("lk"); } });
    [].forEach.call(root.querySelectorAll(".nav button[data-q]"), function(b){ if (locked(+b.getAttribute("data-q"))) b.classList.add("lkn"); });
    var m = root.closest ? root.closest(".mx") || R.querySelector(".mx") : R.querySelector(".mx");
    if (m && !m.querySelector(".lkb")){ var d = document.createElement("div"); d.className = "lkb"; d.innerHTML = "🔒 Retake: only your " + nOpen + " mistake" + (nOpen === 1 ? "" : "s") + " are open. Your correct answers are locked."; m.appendChild(d); }
  }
  function wire(root){
    applyLock(root);
    [].forEach.call(root.querySelectorAll("input.bl"), function(i){ i.oninput = function(){ S.ans[+i.getAttribute("data-n")] = i.value; refreshNav(); save(); }; });
    [].forEach.call(root.querySelectorAll('input[type=radio]'), function(i){ i.onchange = function(){ S.ans[+i.getAttribute("data-n")] = i.value; refreshNav(); save(); }; });
    [].forEach.call(root.querySelectorAll("select[data-n]"), function(i){ i.onchange = function(){ S.ans[+i.getAttribute("data-n")] = i.value; refreshNav(); save(); }; });
    [].forEach.call(root.querySelectorAll('input[type=checkbox]'), function(i){ i.onchange = function(){
      var g2 = i.getAttribute("data-g"), mx = +i.getAttribute("data-max"), all = [].slice.call(root.querySelectorAll('input[type=checkbox][data-g="' + g2 + '"]'));
      var on = all.filter(function(c){ return c.checked; });
      if (on.length > mx){ i.checked = false; on = on.filter(function(c){ return c !== i; }); }
      S.ans["m" + g2] = on.map(function(c){ return c.value; }); refreshNav(); save(); }; });
  }
  function isAns(n){
    if (grOf[n] != null && K[n].multi){ return (S.ans["m" + K[n].multi] || []).length > 0; }
    if (K[n] && K[n].m1){ return (S.ans["m" + K[n].m1] || []).length > 0; }
    var v = S.ans[n]; return v != null && String(v).trim() !== "";
  }
  function refreshNav(){
    [].forEach.call(R.querySelectorAll(".nav button[data-q]"), function(b){ b.classList.toggle("d", isAns(+b.getAttribute("data-q"))); });
    [].forEach.call(R.querySelectorAll(".tab[data-p]"), function(b){ var p = cfg.parts[+b.getAttribute("data-p")], c = 0; p.qs.forEach(function(n){ if (isAns(n)) c++; }); var s = b.querySelector("small"); if (s) s.textContent = c + " of " + p.qs.length + " answered"; });
  }

  /* ---------- marking ---------- */
  /* the text behind a letter answer (multiple choice option or matching box item), for the explanations */
  function optText(n, L){
    if (!L || !/^[A-Z]$/.test(L)) return "";
    var out = "";
    cfg.parts.forEach(function(p){ var box = null; p.blocks.forEach(function(b){
      if (b.t === "box") box = b.i;
      if (b.t === "mc" && b.n === n && b.o){ var i = L.charCodeAt(0) - 65; if (b.o[i] != null) out = String(b.o[i]); }
      if (b.t === "match" && box && (b.r || []).some(function(r){ return r[0] === n; })){ box.forEach(function(it){ if (it[0] === L) out = String(it[1]); }); }
    }); });
    return out;
  }
  function mark(){
    var rows = [], tot = 0, parts = cfg.parts.map(function(p){ return {t: p.title, g: 0, n: p.qs.length}; });
    var seen = {};
    N.forEach(function(n){
      var k = K[n], said = "", ok = false, right = k.a.join(" / ");
      if (k.m1){
        var ch1 = (S.ans["m" + k.m1] || []).slice().sort(); said = ch1.join(", "); right = k.a.join(", ");
        ok = ch1.length === k.a.length && ch1.join(",") === k.a.slice().sort().join(",");
      } else if (k.multi){
        var chosen = S.ans["m" + k.multi] || [], gq = K[n].group;
        said = chosen.join(", ");
        ok = chosen.indexOf(k.a[0]) > -1;
        right = k.a[0] + " (the answers to " + gq.join(" and ") + " can be in either order: " + gq.map(function(m){ return K[m].a[0]; }).join(", ") + ")";
      } else {
        said = S.ans[n] == null ? "" : String(S.ans[n]).trim();
        if (k.c) ok = said.toUpperCase() === k.a[0]; else { var ns = norm(said); ok = ns !== "" && k.a.some(function(a){ return norm(a) === ns; }); }
      }
      var pi = -1; cfg.parts.forEach(function(p, i){ if (p.qs.indexOf(n) > -1) pi = i; });
      if (ok){ tot++; if (pi > -1) parts[pi].g++; }
      rows.push({n: n, ok: ok, said: said, right: right, text: labels[n] || ("Question " + n), ev: k.ev, t: k.t, rec: k.rec, why: k.why, uz: k.uz, saidT: optText(n, said), rightT: optText(n, k.a[0])});
    });
    return {rows: rows, score: tot, total: N.length, parts: parts};
  }

  /* ---------- screens ---------- */
  function intro(){
    S.stage = "intro"; clearT(); stopAudio();
    if (rd) return introRD();
    var many = cfg.recordings.length > 1;
    if (cfg.notesStage === false) {
      setHTML(topbar((cfg.stLabel || "Unit " + cfg.unit) + " · listening") + '<div class="wrap"><h1>' + esc(cfg.heading) + '</h1><p class="mut">' + esc(cfg.sub) + '</p>'
        + '<div class="cards"><div class="cd"><span class="rn">1</span><b>The exam</b><small>A real computer-based test. Six parts, one page each: you can move between the pages while the recording plays. The recording plays <em style="font-style:normal;font-weight:700">once, from start to end</em>, and cannot be paused, rewound or skipped. Do it in one go.</small></div>'
        + '<div class="cd"><span class="rn">2</span><b>Five minutes</b><small>When the recording ends you get <em style="font-style:normal;font-weight:700">5 minutes</em> to check and finish your answers. Then the exam closes.</small></div>'
        + '<div class="cd"><span class="rn">3</span><b>Your result</b><small>First your mark, with one optional retake. Then every question with the right answer.</small></div></div>'
        + '<button class="go" id="go1">Start the exam →</button></div>');
    } else
    setHTML(topbar((cfg.stLabel || "Unit " + cfg.unit) + " · listening") + '<div class="wrap"><h1>' + esc(cfg.heading) + '</h1><p class="mut">' + esc(cfg.sub) + '</p>'
      + '<div class="cards"><div class="cd"><span class="rn">1</span><b>Take notes</b><small>Sound only. Listen to ' + (many ? 'each recording' : 'the whole recording') + ' and write down names, numbers, dates, choices and reasons. The questions are hidden. You cannot rewind or skip.</small></div>'
      + '<div class="cd"><span class="rn">2</span><b>The exam</b><small>A real computer-based test. ' + (one ? (ie ? 'Four sections' : 'Six parts') + ', one page each: you can move between the pages while the recording plays. The recording plays <b>once</b> and cannot be paused, rewound or skipped. You will not see where the audio is.' : 'Six parts, one page each. Each recording plays <b>once</b> (it already contains both readings) and cannot be paused, rewound or skipped. A <b>10-second interval</b> comes before every next recording.') + ' Your notes are hidden.</small></div>'
      + '<div class="cd"><span class="rn">3</span><b>Analysis</b><small>Your mark, then every question with the exact words from the recording behind it.</small></div></div>'
      + '<button class="go" id="go1">Start stage 1 →</button></div>');
    $("go1").onclick = function(){ if (cfg.notesStage === false) exam(); else notes(0); };
    if ($("mxback")) $("mxback").onclick = function(){ try { cfg.onBack(); } catch (e) {} };
  }
  function notes(i){
    S.stage = "notes"; S.rec = i; clearT(); stopAudio(); save();
    var many = cfg.recordings.length > 1, last = i >= cfg.recordings.length - 1, played = false;
    setHTML(topbar("Stage 1 · notes") + '<div class="wrap notes"><h2>Stage 1 · Take notes' + (many ? ' · recording ' + (i + 1) + ' of ' + cfg.recordings.length : '') + '</h2><p class="mut">Sound only. Press play and write what you hear. You cannot see the questions yet and you cannot rewind.</p>'
      + '<div class="aud" id="aud"><button class="go" id="np">▶ Play</button><i></i><span id="ast">Not started</span></div>'
      + '<textarea id="nt" placeholder="Your notes…" spellcheck="false">' + esc(S.notes[i] || "") + '</textarea>'
      + '<div class="bar"><span class="mut" id="wc"></span><button class="go" id="nx" disabled>' + (last ? "Start the exam →" : "Next recording →") + '</button></div></div>');
    var nt = $("nt"); function wc(){ S.notes[i] = nt.value; $("wc").textContent = (nt.value.trim() ? nt.value.trim().split(/\s+/).length : 0) + " words"; save(); } nt.oninput = wc; wc();
    $("np").onclick = function(){
      var b = $("np"); b.disabled = true; $("ast").textContent = "Loading…";
      recUrl(i).then(function(u){ A = new Audio(u); A.onended = function(){ A = null; $("aud").classList.remove("on"); $("ast").textContent = "Finished"; $("nx").disabled = false; };
        A.onerror = function(){ b.disabled = false; $("ast").textContent = "Could not play. Press play again."; };
        var p = A.play(); $("aud").classList.add("on"); $("ast").textContent = "Playing… listen to the end";
        if (p && p.catch) p.catch(function(){ b.disabled = false; $("aud").classList.remove("on"); $("ast").textContent = "Press play again."; }); });
    };
    $("nx").onclick = function(){ stopAudio(); if (last) exam(); else notes(i + 1); };
  }
  function gateHtml(txt){ return '<div class="gate" id="gate"><div><div class="big">🎧</div><h2>' + txt[0] + '</h2><p>' + txt[1] + '</p><button class="go" id="gstart">▶ Start</button></div></div>'; }

  function exam(){
    S.stage = "exam"; clearT(); stopAudio(); save(); hlWire();
    if (rd) return examRD();
    if (one) examIE(); else examML(0);
  }
  function navHtml(p){
    var h = '<div class="nav">';
    cfg.parts.forEach(function(pp, i){ if (!one && !rd && i !== p) return; h += '<span class="pn">' + esc(pp.id) + '</span>'; pp.qs.forEach(function(n){ h += '<button data-q="' + n + '" data-p="' + i + '"' + (isAns(n) ? ' class="d"' : '') + '>' + n + '</button>'; }); });
    return h + '</div>';
  }
  function goQ(n, pi){ if ((one || rd) && pi !== S.part){ S.part = pi; if (rd) S.redraw(); else drawPageIE(); } var el = R.querySelector('[data-n="' + n + '"],[data-g]'); var t = R.querySelector('input.bl[data-n="' + n + '"],select[data-n="' + n + '"],input[type=radio][data-n="' + n + '"]'); if (t){ t.scrollIntoView({block: "center", behavior: "smooth"}); try { t.focus(); } catch (e) {} } }
  function wireNav(){ [].forEach.call(R.querySelectorAll(".nav button[data-q]"), function(b){ b.onclick = function(){ goQ(+b.getAttribute("data-q"), +b.getAttribute("data-p")); }; }); followNav(); }
  /* the number strip at the bottom moves with the part the student is on */
  function followNav(){ if (!rd) return; var nv = R.querySelector(".rdbot .nav"); if (!nv) return; var first = nv.querySelector('button[data-p="' + S.part + '"]'); if (!first) return; var pn = first.previousElementSibling; var tgt = (pn && pn.className === "pn") ? pn : first; nv.scrollLeft = Math.max(0, tgt.offsetLeft - nv.offsetLeft - 6); }

  /* IELTS: one recording, four pages */
  function examIE(){
    S.part = S.part || 0; var started = false;
    setHTML(topbar("Audio not started") + '<div class="wrap" id="pg"></div>' + gateHtml(["Stage 2 · the exam", "You will hear the recording <b>once</b>. There is no pause, no rewind and no position bar, exactly like the real test. Move between the section pages whenever you like while it plays.<br><br><b>Press Start when you are ready.</b>"]));
    drawPageIE();
    $("gstart").onclick = function(){ $("gate").classList.add("hide"); setSt("Loading the audio… please wait"); recUrl(0).then(function(u){ A = new Audio(u); started = true; setSt("Audio playing"); A.onended = function(){ setSt("Audio finished: check your answers"); endCheck(cfg.endCheck || 120); };
      A.onerror = function(){ setSt("Audio problem: press F5 and continue"); }; var p = A.play(); if (p && p.catch) p.catch(function(){ $("gate").classList.remove("hide"); }); }, function(){ setSt("Audio could not load. Press Start to try again."); $("gate").classList.remove("hide"); }); };
  }
  function setSt(t){ var e = $("mxst"); if (e) e.textContent = t; }
  function drawPageIE(){
    var p = cfg.parts[S.part];
    var h = '<div class="tabs">' + cfg.parts.map(function(pp, i){ return '<button class="tab' + (i === S.part ? " on" : "") + '" data-p="' + i + '">' + esc(pp.id) + '<small></small></button>'; }).join("") + '</div>'
      + '<div class="paper">' + partHtml(p) + '</div>' + navHtml(S.part)
      + '<div class="bar"><span class="mut" id="chk"></span><button class="go" id="fin">Submit my answers</button></div>';
    $("pg").innerHTML = h; wire($("pg")); wireNav(); refreshNav();
    [].forEach.call(R.querySelectorAll(".tab[data-p]"), function(b){ b.onclick = function(){ S.part = +b.getAttribute("data-p"); save(); drawPageIE(); window.scrollTo(0, 0); }; });
    $("fin").onclick = confirmFinish;
  }
  function endCheck(sec){
    var t = sec, e = $("chk"); var iv = setInterval(function(){ t--; var x = $("chk"); if (x) x.textContent = "Check your answers: " + mmss(t) + " left"; if (t <= 0){ clearInterval(iv); finish(); } }, 1000); timers.push(iv); if (e) e.textContent = "Check your answers: " + mmss(t) + " left";
  }
  function confirmFinish(){
    var un = N.filter(function(n){ return !isAns(n); }).length, m = document.createElement("div"); m.className = "modal";
    m.innerHTML = '<div><h2>Submit your answers?</h2><p>' + (un ? '<b>' + un + ' question' + (un > 1 ? 's are' : ' is') + ' still empty.</b> ' : 'Every question has an answer. ') + 'You cannot come back after this.</p><div class="bar"><button class="pill" id="mno">Go back</button><button class="go" id="myes">Submit</button></div></div>';
    R.querySelector(".mx").appendChild(m); m.querySelector("#mno").onclick = function(){ m.remove(); }; m.querySelector("#myes").onclick = function(){ m.remove(); finish(); };
  }

  /* MULTI-LEVEL: one recording per page */
  function examML(i){
    S.part = i; S.rec = i; clearT(); stopAudio(); save(); var p = cfg.parts[i], last = i >= cfg.parts.length - 1, running = false;
    setHTML(topbar("Part " + (i + 1) + " of " + cfg.parts.length) + '<div class="wrap"><div id="bn"></div><h2>' + esc(p.id) + ' · questions ' + esc(p.range) + '</h2><div class="paper" id="ppr" style="border-radius:10px">' + partHtml(p) + '</div>' + navHtml(i)
      + '<div class="bar"><span class="mut" id="chk"></span>' + (last ? '<button class="go" id="fin" disabled>Submit my answers</button>' : '<span class="mut">The next part opens by itself.</span>') + '</div></div>' + (i === 0 ? gateHtml(["Stage 2 · the exam", "Each recording is played <b>once</b> (it already contains both readings). No pause, no rewind, no position bar. A <b>10-second interval</b> comes before every recording so you can read the questions.<br><br><b>Press Start when you are ready.</b>"]) : ''));
    wire(R); wireNav(); refreshNav(); if (!last) $("ppr").insertAdjacentHTML("afterend", "");
    function interval(){
      var t = INTERVAL; $("bn").innerHTML = '<div class="ban"><span class="cd2" id="cdn">' + t + '</span><span>Interval. Read the questions. <b>Recording ' + (i + 1) + ' starts in <span id="cds">' + t + '</span> seconds.</b></span></div>';
      var iv = setInterval(function(){ t--; var a = $("cdn"), b = $("cds"); if (a) a.textContent = t; if (b) b.textContent = t; if (t <= 0){ clearInterval(iv); play(); } }, 1000); timers.push(iv);
    }
    function play(){
      $("bn").innerHTML = '<div class="aud on" id="aud"><i></i><span>Recording ' + (i + 1) + ' is playing. It plays once.</span></div>'; setSt("Part " + (i + 1) + " · audio playing");
      recUrl(i).then(function(u){ A = new Audio(u); A.onended = function(){ A = null; running = false;
          if (!last){ examML(i + 1); } else { $("bn").innerHTML = '<div class="aud"><i></i><span>The last recording has finished. Check your answers.</span></div>'; $("fin").disabled = false; $("fin").onclick = confirmFinish; endCheck(90); } };
        A.onerror = function(){ $("bn").innerHTML = '<div class="ban">Audio problem. Press F5 and continue.</div>'; }; running = true; var pr = A.play(); if (pr && pr.catch) pr.catch(function(){ $("bn").innerHTML = '<div class="ban"><span>Press the button to start this recording.</span><button class="go" id="resume">▶ Play</button></div>'; $("resume").onclick = play; }); });
    }
    if (i === 0){ $("gstart").onclick = function(){ $("gate").classList.add("hide"); interval(); }; } else { interval(); }
  }


  /* ---------- reading: intro and exam ---------- */
  function introRD(){
    var n = N.length, mins = cfg.mins || 60;
    setHTML(topbar((cfg.stLabel || "Unit " + cfg.unit) + " · reading") + '<div class="wrap"><h1>' + esc(cfg.heading) + '</h1><p class="mut">' + esc(cfg.sub) + '</p>'
      + '<div class="cards"><div class="cd"><span class="rn">1</span><b>The exam</b><small>' + n + ' questions in ' + cfg.parts.length + ' ' + (ie ? 'passages' : 'parts') + '. You have <b>' + mins + ' minutes</b>. Move between the pages whenever you like. The clock turns red in the last five minutes and the exam closes by itself at zero.</small></div>'
      + '<div class="cd"><span class="rn">2</span><b>Your tools</b><small>Drag the bar in the middle to give the text or the questions more room. The menu changes the text size and the colours. The notes box is yours.</small></div>'
      + '<div class="cd"><span class="rn">3</span><b>Your result</b><small>First only your mark, with one optional retake. Then every question with the words in the text behind it.</small></div></div>'
      + '<button class="go" id="go1">Start the exam →</button></div>');
    if ($("mxback")) $("mxback").onclick = function(){ try { cfg.onBack(); } catch (e) {} };
    $("go1").onclick = function(){ exam(); };
  }
  function passHtml(p){ return (p.passage || "").replace(/\{\{(\d+)\}\}/g, function(m, n){ return blank(+n); }); }
  function examRD(){
    S.stage = "exam"; clearT(); save();
    var left = (cfg.mins || 60) * 60, fs = 16, hc = 0, pane = "r";
    S.endAt = S.resumeEnd || (Date.now() + left * 1000); S.resumeEnd = 0; save();
    function draw(){
      var p = cfg.parts[S.part], single = !!p.single;
      hlKeep();
      setHTML('<div class="rdhost"></div>');
      var root = R.querySelector(".mx"); root.classList.add("rd"); if (hc) root.classList.add("hc" + hc); root.style.setProperty("--fs", fs + "px");
      var tabs = cfg.parts.map(function(pp, i){ return '<button class="tab' + (i === S.part ? " on" : "") + '" data-p="' + i + '" style="border-radius:8px;padding:6px 12px">' + esc(pp.id) + '<small></small></button>'; }).join("");
      root.innerHTML = '<style>' + CSS + '</style>' + topbar((cfg.stLabel || "Unit " + cfg.unit) + " · reading")
        + '<div class="rdtop">' + tabs + '<span style="flex:1"></span><span class="tmr" id="rdt">' + mmss(Math.max(0, Math.round((S.endAt - Date.now()) / 1000))) + '</span><button class="tb2" id="rdm">☰ Menu</button></div>'
        + '<div class="rdmain ' + (single ? "rdsingle " : "") + (pane === "l" ? "sl" : "sr") + '" id="rdmain"><div class="rdsw"><button class="pill' + (pane === "l" ? " on" : "") + '" id="swl">📖 Text</button><button class="pill' + (pane === "r" ? " on" : "") + '" id="swr">✍ Questions</button></div>'
        + '<div class="rdl" id="rdl">' + (single ? "" : passHtml(p)) + '</div><div class="rdres" id="rdres"></div><div class="rdr" id="rdr">' + partHtml(p) + (single ? '<div class="paper rdp1" style="border-radius:10px;margin-top:10px">' + passHtml(p) + '</div>' : '') + '<div id="rdn" class="hide"><div class="ttl">Notes</div><textarea class="nts" id="nts" placeholder="Your notes. Nobody else sees them."></textarea></div></div></div>'
        + '<div class="rdbot">' + navHtml(S.part) + '<button class="go" id="fin">Submit my answers</button></div>';
      hlWire(); hlBack(single);
      wire(R); wireNav(); refreshNav();
      [].forEach.call(R.querySelectorAll(".tab[data-p]"), function(b){ b.onclick = function(){ S.part = +b.getAttribute("data-p"); save(); draw(); }; });
      $("fin").onclick = confirmFinish;
      var nt = $("nts"); if (nt){ nt.value = S.notes[S.part] || ""; nt.oninput = function(){ S.notes[S.part] = nt.value; }; }
      $("rdm").onclick = function(){ menu(); };
      var sl = $("swl"), sr = $("swr"); if (sl){ sl.onclick = function(){ pane = "l"; $("rdmain").className = "rdmain sl" + (single ? " rdsingle" : ""); sl.classList.add("on"); sr.classList.remove("on"); }; sr.onclick = function(){ pane = "r"; $("rdmain").className = "rdmain sr" + (single ? " rdsingle" : ""); sr.classList.add("on"); sl.classList.remove("on"); }; }
      var rs = $("rdres"), lp = $("rdl"), drag = false;
      rs.onpointerdown = function(e){ drag = true; try { rs.setPointerCapture(e.pointerId); } catch (x) {} };
      rs.onpointermove = function(e){ if (!drag) return; var r0 = $("rdmain").getBoundingClientRect(), w = Math.max(220, Math.min(r0.width - 280, e.clientX - r0.left)); lp.style.flex = "0 0 " + w + "px"; };
      rs.onpointerup = function(){ drag = false; };
      tick();
    }
    function menu(){
      var m = document.createElement("div"); m.className = "modal";
      m.innerHTML = '<div><h2>Menu</h2><p><b>Text size</b></p><div class="bar" style="justify-content:flex-start"><button class="pill" id="mfs-">A−</button><button class="pill" id="mfs+">A+</button></div><p><b>Colours</b></p><div class="bar" style="justify-content:flex-start"><button class="pill" id="mh0">Normal</button><button class="pill" id="mh1">Yellow on black</button><button class="pill" id="mh2">Black on cream</button></div><p><b>Notes</b></p><button class="pill" id="mnt">Show / hide the notes box</button><div class="bar"><span></span><button class="go" id="mok">Close</button></div></div>';
      R.querySelector(".mx").appendChild(m);
      function redraw(){ m.remove(); draw(); }
      m.querySelector("#mfs-").onclick = function(){ fs = Math.max(13, fs - 2); redraw(); };
      m.querySelector("#mfs\\+").onclick = function(){ fs = Math.min(26, fs + 2); redraw(); };
      [0, 1, 2].forEach(function(k){ m.querySelector("#mh" + k).onclick = function(){ hc = k; redraw(); }; });
      m.querySelector("#mnt").onclick = function(){ m.remove(); var e = $("rdn"); if (e) e.classList.toggle("hide"); };
      m.querySelector("#mok").onclick = function(){ m.remove(); };
    }
    function tick(){
      clearT(); var iv = setInterval(function(){
        var t = Math.round((S.endAt - Date.now()) / 1000), e = $("rdt");
        if (e){ e.textContent = mmss(t); e.classList.toggle("red", t <= 300); }
        if (t <= 0){ clearInterval(iv); finish(); }
      }, 1000); timers.push(iv);
    }
    S.redraw = draw; draw();
  }

  /* ---------- result ---------- */
  function finish(){
    if (S.done) return; S.done = true; clearT(); stopAudio();
    var res = mark(); if (S.best && S.best.score > res.score) res = S.best; S.best = res; S.result = res; S.stage = "result"; save(); try { cfg.onDone && cfg.onDone(res, S); } catch (e) {}
    result(res);
  }
  function result(res, explainNow){
    if (explainNow || !cfg.retake) return explain(res);
    return score(res);
  }
  /* 1. only the mark, and one optional retake (the same exam once more, best mark counts) */
  function score(res){
    var pct = Math.round(100 * res.score / res.total), col = pct >= 80 ? "#12805c" : pct >= 60 ? "#d98e04" : "#c62828", can = !S.retook, LK = lockSet(res), nb = res.total - res.score;
    setHTML(topbar("Result") + '<div class="wrap"><h1 style="text-align:center">Your ' + WORD + ' result</h1>'
      + '<div class="ring" style="--c:' + col + ';--a:' + (3.6 * pct) + 'deg"><div><b>' + res.score + '</b><small>of ' + res.total + '</small></div></div>'
      + '<div class="sum"><div class="cd"><b>' + pct + '%</b><small>correct</small></div>' + (ie && res.total === 40 ? '<div class="cd"><b>' + (rd ? rband(res.score) : band(res.score)) + '</b><small>estimated band</small></div>' : '') + res.parts.map(function(p){ return '<div class="cd"><b>' + p.g + ' / ' + p.n + '</b><small>' + esc(p.t) + '</small></div>'; }).join("") + '</div>'
      + (can ? '<div style="text-align:center;margin:22px 0 8px"><p class="mut" style="margin:0 0 6px">' + (LK ? 'You can fix your <b>' + nb + ' mistake' + (nb === 1 ? '' : 's') + '</b> once: it is the same exam, your correct answers stay locked and only the questions you missed are open. Your best mark counts.' : 'You can take the exam again once: it is the same exam, the same questions. Your best mark counts.') + '</p><p class="mut" style="margin:0 0 16px"><b>A retake is a recommendation, not a requirement.</b> You can also go straight to your mistakes.</p>'
        + '<div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap;align-items:flex-end">'
        + '<div><div style="margin-bottom:8px"><span style="display:inline-block;background:#ffd84d;color:#3b2d00;font-weight:800;font-size:13px;letter-spacing:.3px;border-radius:999px;padding:5px 14px;box-shadow:0 2px 8px rgba(255,190,0,.5)">⭐ TEACHER RECOMMENDS</span></div><button class="go" id="mxrt" style="font-size:19px;padding:15px 34px;background:#12805c;box-shadow:0 6px 18px rgba(18,128,92,.4)">' + (LK ? '🔥 Fix my ' + nb + ' mistake' + (nb === 1 ? '' : 's') + ' and beat my score' : '🔥 Retake the exam and beat my score') + '</button></div>'
        + '<div><div style="margin-bottom:8px"><span style="display:inline-block;background:#dfe8ff;color:#1d3fa8;font-weight:800;font-size:13px;letter-spacing:.3px;border-radius:999px;padding:5px 14px">✔ OPTIONAL: NO RETAKE NEEDED</span></div><button class="go" id="mxmv" style="font-size:19px;padding:15px 34px;background:#3e63d8;box-shadow:0 6px 18px rgba(62,99,216,.4)">📊 Analyze my mistakes and continue</button></div></div></div>'
        : '<div style="text-align:center;margin:22px 0 8px"><p class="mut">The retake is used. Your best mark is kept.</p><button class="go" id="mxmv" style="font-size:19px;padding:15px 34px;background:#3e63d8">📊 Analyze my mistakes and continue</button></div>') + '</div>');
    $("mxmv").onclick = function(){ if (can){ S.retook = true; try { cfg.onRetake && cfg.onRetake(); } catch (e) {} } explain(res); };
    if ($("mxrt")) $("mxrt").onclick = function(){ S.retook = true; var keep = {}; S.lock = LK; if (LK){ res.rows.forEach(function(r){ if (LK[r.n]){ var k = K[r.n], mk = k.m1 ? "m" + k.m1 : k.multi ? "m" + k.multi : null; if (mk){ if (S.ans[mk] != null) keep[mk] = S.ans[mk]; } else if (S.ans[r.n] != null) keep[r.n] = S.ans[r.n]; } }); } S.ans = keep; if (LK){ var fo = N.filter(function(n){ return !LK[n]; })[0]; cfg.parts.forEach(function(pp, i){ if (pp.qs.indexOf(fo) > -1) S.part = i; }); } else S.part = 0; S.done = false; S.endedAt = 0; try { cfg.onRetake && cfg.onRetake(); } catch (e) {} exam(); };
  }
  /* 2. the explanations, then the way on */
  function explain(res){
    var pct = Math.round(100 * res.score / res.total), col = pct >= 80 ? "#12805c" : pct >= 60 ? "#d98e04" : "#c62828", filt = "all";
    function list(){
      return res.rows.filter(function(r){ return filt === "all" || !r.ok; }).map(function(r){
        return '<div class="rv ' + (r.ok ? "g" : "b") + '"><div class="h"><b class="n">' + r.n + '</b><span>' + esc(r.text) + '</span><i>' + (r.ok ? "✔" : "✖") + '</i></div><div class="d">'
          + (r.ok ? 'Your answer: <strong>' + esc(r.said) + '</strong>' : 'You wrote: <s>' + esc(r.said || "(empty)") + '</s>' + (r.saidT ? ' <span class="otx">“' + esc(r.saidT) + '”</span>' : '') + '<br>Correct: <strong>' + esc(r.right) + '</strong>' + (r.rightT ? ' <span class="otx">“' + esc(r.rightT) + '”</span>' : ''))
          + (r.ev ? '<div class="ev">' + (rd ? "📖" : "🎧") + ' “' + esc(String(r.ev).replace(/^[“"]+|[”"]+$/g, "")) + '”' + (r.t != null && one ? ' <button class="pill" data-seek="' + r.t + '">▶ ' + mmss(r.t) + '</button>' : '') + '</div>' : '')
          + (!r.ok && r.why ? '<div class="wy"><b>🔍 Why the answer is “' + esc(r.right) + '”</b>' + esc(r.why) + '</div>' : '')
          + (!r.ok && r.uz ? '<div class="wy uz"><b>🇺🇿 Tushuntirish</b>' + esc(r.uz) + '</div>' : '') + '</div></div>'; }).join("");
    }
    setHTML(topbar("Explanations") + '<div class="wrap"><h1 style="text-align:center">Explanations</h1>'
      + '<div class="ring" style="--c:' + col + ';--a:' + (3.6 * pct) + 'deg"><div><b>' + res.score + '</b><small>of ' + res.total + '</small></div></div>'
      + '<div class="sum"><div class="cd"><b>' + pct + '%</b><small>correct</small></div>' + (ie && res.total === 40 ? '<div class="cd"><b>' + (rd ? rband(res.score) : band(res.score)) + '</b><small>estimated band</small></div>' : '') + res.parts.map(function(p){ return '<div class="cd"><b>' + p.g + ' / ' + p.n + '</b><small>' + esc(p.t) + '</small></div>'; }).join("") + '</div>'
      + (one && !rd ? '<div class="rvp"><b>🎧 Review audio</b><audio id="ra" controls preload="none"></audio><span class="mut">Free to play, pause and jump. Press a time to hear the sentence.</span></div>' : '')
      + (cfg.onExit ? '<div style="text-align:center;margin:14px 0 4px"><button class="go" id="mxexit">Finish ' + WORD + ' ✔</button></div>' : '') + '<div style="margin:12px 0"><button class="pill on" id="fa">All questions</button> <button class="pill" id="fm">Mistakes only (' + (res.total - res.score) + ')</button></div><div id="rl">' + list() + '</div></div>');
    function bind(){ [].forEach.call(R.querySelectorAll("[data-seek]"), function(b){ b.onclick = function(){ var a = $("ra"); recUrl(0).then(function(u){ if (!a.src) a.src = u; var go = function(){ a.currentTime = +b.getAttribute("data-seek") - 3; a.play(); }; if (a.readyState > 0) go(); else { a.onloadedmetadata = go; a.load(); } }); }; }); }
    bind();
    if ($("mxexit")) $("mxexit").onclick = function(){ try { cfg.onExit(res); } catch (e) {} };
    $("fa").onclick = function(){ filt = "all"; $("fa").classList.add("on"); $("fm").classList.remove("on"); $("rl").innerHTML = list(); bind(); };
    $("fm").onclick = function(){ filt = "bad"; $("fm").classList.add("on"); $("fa").classList.remove("on"); $("rl").innerHTML = list(); bind(); };
  }

  /* ---------- derive multi-answer keys ---------- */
  cfg.parts.forEach(function(p){ p.blocks.forEach(function(b){ if (b.t === "multi1") K[b.n].m1 = "x" + b.n; }); });
  GR.forEach(function(g2){ g2.forEach(function(n){ K[n].multi = g2.join("-"); K[n].group = g2; }); });
  cfg.parts.forEach(function(p){ if (!p.qs){ p.qs = []; (JSON.stringify(p.passage || "").match(/\{\{\d+\}\}/g) || []).forEach(function(x){ p.qs.push(+x.replace(/\D/g, "")); });
    p.blocks.forEach(function(b){ var m = JSON.stringify(b).match(/\{\{\d+\}\}/g) || []; m.forEach(function(x){ p.qs.push(+x.replace(/\D/g, "")); }); if (b.n && !Array.isArray(b.n)) p.qs.push(b.n); if (b.n && Array.isArray(b.n)) b.n.forEach(function(n){ p.qs.push(n); }); if (b.r && b.t === "match") b.r.forEach(function(r){ p.qs.push(r[0]); }); }); p.qs = p.qs.filter(function(n, i, arr){ return typeof n === "number" && K[n] && arr.indexOf(n) === i; }); p.qs.sort(function(a, b){ return a - b; }); } });
  return {start: intro, resumeListen: function(rs){ S.done = false; S.ans = rs.ans || {}; S.notes = rs.notes || {}; if (rs.stage === "notes") notes(rs.rec || 0); else { S.stage = "exam"; if (one) examIE(); else examML(rs.part || rs.rec || 0); } }, resumeExam: function(best, retook, rs){ S.done = false; if (best){ S.best = best; S.result = best; } S.retook = !!retook; S.lock = (retook && best && best.rows) ? lockSet(best) : null; S.ans = rs.ans || {}; S.part = rs.part || 0; S.resumeEnd = rs.endAt || 0; examRD(); }, state: S, destroy: function(){ try { clearT(); stopAudio(); } catch (x) {} }, showResult: function(r, retook, explainNow){ S.done = true; S.result = r; S.best = r; S.retook = !!retook; S.stage = "result"; result(r, explainNow); }, skip: function(){ if (A && A.duration && isFinite(A.duration)) A.currentTime = Math.max(0, A.duration - 4); }};
}
g.MockExam = MockExam;
})(window);
