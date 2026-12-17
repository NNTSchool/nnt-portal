/* one recording at a time: starting any audio stops whichever other one is still playing */
(function(){
  if (window.__nntOneAudio) return; window.__nntOneAudio = 1;
  var P = HTMLMediaElement.prototype.play, cur = null;
  HTMLMediaElement.prototype.play = function(){
    if (cur && cur !== this){ try { cur.pause(); } catch (e) {} }
    cur = this; return P.apply(this, arguments);
  };
})();
/* writing feedback: one button per marking criterion, each explains the score */
(function(){
  if (window.nntCrit) return;
  var css = '.cxr{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:14px 0 10px}@media(max-width:700px){.cxr{grid-template-columns:1fr 1fr}}'
  + '.cxb{font:inherit;cursor:pointer;border:2px solid #cfd8ea;background:#fff;color:#16305a;border-radius:14px;padding:10px 8px;text-align:center;display:flex;flex-direction:column;gap:2px;align-items:center;transition:.15s}'
  + '.cxb span{font:800 12.5px/1.2 system-ui;letter-spacing:.04em}.cxb b{font:800 24px/1.1 system-ui}.cxb b small{font-size:13px;opacity:.7;font-weight:700}.cxb em{font-style:normal;font:800 11px system-ui;background:#e8efff;color:#1558b0;border-radius:99px;padding:2px 10px;margin-top:3px}'
  + '.cxb:hover{border-color:#1558b0}.cxb.on{background:#1558b0;border-color:#1558b0;color:#fff}.cxb.on em{background:#fff}'
  + '.cxd{background:#fff;border:2px solid #1558b0;border-radius:16px;padding:14px 18px;margin:0 0 14px;text-align:left;box-shadow:0 6px 20px rgba(21,88,176,.08)}.cxd[hidden]{display:none}'
  + '.cxd h3{margin:0 0 4px;font:800 19px system-ui}.cxd .cxs{font:600 15px/1.45 system-ui;color:#36507a;margin:0 0 10px}.cxd h4{margin:10px 0 3px;font:800 13px system-ui;letter-spacing:.04em;text-transform:uppercase;color:#1558b0}'
  + '.cxd ul{margin:0;padding-left:20px;font-size:15.5px;line-height:1.5}.cxd li{margin-bottom:5px}.cxd .bd{color:#c1121f;font-weight:700;text-decoration:line-through}.cxd .fx{color:#1b7f3b;font-weight:700}.cxd small{display:block;color:#5d6f8f}';
  var st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var DESC = {
    ta: ["The task is only barely answered. Most of what you wrote is off the topic or too short.", "Part of the task is answered, but important ideas are missing or not developed.", "The task is answered, but some ideas stay general or are not fully explained.", "The task is answered well. Most ideas are relevant and developed.", "The task is answered fully with clear, well-developed ideas."],
    cc: ["Hard to follow: little structure and almost no linking.", "Some structure, but paragraphs or linking are weak, so the reader has to work hard.", "Clear enough, but linking is basic or repeated and paragraphs are uneven.", "Well organised with clear paragraphs and a good range of linking.", "Very well organised, easy to follow, linking used naturally."],
    gr: ["Errors in almost every sentence, so the meaning is often unclear.", "Many errors, even in simple sentences. They sometimes make the meaning hard to follow.", "Simple sentences are mostly right, but errors are frequent and complex sentences often break.", "Mostly accurate, with only a few errors that do not block the meaning.", "Accurate, with a good range of structures and very few slips."],
    lr: ["Very limited vocabulary, often repeated or wrongly used.", "Basic vocabulary with frequent repetition, wrong word choice or spelling mistakes.", "Enough vocabulary for the task, but limited range, repetition and some wrong words.", "Good range of vocabulary, used mostly correctly.", "Wide, precise vocabulary used naturally."]
  };
  var NAME = {ta: "TASK ACHIEVEMENT", cc: "COHERENCE & COHESION", gr: "GRAMMAR", lr: "VOCABULARY"}, ABBR = {ta: "TA", cc: "CC", gr: "GR", lr: "LR"};
  window.nntCx = function(b){
    var root = b.closest(".cxw") || document, k = b.getAttribute("data-k"), was = b.classList.contains("on");
    [].forEach.call(root.querySelectorAll(".cxb"), function(x){ x.classList.remove("on"); }); [].forEach.call(root.querySelectorAll(".cxd"), function(x){ x.hidden = true; });
    if (!was){ b.classList.add("on"); var d = root.querySelector('.cxd[data-k="' + k + '"]'); if (d){ d.hidden = false; try { d.scrollIntoView({block: "nearest", behavior: "smooth"}); } catch (e) {} } }
  };
  window.nntCrit = function(W, ML, esc, san){
    san = san || function(x){ return x; };
    var E = function(x){ return esc(san(x == null ? "" : String(x))); };
    var sc = ML ? {ta: W.m75.ta, cc: W.m75.cc, gr: W.m75.gr, lr: W.m75.lr} : {ta: W.ta, cc: W.cc, gr: W.gr, lr: W.lr};
    var mx = ML ? {ta: 19, cc: 19, gr: 19, lr: 18} : {ta: 9, cc: 9, gr: 9, lr: 9};
    var lines = {ta: {g: [], b: []}, cc: {g: [], b: []}, gr: {g: [], b: []}, lr: {g: [], b: []}};
    function cls(x){ return /link|connect|paragraph|organis|introduc|conclusion|structure of your essay|order/i.test(x) ? "cc" : /mistake|underlin|grammar|tense|verb|agreement|sentence correctly|article|plural/i.test(x) ? "gr" : /unit phrase|amber|vocab|synonym|repeat|spelling|word choice|chunk|collocation/i.test(x) ? "lr" : "ta"; }
    (W.good || []).forEach(function(x){ lines[cls(x)].g.push(x); }); (W.better || []).forEach(function(x){ lines[cls(x)].b.push(x); });
    var gate = W.gate || {}, why = {ta: [], cc: [], gr: [], lr: []};
    var need = W.need || 0;
    if (need) why.ta.push(W.n + " words written (needed " + need + ")" + (W.n >= need ? "." : ", so the mark is lowered."));
    if (typeof W.rel === "number") why.ta.push("About " + Math.round(W.rel * 100) + "% of your sentences are on the topic of the question.");
    if (typeof W.ideaHits === "number" && W.P && W.P.ideas) why.ta.push("You used " + W.ideaHits + " of the " + W.P.ideas.length + " key ideas from the article.");
    if (gate.paras && gate.paras.length) why.cc.push("You wrote " + gate.paras.length + " paragraph" + (gate.paras.length === 1 ? "" : "s") + " (" + gate.paras.join(" + ") + " words).");
    var out = '<div class="cxw"><div class="cxr">';
    ["ta", "cc", "gr", "lr"].forEach(function(k){ out += '<button type="button" class="cxb" data-k="' + k + '" onclick="nntCx(this)"><span>' + NAME[k] + '</span><b>' + sc[k] + '<small> / ' + mx[k] + '</small></b><em>' + ABBR[k] + ' EXP ▾</em></button>'; });
    out += '</div>';
    ["ta", "cc", "gr", "lr"].forEach(function(k){
      var r = sc[k] / mx[k], di = r < .3 ? 0 : r < .5 ? 1 : r < .68 ? 2 : r < .85 ? 3 : 4;
      var h = '<div class="cxd" data-k="' + k + '" hidden><h3>' + NAME[k] + ' · ' + sc[k] + ' / ' + mx[k] + '</h3><p class="cxs">' + esc(DESC[k][di]) + '</p>';
      var ev = why[k].slice(); var G = k === "gr" ? W.gvG : k === "lr" ? W.gvV : null;
      var good = (G && G.good ? G.good : []).concat(lines[k].g), bet = lines[k].b;
      if (k === "gr" && G && G.total != null) ev.unshift(G.total + " grammar mistake" + (G.total === 1 ? "" : "s") + " found in your essay.");
      if (ev.length) h += '<h4>Why this mark</h4><ul>' + ev.map(function(x){ return '<li>' + E(x) + '</li>'; }).join("") + '</ul>';
      if (good.length) h += '<h4>✅ What helped</h4><ul>' + good.map(function(x){ return '<li>' + E(x) + '</li>'; }).join("") + '</ul>';
      if (G && G.fix && G.fix.length) h += '<h4>🔧 What pulled it down</h4><ul>' + G.fix.map(function(f){ return '<li><b>' + E(f.cat) + (f.count ? ' (' + f.count + ')' : '') + '</b><br><span class="bd">' + E(f.bad) + '</span> → <span class="fx">' + E(f.fix) + '</span>' + (f.extra ? '<br><span class="bd">' + E(f.extra.bad) + '</span> → <span class="fx">' + E(f.extra.fix) + '</span>' : '') + '<small>' + E(f.why) + '</small></li>'; }).join("") + '</ul>';
      else if (G && !G.fix.length) h += '<h4>🔧 What pulled it down</h4><p style="margin:0">No clear mistakes found here.</p>';
      if (bet.length) h += '<h4>🎯 To raise it</h4><ul>' + bet.map(function(x){ return '<li>' + E(x) + '</li>'; }).join("") + '</ul>';
      if (G && G.next) h += '<h4>➡️ Next time</h4><p style="margin:0">' + E(G.next) + '</p>';
      if (k === "ta" && !why.ta.length && !good.length && !bet.length) h += '<p style="margin:0">Cover every part of the question and develop each idea with a reason or an example.</p>';
      out += h + '</div>';
    });
    return out + '</div>';
  };
})();

/* NNT classroom Novel: home page, key check, listening part runner, breaks, class key. Window.CNV = {open(opts)} */
(function(){
  var O = null, R = null, S = {}, A = null;
  function el(i){ return document.getElementById(i); }
  function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  var ESC0 = esc;
  var CSS = '#cnv{position:fixed;inset:0;z-index:80;overflow:auto;-webkit-overflow-scrolling:touch;color:#eaf1ff;font-family:Lexend,system-ui,sans-serif;background:#070b1d}'
  + '#cnv .bg{position:fixed;inset:0;z-index:0;background:radial-gradient(900px 520px at 85% -10%,#2a1b6e 0,transparent 60%),radial-gradient(800px 500px at -10% 105%,#06506b 0,transparent 60%),#070b1d}'
  + '#cnv .w{position:relative;z-index:1;max-width:1240px;margin:0 auto;padding:18px 16px 60px}'
  + '#cnv h1,#cnv h2,#cnv b{color:#fff}#cnv h1,#cnv h2{margin:0 0 8px;letter-spacing:-.02em}#cnv p{line-height:1.5}'
  + '#cnv .row{display:flex;align-items:center;gap:10px}#cnv .sp{flex:1}'
  + '#cnv .tb{display:flex;align-items:center;gap:10px;margin-bottom:14px}'
  + '#cnv .pill{border:1.5px solid rgba(255,255,255,.28);background:rgba(255,255,255,.07);color:#fff;border-radius:99px;padding:9px 16px;font-weight:600;font-size:15px;line-height:1;font-family:inherit;cursor:pointer;touch-action:manipulation}'
  + '#cnv .card{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:20px;padding:18px;margin:12px 0}'
  + '#cnv .big{display:block;width:100%;border:0;border-radius:20px;padding:22px 18px;font-weight:800;font-size:24px;line-height:1.1;font-family:inherit;color:#06122e;cursor:pointer;background:linear-gradient(120deg,#5df2d6,#7aa2ff 55%,#c58bff);box-shadow:0 12px 40px rgba(110,140,255,.45);touch-action:manipulation}'
  + '#cnv .big small{display:block;font-weight:600;font-size:14px;opacity:.8;margin-top:6px}'
  + '#cnv .go{border:0;border-radius:14px;padding:14px 20px;font-weight:700;font-size:17px;line-height:1;font-family:inherit;color:#06122e;background:linear-gradient(120deg,#5df2d6,#7aa2ff);cursor:pointer;touch-action:manipulation}'
  + '#cnv .go[disabled]{opacity:.4}'
  + '#cnv .hero{text-align:center;padding:34px 8px 10px}#cnv .hero h1{font-size:34px}'
  + '#cnv .sub{opacity:.8}#cnv .warn{background:#3a2330;border:1px solid #ff7a9a;border-radius:16px;padding:14px}#cnv .ok{background:#0d3a35;border:1px solid #5df2d6;border-radius:16px;padding:14px}'
  + '#cnv .dots{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 12px}#cnv .dots i{width:26px;height:6px;border-radius:4px;background:rgba(255,255,255,.18)}#cnv .dots i.on{background:#5df2d6}#cnv .dots i.cur{background:#c58bff}'
  + '#cnv .pl{display:flex;align-items:center;gap:12px}#cnv .bar{flex:1;height:8px;border-radius:6px;background:rgba(255,255,255,.15);overflow:hidden}#cnv .bar b{display:block;height:100%;width:0;background:linear-gradient(90deg,#5df2d6,#c58bff)}'
  + '#cnv .it{display:flex;gap:8px;align-items:center;margin:8px 0}#cnv .it span{width:28px;opacity:.7;text-align:right}'
  + '#cnv input.a,#cnv textarea.a{flex:1;width:100%;box-sizing:border-box;border:1.5px solid rgba(255,255,255,.28);background:rgba(0,0,0,.28);color:#fff;border-radius:12px;padding:11px 12px;font-weight:500;font-size:17px;font-family:inherit}'
  + '#cnv textarea.a{min-height:130px}#cnv .r{margin:8px 0;padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.25)}#cnv .r.g{border-left:4px solid #5df2d6}#cnv .r.b{border-left:4px solid #ff7a9a}'
  + '#cnv .r small{display:block;opacity:.85;margin-top:3px}#cnv .nk{filter:drop-shadow(0 14px 30px rgba(120,100,255,.6));animation:cnk 1s ease-out}@keyframes cnk{0%{transform:scale(.3) rotate(-30deg);opacity:0}60%{transform:scale(1.12) rotate(6deg);opacity:1}100%{transform:scale(1)}}';
  CSS += '#cnv .big.dim{background:linear-gradient(120deg,#39425f,#2a3152);color:#c9d3f5;box-shadow:none}#cnv .shk{animation:esh .4s}@keyframes esh{20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}'
  + '#cnv .hi{font-size:56px}#cnv .pth{position:relative;margin:6px auto 0;max-width:560px}#cnv .pl2{position:absolute;inset:0;width:100%;height:100%}#cnv .pl2 path{fill:none;stroke:rgba(255,255,255,.22);stroke-width:2;stroke-dasharray:5 6;vector-effect:non-scaling-stroke}'
  + '#cnv .nd{position:absolute;transform:translate(-50%,-50%);width:150px;height:128px;border-radius:50%;border:0;color:#fff;cursor:pointer;touch-action:manipulation;display:flex;align-items:center;justify-content:center;font-family:inherit;--d:#3b2a8f;box-shadow:0 12px 0 var(--d),0 18px 24px rgba(0,0,0,.4)}'
  + '#cnv .nd:active{transform:translate(-50%,-47%);box-shadow:0 5px 0 var(--d)}#cnv .nd u{position:absolute;right:10px;top:6px;width:34px;height:34px;border-radius:50%;background:#fff;color:#c47a00;font-weight:800;font-size:19px;text-decoration:none;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.25)}#cnv .nn{font-size:68px;font-weight:800;line-height:1;color:#fff;text-shadow:0 5px 0 rgba(0,0,0,.28),0 0 22px rgba(255,255,255,.35);letter-spacing:-.03em}'
  + '#cnv .nd.done{background:radial-gradient(ellipse at 35% 25%,#ffe58a,#ffb12b);--d:#c47a00}#cnv .nd.idle{background:radial-gradient(ellipse at 35% 25%,#a99bff,#6b4df0);--d:#3b2a8f}#cnv .nd.cur{background:radial-gradient(ellipse at 35% 25%,#7dfbe2,#16b8d6);--d:#0a7f96;animation:ndp 1.8s ease-in-out infinite}@keyframes ndp{50%{transform:translate(-50%,-53%)}}'
  + '#cnv .nd em{position:absolute;top:-38px;left:50%;transform:translateX(-50%);background:#fff;color:#06122e;border-radius:12px;padding:6px 12px;font-weight:800;font-size:13px;font-style:normal;letter-spacing:.08em;box-shadow:0 4px 0 rgba(0,0,0,.25)}'
  + '#cnv .bn{display:flex;align-items:center;justify-content:space-between;background:linear-gradient(120deg,#6b4df0,#16b8d6);border-radius:20px;padding:14px 16px;box-shadow:0 6px 0 #3b2a8f;margin:4px 0 6px}#cnv .bn small{display:block;opacity:.85;font-weight:700;letter-spacing:.08em;font-size:12px}#cnv .bn b{font-size:19px}#cnv .bn i{font-style:normal;font-size:24px;border-left:2px solid rgba(255,255,255,.35);padding-left:14px}'
  + '#cnv .cld{position:absolute;left:0;right:0;top:0;pointer-events:none;background:linear-gradient(#070b1d 0,#070b1d 38%,rgba(7,11,29,0) 100%)}#cnv .cl{position:absolute;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#fff 0,#dfe9ff 55%,#aebfff 100%);filter:blur(2px)}';
  CSS += '#cnv .hm{position:relative;min-height:calc(100vh - 36px);display:flex;align-items:center;justify-content:space-between;gap:30px;overflow:hidden}#cnv .hmb{position:absolute;left:0;top:0;z-index:3}#cnv .hmo{position:absolute;right:0;top:0;z-index:3}'
  + '#cnv .hmL{position:relative;z-index:2;max-width:620px}#cnv .hmt{display:inline-block;font-weight:800;font-size:13px;letter-spacing:.22em;color:#5df2d6;border:1.5px solid rgba(93,242,214,.5);border-radius:99px;padding:7px 16px;background:rgba(93,242,214,.08)}'
  + '#cnv .hmh{font-size:64px;line-height:1.04;letter-spacing:-.035em;margin:20px 0 14px;font-weight:800;color:#fff}#cnv .hmh em{font-style:normal;background:linear-gradient(100deg,#5df2d6,#7aa2ff 45%,#ff7ad9);-webkit-background-clip:text;background-clip:text;color:transparent}'
  + '#cnv .hmp{font-size:21px;opacity:.85;margin:0 0 24px;max-width:520px}#cnv .hmc{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:30px}#cnv .hmc span{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.2);border-radius:16px;padding:12px 18px;font-size:22px}#cnv .hmc b{font-size:16px;color:#fff}'
  + '#cnv .hmg{position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:18px;border:0;border-radius:22px;padding:24px 40px;font-family:inherit;font-weight:800;font-size:26px;letter-spacing:.06em;color:#06122e;cursor:pointer;background:linear-gradient(110deg,#5df2d6,#7aa2ff 55%,#ff7ad9);box-shadow:0 0 0 0 rgba(122,162,255,.7),0 16px 50px rgba(110,140,255,.55);animation:hmp 2s ease-in-out infinite}'
  + '#cnv .hmg b{font-size:30px;transition:transform .2s}#cnv .hmg:hover b{transform:translateX(8px)}#cnv .hmg:before{content:"";position:absolute;top:0;bottom:0;width:60px;left:-90px;background:rgba(255,255,255,.55);transform:skewX(-22deg);animation:hms 3s ease-in-out infinite}'
  + '@keyframes hmp{50%{box-shadow:0 0 0 18px rgba(122,162,255,0),0 16px 60px rgba(110,140,255,.75)}}@keyframes hms{0%,55%{left:-90px}100%{left:120%}}'
  + '#cnv .hmR{position:relative;z-index:1;flex:none;width:440px;height:440px;display:flex;align-items:center;justify-content:center}#cnv .orb{position:relative;width:400px;height:400px;display:flex;align-items:center;justify-content:center;animation:hmf 6s ease-in-out infinite}@keyframes hmf{50%{transform:translateY(-14px)}}'
  + '#cnv .rg{position:absolute;inset:0;border-radius:50%;border:6px solid transparent;background:conic-gradient(from 0deg,#5df2d6,#7aa2ff,#ff7ad9,#5df2d6) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);-webkit-mask-composite:xor;animation:hmr 9s linear infinite;filter:drop-shadow(0 0 18px rgba(122,162,255,.7))}'
  + '#cnv .rg.r2{inset:30px;animation-duration:14s;animation-direction:reverse;opacity:.55}@keyframes hmr{to{transform:rotate(360deg)}}'
  + '#cnv .core{position:relative;width:250px;height:250px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#3b2f9a,#120c44 70%);box-shadow:inset 0 0 40px rgba(122,162,255,.35),0 0 70px rgba(122,162,255,.4);display:flex;flex-direction:column;align-items:center;justify-content:center}'
  + '#cnv .core small{font-weight:800;letter-spacing:.24em;font-size:13px;color:#9fb4ff}#cnv .core b{font-size:128px;line-height:1;font-weight:800;background:linear-gradient(160deg,#fff,#9fd0ff 60%,#c58bff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 rgba(0,0,0,.25))}'
  + '#cnv .orb i{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 18px 6px rgba(255,255,255,.6)}#cnv .o1{width:16px;height:16px;left:50%;top:-8px;animation:hmo 7s linear infinite;transform-origin:0 208px}#cnv .o2{width:11px;height:11px;left:50%;top:-5px;background:#5df2d6;transform-origin:0 205px;animation:hmo 11s linear infinite reverse}#cnv .o3{width:9px;height:9px;left:50%;top:-4px;background:#ff7ad9;transform-origin:0 204px;animation:hmo 15s linear infinite}@keyframes hmo{to{transform:rotate(360deg)}}'
  + '#cnv .sk{position:absolute;border-radius:50%;background:#fff;opacity:0;animation:hmk 4s ease-in-out infinite}@keyframes hmk{50%{opacity:.9;transform:scale(1.8)}}';
  CSS += '#cnv .cld{background:none!important;overflow:hidden;left:-200px!important;right:-200px!important}#cnv .cli{-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 58%,transparent 100%);position:absolute;height:auto;max-width:none;animation:cdr 9s ease-in-out infinite alternate;filter:drop-shadow(0 10px 22px rgba(60,80,190,.5)) saturate(1.2) contrast(1.05)}@keyframes cdr{from{transform:translateX(-14px)}to{transform:translateX(14px)}}'
  + '#cnv .hnt{position:absolute;transform:translateX(-50%);white-space:nowrap;font-weight:700;font-size:18px;color:#bfe9ff;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.2);border-radius:99px;padding:8px 18px}';
  CSS += '#cnv .fin{text-align:center;padding:36px 0 60px;position:relative;overflow:hidden;min-height:90vh}#cnv .kdrop{width:210px;margin:30px auto 0;animation:kdrop 1.5s cubic-bezier(.3,1.4,.5,1) both,kglow 2.6s 1.5s ease-in-out infinite;filter:drop-shadow(0 0 30px rgba(122,162,255,.75))}'
  + '@keyframes kdrop{0%{transform:translateY(-110vh) rotate(-40deg) scale(.6)}70%{transform:translateY(18px) rotate(10deg) scale(1.05)}100%{transform:none}}@keyframes kglow{50%{transform:translateY(-8px) rotate(3deg);filter:drop-shadow(0 0 56px rgba(140,190,255,.95))}}'
  + '#cnv .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,#fff,rgba(255,226,122,.6) 30%,transparent 60%);opacity:0;animation:flsh 1.1s 1.1s ease-out both;pointer-events:none}@keyframes flsh{0%{opacity:.95}100%{opacity:0}}'
  + '#cnv .spk i{position:absolute;top:-30px;border-radius:2px;opacity:0;animation:fall linear infinite;animation-fill-mode:both}@keyframes fall{0%{transform:translateY(0) rotate(0);opacity:0}8%{opacity:1}100%{transform:translateY(105vh) rotate(540deg);opacity:.9}}'
  + '#cnv .fh{font-size:58px;line-height:1.05;letter-spacing:-.03em;margin:26px 0 6px;font-weight:800;color:#fff;opacity:0;animation:fup .8s 1.5s both}#cnv .fn{font-size:20px;color:#bfe9ff;margin:0 0 26px;opacity:0;animation:fup .8s 1.8s both}@keyframes fup{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}'
  + '#cnv .fst{display:flex;gap:14px;justify-content:center;margin:0 auto 28px;opacity:0;animation:fup .8s 2.1s both}#cnv .fst div{min-width:150px;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.16);border-radius:18px;padding:16px 12px}#cnv .fst b{display:block;font-size:40px;font-weight:800;color:#ffd23f}#cnv .fst span{font-size:13px;color:#bcd0ff}#cnv .fin .go{opacity:0;animation:fup .8s 2.5s both}'
  + '#cnv .nd.pop,#cnv .nd.cur.pop{animation:ppop 1.1s cubic-bezier(.2,1.5,.4,1) both}@keyframes ppop{0%{transform:translate(-50%,-50%) scale(0);filter:brightness(3) drop-shadow(0 0 40px #fff)}100%{transform:translate(-50%,-50%) scale(1);filter:none}}';
  CSS += '#cnv .fch{display:flex;align-items:center;justify-content:center;gap:0;margin:80px auto 0;max-width:1400px}#cnv .fc{position:relative;flex:1 1 0;min-width:0;height:440px;border:0;border-radius:28px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:inherit;color:#c3cdf5;background:linear-gradient(160deg,#2c3454,#232a47);box-shadow:0 14px 0 #161b33,0 22px 40px rgba(0,0,0,.35);cursor:pointer;touch-action:manipulation}'
  + '#cnv .fc .fi{font-size:84px;line-height:1}#cnv .fc b{font-size:30px;font-weight:800;line-height:1.1}#cnv .fc small{font-size:18px;font-weight:700;opacity:.8}#cnv .fc em{font-style:normal;font-size:14px;font-weight:700;padding:5px 14px;border-radius:99px;background:rgba(255,255,255,.1)}#cnv .fc .fb{position:absolute;top:16px;left:18px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.14);font-style:normal;font-weight:800;font-size:20px;display:flex;align-items:center;justify-content:center}'
  + '#cnv .fc.on{color:#0b1130;background:linear-gradient(135deg,#5df2d6,#7aa2ff 55%,#c58bff);box-shadow:0 14px 0 #3b4fa8,0 26px 50px rgba(122,162,255,.45);animation:fpl 2.4s ease-in-out infinite}#cnv .fc.on b{color:#0b1130}#cnv .fc.on em{background:rgba(255,255,255,.55)}#cnv .fc.on .fb{background:rgba(255,255,255,.6)}@keyframes fpl{50%{transform:translateY(-6px)}}'
  + '#cnv .fl{flex:0 0 170px;display:flex;flex-direction:column;align-items:center;gap:8px;color:#7d8fd6}#cnv .fl svg{width:130px;height:26px}#cnv .fl span{font-size:14px;font-weight:700;color:#9fb4ff;background:rgba(255,255,255,.07);border:1.5px solid rgba(255,255,255,.16);border-radius:99px;padding:5px 12px;white-space:nowrap}';
  CSS += '#cnv .gr{display:grid;gap:12px 22px;margin:14px 0}#cnv .gr.g4{grid-template-columns:repeat(4,1fr)}#cnv .gr.g3{grid-template-columns:repeat(3,1fr)}#cnv .gr.g2{grid-template-columns:repeat(2,1fr)}#cnv .gr .it{display:flex;align-items:center;gap:10px;margin:0}#cnv .gr .it span{flex:0 0 30px;height:30px;border-radius:50%;background:rgba(122,162,255,.2);color:#bcd0ff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}#cnv .gr input.a{padding:9px 12px;font-size:18px}'
  + '#cnv .num input.a{font-size:22px;padding:11px 14px}#cnv .seek{flex:1;accent-color:#7aa2ff;height:6px;cursor:pointer}#cnv .spd{display:flex;align-items:center;gap:8px;margin-top:10px}#cnv .sp5{padding:7px 13px;font-size:14px}#cnv .sp5.on{background:#7aa2ff;color:#0b1130;border-color:#7aa2ff}';
  CSS += '#cnv .ins{display:flex;align-items:center;gap:18px;margin:16px 0 8px;padding:18px 22px;border-radius:20px;background:linear-gradient(120deg,rgba(93,242,214,.2),rgba(122,162,255,.22) 55%,rgba(197,139,255,.22));border:2px solid rgba(160,190,255,.55);box-shadow:0 0 34px rgba(122,162,255,.22)}#cnv .ins .ii{flex:0 0 58px;height:58px;border-radius:50%;background:linear-gradient(135deg,#5df2d6,#7aa2ff);display:flex;align-items:center;justify-content:center;font-size:30px}#cnv .ins small{display:block;font-size:12px;font-weight:800;letter-spacing:.2em;color:#ffd23f;margin-bottom:4px}#cnv .ins strong{font-size:24px;line-height:1.3;font-weight:700;color:#fff}';
  CSS += '#cnv .stp{display:flex;align-items:flex-start;justify-content:space-between;margin:6px 0 10px}#cnv .stp u{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.14);margin-top:23px;min-width:10px}#cnv .stp u.f{background:linear-gradient(90deg,#5df2d6,#7aa2ff)}'
  + '#cnv .sn{width:92px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:3px;opacity:.55}#cnv .sn .sb{width:50px;height:50px;border-radius:50%;background:#262e4d;display:flex;align-items:center;justify-content:center;font-size:24px;box-shadow:0 5px 0 #151a31}#cnv .sn small{font-size:12px;font-weight:700;color:#cfd8ff}#cnv .sn em{font-style:normal;font-size:11px;font-weight:700;color:#8fa0e0;min-height:13px}'
  + '#cnv .sn.dn{opacity:1}#cnv .sn.dn .sb{background:linear-gradient(135deg,#5df2d6,#2fb3a0);color:#06203a;font-weight:800;box-shadow:0 5px 0 #17766a}#cnv .sn.dn em{color:#5df2d6}#cnv .sn.cu{opacity:1}#cnv .sn.cu .sb{background:linear-gradient(135deg,#7aa2ff,#c58bff);box-shadow:0 5px 0 #4b3fa8,0 0 26px rgba(160,140,255,.8);animation:snp 1.8s ease-in-out infinite}#cnv .sn.cu small{color:#fff}#cnv .sn.cu em{color:#ffd23f}@keyframes snp{50%{transform:scale(1.12)}}'
  + '#cnv .fbk{position:relative;text-align:center;margin:18px 0 8px;padding:6px 0}#cnv .ring{width:190px;height:190px;border-radius:50%;margin:0 auto;background:conic-gradient(var(--c) var(--a),rgba(255,255,255,.12) 0);display:flex;align-items:center;justify-content:center;animation:rpop .8s cubic-bezier(.2,1.5,.4,1) both;box-shadow:0 0 40px rgba(255,255,255,.08)}#cnv .ring>div{width:156px;height:156px;border-radius:50%;background:#0b1130;display:flex;flex-direction:column;align-items:center;justify-content:center}#cnv .ring b{font-size:46px;line-height:1;color:var(--c)}#cnv .ring small{font-size:13px;color:#bcd0ff;margin-top:4px}@keyframes rpop{from{transform:scale(.4) rotate(-90deg);opacity:0}to{transform:none;opacity:1}}'
  + '#cnv .verd{font-size:30px;font-weight:800;letter-spacing:.06em;margin-top:12px;animation:fup .7s .5s both}#cout{position:relative}#cnv .fbk .spk{position:absolute;inset:0;overflow:hidden;pointer-events:none}'
  + '#cnv .fr{margin:16px 0}#cnv .fr.rl{display:flex;flex-direction:column;gap:10px}#cnv .rc{display:flex;align-items:center;gap:10px;border-radius:14px;padding:10px 12px;animation:rcp .5s cubic-bezier(.2,1.4,.4,1) both}#cnv .rc>div{flex:1;min-width:0}#cnv .rc.g{background:linear-gradient(120deg,rgba(93,242,214,.22),rgba(93,242,214,.06));border:1.5px solid rgba(93,242,214,.55)}#cnv .rc.b{background:linear-gradient(120deg,rgba(255,122,154,.22),rgba(255,122,154,.06));border:1.5px solid rgba(255,122,154,.55)}'
  + '#cnv .rc .rn{flex:0 0 28px;height:28px;border-radius:50%;background:rgba(255,255,255,.14);font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center}#cnv .rc b{font-size:19px;color:#e9fff9}#cnv .rc s{display:block;font-size:15px;color:#ff9db3;opacity:.9}#cnv .rc strong{display:block;font-size:19px;color:#ffd23f}#cnv .rc small{display:block;font-size:13px;color:#ffc0cf;margin-top:2px}#cnv .rc i{font-style:normal;font-weight:800;font-size:20px}#cnv .rc.g i{color:#5df2d6}#cnv .rc.b i{color:#ff7a9a}@keyframes rcp{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}';
  CSS += '#cnv .stp.fx .sn.cu .sb{background:linear-gradient(135deg,#ff9f43,#ff7a9a);box-shadow:0 5px 0 #a8452f,0 0 26px rgba(255,140,90,.8)}#cnv .stp.fx .sn.dn .sb{background:linear-gradient(135deg,#ffd23f,#ff9f43);box-shadow:0 5px 0 #a8661f}#cnv .stp.fx .sn.dn em{color:#ffd23f}#cnv .stp.fx u.f{background:linear-gradient(90deg,#ffd23f,#ff7a9a)}'
  + '#cnv .fxtag{display:inline-block;font-weight:800;letter-spacing:.14em;font-size:13px;color:#2b1200;background:linear-gradient(90deg,#ffd23f,#ff9f43);border-radius:99px;padding:6px 14px;margin:2px 0 6px}#cnv .ins.fixc{background:linear-gradient(120deg,rgba(255,210,63,.2),rgba(255,122,154,.2));border-color:rgba(255,170,100,.7);box-shadow:0 0 34px rgba(255,150,90,.22)}#cnv .ins.fixc .ii{background:linear-gradient(135deg,#ffd23f,#ff7a9a)}#cnv .ins.fixc small{color:#ffd23f}'
  + '#cnv .wu{display:block;font-weight:800;letter-spacing:.22em;font-size:13px;color:#ffd23f;margin-bottom:12px}#cnv .fixgo{margin-top:10px;background:linear-gradient(90deg,#ffd23f,#ff9f43,#ff7a9a);color:#2b1200;animation:fpl 2.2s ease-in-out infinite}'
  + '#cnv .brk{text-align:center;padding:26px 0 40px}#cnv .bh{font-size:56px;line-height:1.05;letter-spacing:-.03em;margin:0 0 8px;font-weight:800;color:#fff}#cnv .bring{position:relative;width:300px;height:300px;margin:22px auto 10px;filter:drop-shadow(0 0 30px rgba(122,162,255,.35))}#cnv .bring svg{width:100%;height:100%}#cnv .bc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}#cnv .bc small{font-size:13px;font-weight:800;letter-spacing:.2em;color:#9fb4ff}#cnv .bc b{font-size:78px;line-height:1.05;font-weight:800;background:linear-gradient(160deg,#fff,#9fd0ff 60%,#c58bff);-webkit-background-clip:text;background-clip:text;color:transparent}#cnv .bc em{font-style:normal;font-size:15px;font-weight:700;color:#bfe9ff}'
  + '#cnv .bring.late{animation:lshk 1s ease-in-out infinite;filter:drop-shadow(0 0 40px rgba(255,90,90,.6))}#cnv .bring.late #barc{stroke:#ff5a6e}#cnv .bring.late .bc b{background:linear-gradient(160deg,#fff,#ff9db3 60%,#ff5a6e);-webkit-background-clip:text;background-clip:text}#cnv .bring.late .bc b{font-size:64px}#cnv .bring.late .bc small,#cnv .bring.late .bc em{color:#ff9db3}@keyframes lshk{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}'
  + '#cnv .chips{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:8px}#cnv .chips span{padding:9px 16px;border-radius:99px;font-weight:700;font-size:15px;background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.18)}#cnv .chips span:nth-child(1){border-color:#5df2d6}#cnv .chips span:nth-child(2){border-color:#7aa2ff}#cnv .chips span:nth-child(3){border-color:#c58bff}#cnv .chips span:nth-child(4){border-color:#ffd23f}'
  + '#cnv .bk .be{font-size:92px;line-height:1;animation:rpop .8s cubic-bezier(.2,1.5,.4,1) both}#cnv .bk.lt .bh{color:#ffb3c1}#cnv .bk.good .bh{color:#baffef}#cnv .bk .fst{display:flex;gap:14px;justify-content:center;margin:20px auto 0}';
  /* soft, readable light theme (own palette: sky, lilac, mint, coral) */
  CSS += '#cnv{color:#10204a;background:#dbe7f5}#cnv .bg{background:radial-gradient(900px 520px at 85% -10%,#f6dcc9 0,transparent 60%),radial-gradient(800px 500px at -10% 105%,#b9e8e1 0,transparent 60%),linear-gradient(#d3e3f6,#e3e7f8)}'
  + '#cnv h1,#cnv h2,#cnv b{color:#10204a}#cnv .sub,#cnv .hmp{color:#3d4f80}#cnv .pill{border-color:#8fa6d6;background:rgba(255,255,255,.75);color:#10204a}'
  + '#cnv .card{background:#f6f9ff;border-color:#b9c9e6;box-shadow:0 6px 18px rgba(40,60,120,.08)}#cnv .card.ok{background:#d9f5ee;border-color:#2bb59b;color:#0b4a3e}#cnv .card.warn{background:#ffe9cf;border-color:#e0953c;color:#5a3300}#cnv .card.ok h2,#cnv .card.warn h2{color:inherit}'
  + '#cnv input.a,#cnv textarea.a{background:#fff;color:#10204a;border:2px solid #8fa6d6;font-weight:600}#cnv input.a:focus,#cnv textarea.a:focus{outline:none;border-color:#3e63d8;box-shadow:0 0 0 4px rgba(62,99,216,.2)}'
  + '#cnv .gr .it span,#cnv .rc .rn{background:rgba(16,32,74,.1);color:#10204a}#cnv .bar{background:rgba(16,32,74,.15)}'
  + '#cnv .rc.g{background:#d9f5ee;border-color:#2bb59b}#cnv .rc.g b{color:#0b4a3e}#cnv .rc.g i{color:#0c9c84}#cnv .rc.b{background:#fde3e9;border-color:#e0607f}#cnv .rc.b s{color:#b2334f}#cnv .rc.b strong{color:#7a4a00}#cnv .rc.b small{color:#a03355}#cnv .rc.b i{color:#d6395f}#cnv .rc small{color:#2b3a69!important;font-weight:600}#cnv .rc.b b{color:#5e1228!important}#cnv .rc.b small{color:#7d1f3a!important}#cnv .rc.b s{color:#a82a48!important}#cnv .rc.g small{color:#1b5a4c!important}'
  + '#cnv .ins{background:linear-gradient(120deg,#d7f5ef,#d9e6ff 55%,#eadcff);border-color:#7f9de0;box-shadow:0 6px 20px rgba(60,90,180,.14)}#cnv .ins strong{color:#10204a}#cnv .ins small{color:#a35b00}#cnv .ins.fixc{background:linear-gradient(120deg,#fff0cf,#ffdce4);border-color:#f0a060;box-shadow:0 6px 20px rgba(220,120,60,.16)}#cnv .ins.fixc small{color:#b25400}'
  + '#cnv .stp u{background:#b3c3e3}#cnv .sn{opacity:.85}#cnv .sn .sb{background:#c4d3ec;box-shadow:0 5px 0 #a3b6dc}#cnv .sn small{color:#10204a}#cnv .sn em{color:#4d5f93}#cnv .sn.dn em{color:#0c8a73}#cnv .stp.fx .sn.dn em{color:#b25400}#cnv .sn.cu small{color:#10204a}#cnv .sn.cu em{color:#b25400}'
  + '#cnv .ring{background:conic-gradient(var(--c) var(--a),rgba(16,32,74,.12) 0)}#cnv .ring>div{background:#f6f9ff}#cnv .ring small{color:#3d4f80}#cnv .wu{color:#b25400}#cnv .fxtag{color:#2b1200}'
  + '#cnv .fc{color:#3d4f80;background:linear-gradient(160deg,#cdd9ee,#bccbe6);box-shadow:0 14px 0 #9fb3d9,0 22px 36px rgba(40,60,120,.18)}#cnv .fc b{color:#10204a}#cnv .fc .fb{background:rgba(16,32,74,.12)}#cnv .fc em{background:rgba(255,255,255,.6)}#cnv .fc.on{box-shadow:0 14px 0 #3b4fa8,0 26px 50px rgba(62,99,216,.35)}#cnv .fl{color:#5a70b5}#cnv .fl span{background:#fff;border-color:#b9c9e6;color:#3d4f80}'
  + '#cnv .hnt{color:#10204a;background:rgba(255,255,255,.8);border-color:#b9c9e6}'
  + '#cnv .bh,#cnv .fh{color:#10204a}#cnv .fn{color:#3d4f80}#cnv .bring svg circle:nth-of-type(1){stroke:rgba(16,32,74,.12)}#cnv .bc small{color:#4d5f93}#cnv .bc em{color:#3d4f80}#cnv .bc b{background:linear-gradient(160deg,#10204a,#3e63d8 70%,#8a5cf0);-webkit-background-clip:text;background-clip:text}#cnv .bring.late .bc b{background:linear-gradient(160deg,#7a1230,#d6395f);-webkit-background-clip:text;background-clip:text}#cnv .bring.late .bc small,#cnv .bring.late .bc em{color:#b2334f}#cnv .bring.late #barc{stroke:#e0405f}'
  + '#cnv .chips span{background:#fff;color:#10204a}#cnv .fst div{background:#f6f9ff;border-color:#b9c9e6}#cnv .fst span{color:#3d4f80}#cnv .fst b{color:#d98b00}#cnv .bk.lt .bh{color:#b2334f}#cnv .bk.good .bh{color:#0b7a66}'
  + '#cnv .hmh{color:#10204a}#cnv .hmt{color:#b25400}#cnv .hmc span{background:#fff;border-color:#b9c9e6;color:#10204a}#cnv .hmc span b{color:#10204a}#cnv .sp5.on{background:#3e63d8;border-color:#3e63d8;color:#fff}#cnv .spk i{opacity:1}';
  CSS += '@media(max-width:760px){#cnv .hm{padding-top:62px;box-sizing:border-box}#cnv .hmh{font-size:46px}}';

  /* ---------- reading: split screen ---------- */
  CSS += '#cnv .w.rdw{max-width:1700px;padding:12px 18px 24px}#cnv .rdh{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:4px 0 10px}#cnv .rdh h2{margin:0;font-size:26px;letter-spacing:-.02em}'
  + '#cnv .rds{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#cnv .rds span{padding:6px 12px;border-radius:99px;font-weight:800;font-size:13px;background:#fff;border:2px solid #b9c9e6;color:#4d5f93}#cnv .rds span.cu{background:#3e63d8;border-color:#3e63d8;color:#fff;animation:fpl 2.2s ease-in-out infinite}#cnv .rds span.dn{background:#d9f5ee;border-color:#2bb59b;color:#0b6a58}'
  + '#cnv .rtm{margin-left:auto;font-weight:800;font-size:18px;padding:6px 14px;border-radius:12px;background:#fff;border:2px solid #b9c9e6;color:#10204a;font-variant-numeric:tabular-nums}#cnv .rtm.late{background:#fde3e9;border-color:#e0607f;color:#b2334f}'
  + '#cnv .rsp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}#cnv .rpn{background:#fffdf7;border:2px solid #c9d6ee;border-radius:18px;box-shadow:0 8px 24px rgba(40,60,120,.1);height:calc(100vh - 150px);min-height:420px;overflow-y:auto;padding:22px 28px 30px;scroll-behavior:smooth}'
  + '#cnv .rpn.q{background:#f6f9ff;padding:18px 22px 24px}#cnv mark.vk{background:none;color:inherit}#cnv .rpn.hl mark.vk{background:linear-gradient(transparent 55%,#ffe08a 55%);border-radius:3px;font-weight:600}#cnv .rpt{font:800 38px/1.05 Georgia,serif;letter-spacing:-.02em;margin:0 0 6px;color:#10204a}#cnv .rpi{font:italic 16px/1.5 Georgia,serif;color:#3d4f80;margin:0 0 16px;padding-bottom:14px;border-bottom:2px dashed #c9d6ee}'
  + '#cnv .rpn p.rp{font:19px/1.75 Georgia,serif;color:#1b2a52;margin:0 0 16px;text-align:left;position:relative}#cnv .rpn p.rp .pl{position:absolute;left:-24px;top:3px;font:800 11px system-ui;color:#9fb0d8}'
  + '#cnv .qg{margin:0 0 18px}#cnv .qgh{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:linear-gradient(120deg,#d7f5ef,#d9e6ff 55%,#eadcff);border:2px solid #7f9de0;margin-bottom:12px}#cnv .qgh b{font-size:17px;display:block}#cnv .qgh small{display:block;font-size:14.5px;line-height:1.45;color:#2d3f73;margin-top:3px}#cnv .qgh .qi{font-size:26px;line-height:1}'
  + '#cnv .qd{display:flex;flex-wrap:wrap;gap:6px 14px;margin:0 0 10px;font-size:13.5px;color:#3d4f80}#cnv .qd b{color:#10204a}'
  + '#cnv .qr{display:flex;gap:12px;padding:12px 14px;border-radius:14px;background:#fff;border:2px solid #d3dcf0;margin-bottom:10px;transition:border-color .15s,background .15s}#cnv .qr.fld{background:#f1fbf8;border-color:#7fd6c3}#cnv .qr.gd{background:#e3f8f1;border-color:#2bb59b}#cnv .qr.bd{background:#fde8ed;border-color:#e0607f}#cnv .qr.lk{opacity:.55}'
  + '#cnv .qn{flex:0 0 34px;height:34px;border-radius:10px;background:#3e63d8;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}#cnv .qr.gd .qn{background:#0c9c84}#cnv .qr.bd .qn{background:#d6395f}#cnv .qb{flex:1;min-width:0}#cnv .qt{font-size:16.5px;line-height:1.45;color:#10204a;font-weight:600;margin:3px 0 9px}'
  + '#cnv .tf{display:flex;gap:8px;flex-wrap:wrap}#cnv .tf button{flex:1;min-width:96px;padding:10px 8px;border-radius:12px;border:2px solid #9fb2dc;background:#fff;color:#2d3f73;font-weight:800;font-size:14px;cursor:pointer;letter-spacing:.02em;transition:transform .1s}#cnv .tf button:hover{transform:translateY(-2px)}#cnv .tf button.sel{background:#3e63d8;border-color:#3e63d8;color:#fff;box-shadow:0 4px 0 #27409b}#cnv .tf button:disabled{cursor:default;transform:none}'
  + '#cnv .mq{display:grid;gap:8px;grid-template-columns:1fr 1fr}@media(max-width:640px){#cnv .mq{grid-template-columns:1fr}}#cnv .mq.one{grid-template-columns:1fr}#cnv .mo b{margin-right:6px;color:#3e63d8}#cnv .mo.sel b{color:#fff}#cnv .mo{padding:10px 12px;border-radius:12px;border:2px solid #9fb2dc;background:#fff;color:#2d3f73;font-weight:700;font-size:14px;cursor:pointer;text-align:left}#cnv .mo.sel{background:#3e63d8;border-color:#3e63d8;color:#fff}'
  + '#cnv input.rin{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:2px solid #8fa6d6;background:#fff;color:#10204a;font:700 17px system-ui;outline:none}#cnv input.rin:focus{border-color:#3e63d8;box-shadow:0 0 0 4px rgba(62,99,216,.2)}#cnv input.rin.rt{width:150px;padding:6px 8px;font-size:15px;display:inline-block;margin:2px 4px}'
  + '#cnv table.rtb{width:100%;border-collapse:separate;border-spacing:0;font-size:14.5px;line-height:1.5;color:#1b2a52;border:2px solid #b9c9e6;border-radius:14px;overflow:hidden;background:#fff}#cnv .rtb th{background:#dfe8fb;text-align:left;padding:9px 10px;font-weight:800;color:#10204a}#cnv .rtb td{padding:10px;border-top:1px solid #d3dcf0;vertical-align:top}#cnv .rtb td:first-child{font-weight:800;font-style:italic}#cnv .rtb td+td{border-left:1px solid #e1e8f7}'
  + '#cnv .tqn{display:inline-block;min-width:22px;text-align:center;padding:1px 6px;margin-right:2px;border-radius:7px;background:#3e63d8;color:#fff;font-weight:800;font-size:13px}#cnv .tqn.gd{background:#0c9c84}#cnv .tqn.bd{background:#d6395f}#cnv .tw{display:inline-block;white-space:nowrap}#cnv .rsum{margin:10px 0 14px;padding:16px 18px;border:2px solid #c9d4f5;border-radius:14px;background:#f7f9ff;line-height:2.15;font-size:17px;color:#1b2559}#cnv .rsum .rsumt{font-weight:800;margin-bottom:6px;font-size:18px}#cnv .rsum input.rin{width:150px;margin:0 3px}#cnv .rsum select.rsel{margin:0 3px;padding:4px 6px}'
  + '#cnv .rbar{position:sticky;bottom:0;display:flex;align-items:center;gap:14px;padding:12px 4px 2px;background:linear-gradient(transparent,#f6f9ff 30%)}#cnv .rbar .go{margin:0}#cnv .rbar small{font-weight:700;color:#3d4f80}#cnv .go:disabled{opacity:.45;cursor:not-allowed;animation:none;filter:grayscale(.4)}'
  + '#cnv .rsc{display:flex;gap:22px;align-items:center;flex-wrap:wrap;justify-content:center;margin:14px 0}#cnv .rsc .ring{width:190px;height:190px}#cnv .qchips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;max-width:620px;margin:8px auto 0}#cnv .qchips i{font-style:normal;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:17px;color:#fff;animation:rpop .5s cubic-bezier(.2,1.5,.4,1) both}#cnv .qchips i.g{background:#0c9c84}#cnv .qchips i.b{background:#d6395f}'
  + '#cnv .vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin:12px 0}#cnv .vc{padding:12px 14px;border-radius:14px;background:#fff;border:2px solid #c9d6ee;border-left:8px solid #3e63d8}#cnv .vc.c{border-left-color:#8a5cf0}#cnv .vc b{font-size:19px;display:block}#cnv .vc span{display:block;color:#3d4f80;font-size:15px;margin-top:2px}#cnv .vc em{display:block;font-style:normal;color:#b25400;font-weight:700;font-size:15px;margin-top:3px}#cnv .vc i{display:block;font-style:italic;color:#1d2f63;font-size:14.5px;margin-top:6px;padding-top:6px;border-top:1px dashed #c9d6ee}'
  + '#cnv .vh{font-weight:800;letter-spacing:.14em;font-size:13px;color:#b25400;margin:18px 0 0;text-transform:uppercase}'
  + '#cnv .acard{padding:14px 16px;border-radius:16px;background:#fff;border:2px solid #c9d6ee;margin-bottom:12px;display:flex;gap:14px}#cnv .acard.gd{border-color:#2bb59b;background:#eefaf6}#cnv .acard.bd{border-color:#e0607f;background:#fff1f4}#cnv .acard .qn{flex:0 0 40px;height:40px}#cnv .acard.gd .qn{background:#0c9c84}#cnv .acard.bd .qn{background:#d6395f}#cnv .acard p{margin:0 0 4px;color:#1b2a52;font-size:15.5px;line-height:1.5}#cnv .acard .ky{display:inline-block;padding:3px 12px;border-radius:99px;background:#0c9c84;color:#fff;font-weight:800;margin:2px 6px 4px 0}#cnv .acard .yr{display:inline-block;padding:3px 12px;border-radius:99px;background:#fde3e9;color:#b2334f;font-weight:800;margin:2px 6px 4px 0;text-decoration:line-through}'
  + '@media(max-width:980px){#cnv .rsp{grid-template-columns:1fr}#cnv .rpn{height:auto;max-height:60vh}}';


  /* reading: tools layer (divider, menu, notes, question strip) */
  CSS += '#cnv .rsp.hasres:not(.rfull){grid-template-columns:minmax(0,var(--lw,1fr)) 10px minmax(0,1fr);gap:0}#cnv .rres{cursor:col-resize;border-radius:6px;background:linear-gradient(90deg,transparent,#c9d6ee,transparent);height:calc(100vh - 150px);min-height:420px;touch-action:none}#cnv .rres:hover{background:linear-gradient(90deg,transparent,#8fa6d6,transparent)}#cnv .rsp.rfull .rres{display:none}'
  + '#cnv .rpn{zoom:var(--rz,1)}#cnv .rtl{display:inline-flex;gap:8px}#cnv .rtl button{padding:7px 14px;border-radius:10px;border:2px solid #9fb2dc;background:#fff;color:#2d3f73;font-weight:800;font-size:14px;cursor:pointer}#cnv .rtl button.on{background:#10204a;border-color:#10204a;color:#fff}'
  + '#cnv .rmenu{position:fixed;top:178px;right:22px;z-index:40;width:250px;background:#fff;border:2px solid #9fb2dc;border-radius:14px;box-shadow:0 14px 40px rgba(20,35,80,.28);padding:14px 16px}#cnv .rmenu b{display:block;margin-bottom:8px;color:#10204a}#cnv .rmenu .row{display:flex;gap:8px}#cnv .rmenu .row button{flex:1;padding:8px;border-radius:10px;border:2px solid #9fb2dc;background:#fff;font-weight:800;cursor:pointer;color:#2d3f73}'
  + '#cnv .rnote{position:fixed;bottom:84px;right:22px;z-index:40;width:310px;background:#fffbe6;border:2px solid #e3c766;border-radius:14px;box-shadow:0 14px 40px rgba(20,35,80,.28);padding:10px 12px}#cnv .rnote b{display:block;margin-bottom:6px;color:#6b5400;font-size:14px}#cnv .rnote textarea{width:100%;box-sizing:border-box;height:200px;border:1px solid #e3c766;border-radius:8px;padding:8px;font:15px/1.45 system-ui;background:#fff;color:#10204a;resize:vertical}'
  + '#cnv .rnav{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:5px;align-items:center;margin:0 0 8px;padding-bottom:3px}#cnv .rnav button{flex:0 0 30px}#cnv .rbar:has(.rnav){flex-wrap:wrap}#cnv .rbar .rnav{flex:1 1 100%}#cnv .rnav button{width:30px;height:30px;border:2px solid #9fb2dc;background:#fff;border-radius:8px;cursor:pointer;font-weight:800;font-size:12px;color:#2d3f73;padding:0}#cnv .rnav button.d{background:#10204a;border-color:#10204a;color:#fff}#cnv .rnav small{margin-right:6px}'
  + '@media(max-width:980px){#cnv .rres{display:none}#cnv .rsp.hasres:not(.rfull){grid-template-columns:1fr;gap:16px}}';

  CSS += '#cnv .hmg2{display:inline-flex;align-items:center;gap:12px;border:0;border-radius:16px;padding:13px 26px;font-family:inherit;font-weight:800;font-size:17px;letter-spacing:.06em;color:#3a1200;cursor:pointer;background:linear-gradient(110deg,#ffd166,#ff9a3c 55%,#ff5e62);box-shadow:0 10px 30px rgba(255,140,60,.45)}#cnv .hmg2 b{font-size:20px;transition:transform .2s}#cnv .hmg2:hover b{transform:translateX(6px)}#cnv .hmg2:hover{filter:brightness(1.06)}'
  + '#cnv .mlpg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin:14px 0}#cnv .mlpc{background:#fff;border:2px solid #d3dcf0;border-radius:18px;padding:14px 16px;box-shadow:0 8px 24px rgba(40,60,120,.1)}#cnv .mlpc h3{margin:0 0 10px;color:#10204a;font-size:22px}'
  + '#cnv .mlpr{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:0 0 8px;padding:11px 12px;border-radius:12px;border:2px solid #b9c9e6;background:#f5f8ff;color:#10204a;font:700 16px system-ui;cursor:pointer;text-align:left}#cnv .mlpr i{font-style:normal;flex:1}#cnv .mlpr.off{opacity:.55;cursor:not-allowed;background:#eef1f7}#cnv .mlpr b{font-size:14px}#cnv .mlpd{color:#12805c}#cnv .mlpo{color:#d9531e}#cnv .mlpl{color:#6c7893;font-weight:600}'
  + '#cnv .wml{background:#fff;border:1.5px solid #c9d6ee;border-radius:12px;padding:6px 14px;margin:8px 0;font:15.5px/1.5 Georgia,serif;color:#1b2a52}#cnv .wtk{background:#f3f7fd;border:1.5px dashed #9db4d6;border-radius:12px;padding:8px 14px;margin:10px 0}#cnv .wtk b{color:#2b4f86;letter-spacing:.06em;text-transform:uppercase;font-size:13px}#cnv .wtk p,#cnv .wpc{margin:4px 0;font:16px/1.5 system-ui;color:#10204a}'
  + '#cnv .mlwc{background:none!important;border:0!important;padding:2px 0!important;box-shadow:none!important;font-weight:700;font-size:13.5px;color:#8a5a00;margin:4px 0 0}#cnv .mlwc.ok{color:#12805c}'
  + '#cnv .mlfb{max-width:880px;margin:0 auto}#cnv .mlcen{text-align:center;color:#10204a;font-size:17px;margin:6px 0 14px}#cnv .mlcrs{background:#fff;border:2px solid #d3dcf0;border-radius:16px;padding:12px 14px;margin:0 0 14px}#cnv .mlcr{display:flex;align-items:center;gap:10px;margin:7px 0;font-weight:700;color:#10204a}#cnv .mlcr span{flex:0 0 190px}#cnv .mlcr i{flex:1;height:12px;border-radius:8px;background:#e4eaf6;overflow:hidden}#cnv .mlcr u{display:block;height:100%;background:linear-gradient(90deg,#5b8def,#12b886);text-decoration:none}#cnv .mlcr b{flex:0 0 70px;text-align:right}'
  + '#cnv .mlcc{background:#fff;border:2px solid #d3dcf0;border-radius:16px;padding:10px 16px;margin:0 0 12px}#cnv .mlcc h4{margin:2px 0 6px;color:#2b4f86;font-size:15px;letter-spacing:.05em;text-transform:uppercase}#cnv .mlcc ul{margin:0;padding-left:20px}#cnv .mlcc li{margin:5px 0;line-height:1.5;color:#10204a}#cnv .mlcc.good{border-color:#9fd8b8;background:#f2fbf6}#cnv .mlcc.nx{border-color:#f2c36b;background:#fff9e8}#cnv .mlcc p{margin:4px 0;color:#10204a;line-height:1.5}'
  + '#cnv .mlfx{border-top:1px solid #e4eaf6;padding:8px 0}#cnv .mlfx small{color:#6c7893;font-weight:800}#cnv .mlfx p{margin:3px 0 0;color:#46566e;font-size:14.5px}';
  /* green highlighter: select text inside any .hlz area to highlight it, click a highlight to remove it */
  CSS += '#cnv .hlr{background:#e5484d;color:#fff;border-radius:3px;box-shadow:0 0 0 1px #c23338;cursor:pointer;padding:0 1px}#cnv .hlr:hover{background:#f06a6e}#cnv #rdq ::selection{background:#f4a3a6}#cnv .hlg{background:#3fcf60;color:#04210d;border-radius:3px;box-shadow:0 0 0 1px #2fb350;cursor:pointer;padding:0 1px}#cnv .hlg:hover{background:#68dd83}#cnv .hlz ::selection,#cnv .hlz::selection{background:#9be9ae}#cnv .hltip{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:99px;background:#e5f9ea;border:2px solid #3fcf60;color:#0b5a22;font-weight:700;font-size:13px}#cnv .hltip i{font-style:normal;background:#3fcf60;color:#04210d;border-radius:5px;padding:0 6px;font-weight:800}';

  CSS += '#cnv .rtabs{display:flex;gap:8px;margin:0 0 10px;flex-wrap:wrap}#cnv .rtab{padding:9px 18px;border-radius:12px;border:2px solid #9fb2dc;background:#fff;color:#2d3f73;font-weight:800;font-size:15px;cursor:pointer}#cnv .rtab.sel{background:#3e63d8;border-color:#3e63d8;color:#fff;box-shadow:0 4px 0 #27409b}#cnv .rtab small{opacity:.8}'
  + '#cnv select.rsel{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:2px solid #8fa6d6;background:#fff;color:#10204a;font:700 16px system-ui;outline:none}#cnv select.rsel:focus{border-color:#3e63d8;box-shadow:0 0 0 4px rgba(62,99,216,.2)}'
  + '#cnv .annc{display:flex;gap:12px;padding:10px 12px;border-radius:14px;background:#fff;border:2px solid #d3dcf0;margin-bottom:9px}#cnv .annc>b{flex:0 0 34px;height:34px;border-radius:10px;background:#8a5cf0;color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px}#cnv .annc strong{display:block;font-size:15.5px;color:#10204a}#cnv .annc p{margin:2px 0 0;font:16px/1.5 Georgia,serif;color:#1b2a52}'
  + '#cnv .hdl{display:grid;gap:6px}#cnv .hdl div{display:flex;gap:10px;align-items:center;padding:7px 10px;border-radius:10px;background:#fff;border:2px solid #d3dcf0}#cnv .hdl b{flex:0 0 28px;height:28px;border-radius:8px;background:#8a5cf0;color:#fff;display:flex;align-items:center;justify-content:center}#cnv .hdl span{font-weight:600;color:#10204a;font-size:15px}'
  + '#cnv .pn{display:inline-block;min-width:30px;text-align:center;padding:1px 8px;margin-right:6px;border-radius:8px;background:#8a5cf0;color:#fff;font:800 14px system-ui}#cnv .used{opacity:.45}#cnv .used strong,#cnv .used span,#cnv .used p{text-decoration:line-through;text-decoration-thickness:2px}#cnv .used>b{opacity:.6}#cnv .gapw{display:inline-block;white-space:nowrap}#cnv .gdn{color:#0b7a66}';

  CSS += '#cnv .rsp.rfull{grid-template-columns:minmax(0,1100px);justify-content:center}#cnv .rsp.rfull #rdq{display:none}#cnv .rsp.rfull .rpn{height:calc(100vh - 275px)}#cnv .rsp.rfull .rpn p.rp,#cnv .rsp.rfull .rpn>p:not(.rpi){font:20px/2.1 Georgia,serif;color:#1b2a52;margin:0 0 16px}#cnv .rbfix{position:sticky;bottom:0;max-width:1100px;margin:10px auto 0;padding:10px 14px;border-radius:14px;background:rgba(246,249,255,.96);border:2px solid #c9d6ee}'
  + '#cnv .rsp:not(.rfull)+.rbfix{max-width:none}';

  CSS += '#cnv .nd.done{background:radial-gradient(ellipse at 35% 25%,#fff0a8,#ffc21a 60%,#f09a00);--d:#b36b00;box-shadow:0 14px 0 var(--d),0 22px 40px rgba(255,170,0,.55),inset 0 4px 10px rgba(255,255,255,.7)}#cnv .nd .gtk{width:118px;height:118px;filter:drop-shadow(0 6px 8px rgba(120,70,0,.45));animation:gtp 2.6s ease-in-out infinite}@keyframes gtp{50%{transform:scale(1.06) rotate(-3deg)}}'
  + '#cnv .nd .gsp{transform-origin:100px 29px;animation:gsp 1.8s ease-in-out infinite}@keyframes gsp{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1.1)}}#cnv .nd .ndn{position:absolute;right:6px;bottom:2px;min-width:30px;height:30px;border-radius:50%;background:#fff;color:#a05d00;font:800 16px/30px system-ui;text-align:center;box-shadow:0 3px 0 rgba(0,0,0,.25)}';

  /* writing */
  CSS += '#cnv .wrh{font-weight:800;letter-spacing:.1em;font-size:13px;color:#b25400;text-transform:uppercase;margin:0 0 8px}#cnv textarea.wrta{width:100%;box-sizing:border-box;height:calc(100% - 150px);min-height:260px;resize:none;padding:14px 16px;border-radius:14px;border:2px solid #8fa6d6;background:#fff;color:#10204a;font:19px/1.75 Georgia,serif;outline:none}#cnv textarea.wrta:focus{border-color:#3e63d8;box-shadow:0 0 0 4px rgba(62,99,216,.2)}'
  + '#cnv .wrm{display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-top:8px;font-weight:700;color:#3d4f80}#cnv .wrm b{color:#10204a;font-size:17px}'
  + '#cnv .wrsd{font-weight:800;letter-spacing:.1em;font-size:12.5px;color:#46566e;text-transform:uppercase;margin:10px 0 4px}#cnv .widea{display:block;width:100%;text-align:left;background:#fff;border:2px solid #c9d6ee;border-radius:12px;padding:9px 12px;margin:0 0 6px;font:600 15.5px/1.4 system-ui;color:#10204a;cursor:pointer}#cnv .widea b{display:block;font:800 11.5px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#46566e;margin-bottom:2px}#cnv .widea.own{border-style:dashed}#cnv .widea.s1.on{border-color:#0c9c84;background:#e3f8f1;box-shadow:0 0 0 3px rgba(12,156,132,.18)}#cnv .widea.s2.on{border-color:#d9480f;background:#fff1e6;box-shadow:0 0 0 3px rgba(217,72,15,.16)}#cnv .wown{margin:0 0 8px}'
  + '#cnv .wpb{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px;background:#f3f7fd;border:1.5px dashed #9db4d6;border-radius:12px;padding:10px 14px;font:15px/1.5 system-ui}#cnv .wpb h4{margin:0 0 2px;font:800 12px system-ui;letter-spacing:.09em;text-transform:uppercase;color:#2b4f86}#cnv .wpb ul{margin:0;padding-left:16px}#cnv .wch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#cnv .wch span{font:600 14px system-ui;padding:4px 12px;border-radius:99px;background:#f1ece0;color:#7b7260;transition:all .15s}#cnv .wch span.on{background:#3fcf60;color:#04210d;transform:scale(1.06)}'
  + '#cnv .wsc{text-align:center;max-width:900px;margin:0 auto 14px;padding:14px 18px;border-radius:20px;background:linear-gradient(120deg,#d7f5ef,#d9e6ff 55%,#eadcff);border:2px solid #7f9de0}#cnv .wbg{font:800 66px/1.05 system-ui;color:#10204a}#cnv .wbg small{font-size:26px;color:#3d4f80}#cnv .wcr{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}#cnv .wcr span{background:#fff;border-radius:10px;padding:6px 12px;font-weight:700;color:#3d4f80}#cnv .wcr span b{color:#10204a}'
  + '#cnv .wah{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-top:8px}#cnv .wat{display:inline-flex;flex-direction:column;align-items:center;padding:6px 14px;border-radius:12px;background:#fff;border:2px solid #2bb59b}#cnv .wat.dw{border-color:#e0607f}#cnv .wat i{font:700 12px system-ui;font-style:normal;color:#3d4f80}#cnv .wat b{font-size:24px}#cnv .wat em{font:800 13px system-ui;font-style:normal;color:#0c9c84}#cnv .wat.dw em{color:#d6395f}#cnv .war{font-weight:800;color:#3d4f80}'
  + '#cnv .wgg{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:6px 0 14px}#cnv .rpn .wgg{grid-template-columns:1fr}#cnv .wgv,#cnv .wsec{background:#fff;border:2px solid #c9d6ee;border-radius:14px;padding:12px 16px;margin-bottom:12px}#cnv .wgv h3,#cnv .wsec h3{margin:0 0 4px;font:800 19px system-ui}#cnv .wgv ul,#cnv .wsec ul{margin:0;padding-left:20px;font:15px/1.5 system-ui}#cnv .wgv li{margin-bottom:5px}#cnv .wgh{font:800 12.5px system-ui;letter-spacing:.06em;margin:8px 0 3px;color:#3d4f80}#cnv .wbd{color:#d62828;text-decoration:line-through}#cnv .wfx{color:#0a8f3c;font-weight:800}#cnv .wgv small{color:#5f6f86;display:block}#cnv .wgv p{margin:0;font:15px/1.5 system-ui}'
  + '#cnv .wlg{font:13px/1.4 system-ui;color:#46566e;margin:2px 0 6px}#cnv .wlg u{text-decoration:underline solid #d62828;text-decoration-thickness:2px}#cnv .wlg span{color:#0a8f3c;font-weight:700}'
  + '#cnv .wess{white-space:pre-wrap;background:#fffdf8;border:1px solid #c9d6ee;border-radius:12px;padding:10px 14px;font:17px/1.85 Georgia,serif}#cnv .wess u.err{text-decoration:underline solid #d62828;text-decoration-thickness:2px;text-underline-offset:3px;color:#b00020}#cnv .wess u.err.nd,#cnv .wess u.chk.nd,#cnv .wess u.sty.nd{all:unset;cursor:text;text-decoration:underline solid #d62828;text-decoration-thickness:2px;text-underline-offset:3px;color:#b00020}#cnv .wess u.chk.nd{text-decoration-style:dotted;text-decoration-color:#d98a00;color:inherit}#cnv .wess u.sty.nd{text-decoration-style:dotted;text-decoration-color:#2b6cb0;color:inherit}#cnv .wess u.chk{text-decoration:underline dotted #d98a00;text-decoration-thickness:2px;text-underline-offset:3px}#cnv .wess u.sty{text-decoration:underline dotted #2b6cb0;text-decoration-thickness:2px;text-underline-offset:3px}#cnv .wess .okfx{color:#0a8f3c;font:700 15.5px system-ui;white-space:normal}#cnv .wess .okfx.q{color:#a06a00}#cnv .wess .okfx.s{color:#2b6cb0}#cnv .wess mark.okw{background:#d6f3e3;border-radius:5px;padding:0 3px}'
  + '@media(max-width:980px){#cnv .wgg{grid-template-columns:1fr}}';
  CSS += '#cnv .drw{max-width:820px;margin:10px auto 100px}#cnv .drb{height:10px;border-radius:99px;background:rgba(120,140,200,.3);margin-bottom:14px;overflow:hidden}#cnv .drp{height:100%;background:linear-gradient(90deg,#2bd5b3,#ffc21a);transition:width .4s}#cnv .drc{background:#fffdf8;border:2px solid #c9d6ee;border-radius:18px;padding:18px 22px;color:#10204a}#cnv .dri{font:800 12.5px system-ui;letter-spacing:.09em;text-transform:uppercase;color:#46566e;margin:6px 0}#cnv .drs{font:21px/1.6 Georgia,serif;background:#fff1f1;border-left:5px solid #d62828;border-radius:8px;padding:10px 14px;margin-bottom:12px}#cnv textarea.drta{height:110px;min-height:90px}#cnv .drx{background:#fff6dd;border:1.5px solid #f0c24a;border-radius:12px;padding:10px 14px;margin:10px 0;font:15.5px/1.5 system-ui}#cnv .drg{font:21px/1.6 Georgia,serif;color:#0a6d33;margin:8px 0}#cnv .drg.bad{color:#b00020}#cnv #drk{margin-top:12px}';
  CSS += '#cnv .stp.l4{max-width:760px;margin:6px auto 10px}#cnv .l4ph{font-weight:800;letter-spacing:.14em;font-size:12px;color:#ffd23f;text-transform:uppercase;margin-top:6px}'
  + '#cnv .l4bar{display:flex;align-items:center;justify-content:space-between;gap:14px;margin-top:14px;flex-wrap:wrap}#cnv .wrm.ok,#cnv .wrm.gd,#cnv .wrm.bd{background:none;border:0;padding:0;border-radius:0}#cnv .wrm.ok b,#cnv .wrm.gd b,#cnv .wrm.bd b{color:inherit}#cnv .wrm.ok{color:#0a7a5f}#cnv .wrm.gd{color:#0a7a5f;font-size:18px}#cnv .wrm.bd{color:#c62846;font-size:16px}'
  + '#cnv textarea.l4na{min-height:300px;font-size:19px;line-height:1.55;margin-top:12px;background:#fffdf7;color:#10204a;border:2px solid #9db4ff;border-radius:16px;padding:16px 18px}'
  + '#cnv .l4two{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:18px;align-items:start;margin-top:12px}#cnv .l4two.rv{grid-template-columns:minmax(0,6fr) minmax(0,6fr)}'
  + '#cnv .l4notes,#cnv .l4tp{background:#fffdf7;color:#10204a;border:2px solid #c9d6ee;border-radius:18px;padding:16px 20px;max-height:calc(100vh - 260px);overflow:auto}#cnv .l4notes h3,#cnv .l4tp h3{margin:0 0 8px;font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:#3e63d8}#cnv .l4tp h3 small{display:block;text-transform:none;letter-spacing:0;font-size:13px;color:#6a7aa6;font-weight:600;margin-top:2px}'
  + '#cnv .l4nt,#cnv .l4tx{font:17px/1.6 Georgia,serif;color:#1b2a52}#cnv .l4tx{font-size:16px}#cnv .l4ev{background:#ffd23f;color:#3a2a00;border-radius:4px;padding:1px 2px;box-shadow:0 0 0 2px #ffd23f}#cnv .l4au{display:flex;align-items:center;gap:12px;margin-top:12px;position:sticky;bottom:0;background:linear-gradient(transparent,#fffdf7 30%);padding-top:8px}'
  + '#cnv .l4ans{background:#fffdf7;color:#10204a;border:2px solid #c9d6ee;border-radius:18px;padding:16px 18px;margin-top:12px}#cnv .l4ans.lk{opacity:.78}#cnv .l4two .l4ans{margin-top:0}#cnv .l4qh{font-weight:700;font-size:16px;color:#2d3f73;margin-bottom:10px;padding:10px 12px;border-radius:12px;background:linear-gradient(120deg,#d7f5ef,#d9e6ff 55%,#eadcff)}'
  + '#cnv .pp-paper{max-width:900px;margin:0 auto}#cnv .pp-sec{background:#1d2b6b;color:#fff;font-weight:800;font-size:15px;border-radius:12px;padding:12px 16px;margin:22px 0 12px}#cnv .pp-sec:first-child{margin-top:0}#cnv .pp-ins{margin:10px 2px 8px;color:#1d2b6b;font-size:15px;line-height:1.5}#cnv .pp-head{margin:16px 2px 6px;font-size:14px;letter-spacing:.06em;color:#1d2b6b}'
  + '#cnv .l4r.pq{border:2px solid #c9d6ee;background:#fff;border-radius:14px;padding:11px 14px;margin:8px 0;align-items:flex-start;transition:border-color .15s,background .15s}#cnv .l4r.pq.done{border-color:#2bb59b;background:#f3fbf8}#cnv .pp-row{align-items:center!important}#cnv .pp-row.pp-st{border:2px solid #dfe6f4;background:#fff;border-radius:14px;padding:11px 14px;margin:8px 0;color:#10204a;font-size:16px}#cnv .pp-lab{flex:1;font-size:16px;color:#10204a;font-weight:600}#cnv .pp-row .qn{order:2}#cnv .pp-row input.pp{order:3;flex:0 0 42%}'
  + '#cnv .pp-body{flex:1;min-width:0}#cnv .pp-qt{font-size:16px;line-height:2.1;color:#10204a;font-weight:600}#cnv input.pp{font:600 16px/1.2 system-ui,sans-serif;color:#10204a;background:#f4f7ff;border:0;border-bottom:2px solid #3e63d8;border-radius:6px 6px 0 0;padding:6px 8px;min-width:150px;max-width:100%;outline:0}#cnv input.pp:focus{background:#e8f0ff;border-bottom-color:#1d2b6b}#cnv .pp-qt input.pp{margin:0 4px;width:190px}'
  + '#cnv .pp-opts{display:grid;gap:7px;margin-top:8px}#cnv .pc{display:flex;gap:10px;align-items:flex-start;text-align:left;background:#f4f7ff;border:2px solid #d3dcf0;border-radius:12px;padding:9px 12px;font:600 15px/1.4 system-ui,sans-serif;color:#10204a;cursor:pointer}#cnv .pc i{flex:0 0 26px;height:26px;border-radius:8px;background:#fff;border:2px solid #9fb3e6;color:#3e63d8;font-style:normal;font-weight:800;display:flex;align-items:center;justify-content:center}#cnv .pc.on{background:#dfe9ff;border-color:#3e63d8}#cnv .pc.on i{background:#3e63d8;color:#fff;border-color:#3e63d8}#cnv .l4ans.lk .pc,#cnv .l4ans.lk input.pp{pointer-events:none}'
  + '@media(max-width:640px){#cnv .pp-row{flex-wrap:wrap}#cnv .pp-row input.pp{flex:1 0 100%;order:4}#cnv .pp-qt input.pp{width:150px;min-width:110px}}'
  + '#cnv .l4r{display:flex;align-items:center;gap:12px;padding:10px 6px;border-bottom:1px solid #e3eaf8}#cnv .l4r:last-child{border:0}#cnv .l4r .qn{flex:0 0 34px;height:34px;border-radius:10px;background:#3e63d8;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}#cnv .l4r .qt{flex:1;font-size:17px;line-height:1.4;font-weight:600;color:#10204a}#cnv .l4r .qt strong{color:#b25400;margin-left:6px}'
  + '#cnv .l4t{display:flex;gap:8px;align-items:center}#cnv .l4tf{border:2px solid #b9c9e6;background:#fff;color:#2d3f73;border-radius:12px;padding:9px 18px;font:800 15px Lexend,system-ui;cursor:pointer;min-width:84px}#cnv .l4tf.on{background:#3e63d8;border-color:#3e63d8;color:#fff;box-shadow:0 4px 0 #27409a}#cnv .l4tf:disabled{cursor:default}'
  + '#cnv .l4ok{border:2px solid #b9c9e6;background:#fff;color:#2d3f73;border-radius:12px;padding:9px 14px;font:800 14px Lexend,system-ui;cursor:pointer;white-space:nowrap}#cnv .l4ok.on{background:#0c9c84;border-color:#0c9c84;color:#fff;box-shadow:0 4px 0 #086b5a}#cnv .l4in{width:230px;max-width:46vw;padding:9px 12px;font-size:16px;border:2px solid #b9c9e6;border-radius:12px;color:#10204a;background:#fff}'
  + '#cnv .l4map{margin:8px 0 12px;border-radius:12px;overflow:hidden;border:1px solid #c9d2ea}#cnv .l4map img{display:block;width:100%;height:auto}'
  + '#cnv .l4ex{display:flex;gap:10px;align-items:center;padding:8px 12px;margin-bottom:6px;border-radius:12px;background:#eef2ff;color:#3d4f80;font-size:15px}#cnv .l4ex b{background:#8a5cf0;color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;letter-spacing:.08em;text-transform:uppercase}#cnv .l4ex span{flex:1}#cnv .l4ex em{font-style:normal;font-weight:800;color:#0c7a66}#cnv .l4ex .l4tf{min-width:0;padding:5px 14px}'
  + '#cnv .l4g{margin:6px 0 16px}#cnv .l4gh{font-weight:800;font-size:17px;color:#10204a;margin-bottom:8px}#cnv .l4gh small{display:block;font-weight:600;font-size:13px;color:#6a7aa6}#cnv .l4gr{display:grid;grid-template-columns:minmax(0,1fr) 150px 150px;align-items:center;gap:8px;padding:8px 10px;border-radius:10px}#cnv .l4gr:nth-child(even){background:#f3f6ff}#cnv .l4gr.hd{background:linear-gradient(120deg,#3e63d8,#6b4df0);color:#fff;border-radius:12px 12px 0 0}#cnv .l4gr.hd b{text-align:center;font-size:16px}#cnv .l4gr.hd i{font-style:normal;font-size:11px;opacity:.8}#cnv .l4gr span{font-size:17px;font-weight:600;color:#10204a}#cnv .l4gr.one{grid-template-columns:minmax(0,1fr) 150px}'
  + '#cnv .l4tk{justify-self:center;width:38px;height:38px;border-radius:10px;border:2.5px solid #9db4ff;background:#fff;cursor:pointer;position:relative}#cnv .l4tk.on{background:#0c9c84;border-color:#0c9c84;box-shadow:0 4px 0 #086b5a}#cnv .l4tk.on:after{content:"✔";color:#fff;font-size:22px;font-weight:800;position:absolute;inset:0;display:flex;align-items:center;justify-content:center}'
  + '#cnv .l4sc{margin-top:14px;padding:14px 18px;border-radius:16px;background:rgba(255,255,255,.08);border:2px solid var(--c);display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline}#cnv .l4sc b{font-size:34px;color:var(--c)}#cnv .l4sc span{font-size:17px;font-weight:700}#cnv .l4sc small{flex-basis:100%;opacity:.8}'
  + '#cnv .l4rv{border-radius:14px;padding:10px 12px;margin-bottom:10px;background:#fff;border:2px solid #d3dcf0;color:#10204a}#cnv .l4rv.g{border-color:#2bb59b;background:#effaf6}#cnv .l4rv.b{border-color:#e0607f;background:#fff4f6}#cnv .l4rh{display:flex;gap:10px;align-items:center}#cnv .l4rh .qn{flex:0 0 30px;height:30px;border-radius:9px;background:#3e63d8;color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center}#cnv .l4rv.g .qn{background:#0c9c84}#cnv .l4rv.b .qn{background:#d6395f}#cnv .l4rh span{flex:1;font-weight:700;font-size:15.5px}#cnv .l4rh i{font-style:normal;font-weight:800;font-size:20px}'
  + '#cnv .l4ro{margin:6px 0 0 40px;display:flex;gap:8px;flex-wrap:wrap;align-items:baseline;font-size:16px}#cnv .l4ro small{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#6a7aa6}#cnv .l4ro s{color:#d6395f}#cnv .l4ro strong{color:#0c7a66}#cnv .l4evb{margin:6px 0 0 40px;padding:8px 10px;border-radius:10px;background:#fff7d6;border:1.5px solid #f2d66b;font-size:14.5px;line-height:1.45;color:#5a4300}'
  + '#cnv .l4how .rc,#cnv .l4sm .rc{animation:none}#cnv .l4how .rc small,#cnv .l4sm .rc small{color:#3d5a78!important;font-size:14.5px!important}#cnv .l4how .rc b,#cnv .l4sm .rc b{color:#10204a!important;font-size:19px}#cnv .l4gr.hd b{color:#fff}#cnv .l4sm .rc.g i{color:#0c9c84}#cnv .l4sm .rc.b i{color:#d6395f}#cnv .l4how .rc .rn,#cnv .l4sm .rc .rn{background:#3e63d8;color:#fff}@media(max-width:1100px){#cnv .l4two,#cnv .l4two.rv{grid-template-columns:1fr}}';
  function css(){ if (el("cnvcss")) return; var s = document.createElement("style"); s.id = "cnvcss"; s.textContent = CSS; document.head.appendChild(s); }
  function root(){ var r = el("cnv"); if (!r){ r = document.createElement("div"); r.id = "cnv"; document.body.appendChild(r); } return r; }
  function page(h){ if (S.mx){ try { S.mx.destroy(); } catch (e) {} S.mx = null; } try { var mr = document.getElementById("mxroot"); if (mr) mr.parentNode.removeChild(mr); } catch (e) {} S.pgn = (S.pgn || 0) + 1; try{ document.body.classList.toggle("nvfocus", h.indexOf('id="cnbody"') < 0 && h.indexOf('class="hm"') < 0); }catch(e){} stopAudio(); if (S.bt){ clearInterval(S.bt); S.bt = null; } root().innerHTML = '<div class="bg"></div><div class="w">' + floorBanner() + h + '</div>'; root().scrollTop = 0; try { hideExit(); } catch (e) {} try { restoreDraft(); } catch (e) {} }
  function hideExit(){ var b = el("cb"); if (!b || !S.cur || ["lis", "read", "write"].indexOf(S.cur) < 0 || O.nofloor || root().querySelector(".card.warn")) return; b.style.display = "none"; }
  function top(back){ return '<div class="tb"><button class="pill" id="cb">' + (back || "← Back") + '</button><div class="sp"></div><b>NNT · Classroom</b></div>'; }
  function stopAudio(){ S.stopN = (S.stopN || 0) + 1; if (A){ try{ A.pause(); }catch(e){} A = null; } }
  function close(){ try{ document.body.classList.remove("nvfocus"); }catch(e){} stopAudio(); var r = el("cnv"); if (r) r.remove(); if (O && O.onExit) O.onExit(); }

  /* the exotic class key: a hexagonal crystal key (different shape from the yellow home key) */
  function keySvg(){ return '<svg viewBox="0 0 220 300" width="100%" aria-hidden="true"><defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5df2d6"/><stop offset=".5" stop-color="#7aa2ff"/><stop offset="1" stop-color="#c58bff"/></linearGradient><linearGradient id="kg2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c58bff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>'
    + '<polygon points="110,6 200,52 200,148 110,194 20,148 20,52" fill="url(#kg)" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>'
    + '<polygon points="110,30 178,64 178,136 110,170 42,136 42,64" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5"/>'
    + '<polygon points="110,66 140,82 140,118 110,134 80,118 80,82" fill="#070b1d" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/>'
    + '<path d="M110 70 L136 84 L110 98 L84 84Z" fill="#fff" fill-opacity=".35"/>'
    + '<rect x="100" y="194" width="20" height="92" rx="4" fill="url(#kg2)"/>'
    + '<polygon points="120,222 156,232 120,246" fill="url(#kg2)"/><polygon points="120,256 146,264 120,274" fill="url(#kg2)"/><polygon points="100,238 76,246 100,256" fill="url(#kg2)"/></svg>'; }

  /* ---------- home, path, hub ---------- */
  var PKID = 0;
  function portalKey(){
    var g = "pk" + (++PKID);
    return '<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Key"><defs>'
      + '<linearGradient id="' + g + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#ffd23f"/><stop offset=".75" stop-color="#e29a00"/><stop offset="1" stop-color="#9a6100"/></linearGradient>'
      + '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset=".5" stop-color="#f2b01e"/><stop offset="1" stop-color="#b87300"/></linearGradient></defs>'
      + '<path fill="url(#' + g + 'a)" stroke="#8a5600" stroke-width="1.6" fill-rule="evenodd" d="M48 8a40 40 0 1 0 .01 0zM48 34a14 14 0 1 1-.01 0z"/>'
      + '<circle cx="48" cy="48" r="29" fill="none" stroke="#fff4b8" stroke-opacity=".75" stroke-width="2"/>'
      + '<rect x="84" y="41" width="140" height="15" rx="7.5" fill="url(#' + g + 'b)" stroke="#8a5600" stroke-width="1.6"/>'
      + '<rect x="92" y="35" width="11" height="27" rx="3" fill="url(#' + g + 'a)" stroke="#8a5600" stroke-width="1.4"/>'
      + '<path fill="url(#' + g + 'b)" stroke="#8a5600" stroke-width="1.5" stroke-linejoin="round" d="M178 56h14v24h-14zM200 56h12v17h-12zM218 56h8v11h-8z"/>'
      + '<path d="M86 45h134" stroke="#fffbe0" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round"/><path d="M26 30a30 30 0 0 1 30-14" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/></svg>';
  }

  function cloud(w, h, l, t, o){ return '<i class="cl" style="width:' + w + 'px;height:' + h + 'px;left:' + l + ';top:' + t + 'px;opacity:' + o + '"></i>'; }
  var LINES = ["Every stage you finish makes you sharper.", "Your ears, your eyes, your pen: let's train them all.", "Small drills today, big scores tomorrow.", "Champions are built one stage at a time.", "Focus up. This is where it gets good."];
  function home(){
    var nm = (O.name ? String(O.name).split(" ")[0] : "") || "Champion", ln = LINES[Math.floor(Date.now() / 6e4) % LINES.length];
    var sp = ""; for (var i = 0; i < 18; i++) sp += '<i class="sk" style="left:' + ((i * 53 + 7) % 100) + '%;top:' + ((i * 37 + 11) % 100) + '%;animation-delay:' + ((i * 0.37) % 4).toFixed(2) + 's;width:' + (3 + i % 4) + 'px;height:' + (3 + i % 4) + 'px"></i>';
    page('<div class="hm">' + sp + '<button class="pill hmb" id="cb">⇄ Switch</button><button class="pill hmo" id="clo">Log out</button>'
      + '<div class="hmL"><span class="hmt">NNT SCHOOL · CLASSROOM</span><h1 class="hmh">Ready to <em>level up</em>, ' + esc(nm) + '?</h1><p class="hmp">' + esc(ln) + '</p>'
      + '<div class="hmc"><span>🎧<b>Listening</b></span><span>📖<b>Reading</b></span><span>✍️<b>Writing</b></span></div>'
      + '<button class="hmg" id="cstart"><span>START DRILLING</span><b>→</b></button><div style="margin-top:16px"><button class="hmg2" id="cmlp"><span>🎓 MULTILEVEL PRACTICE</span><b>→</b></button></div></div>'
      + '<div class="hmR"><div class="orb"><div class="rg"></div><div class="rg r2"></div><div class="core"><small>YOUR UNIT</small><b id="hmu">…</b></div><i class="o1"></i><i class="o2"></i><i class="o3"></i></div></div></div>');
    el("cb").onclick = close; el("clo").onclick = function(){ close(); var o = document.getElementById("out"); if (o) o.click(); }; el("cstart").onclick = path; el("cmlp").onclick = mlpMenu;
    R("nv_nav", {tok: O.tok}).then(function(n){ if (!n || !n.ok) return; var open = (n.open || []).map(Number).filter(function(u){ return u <= 10; }), ck = (n.ckeys || []).map(Number), c = null;
      for (var i = 0; i < open.length; i++) if (ck.indexOf(open[i]) < 0){ c = open[i]; break; } if (c === null && open.length) c = open[open.length - 1]; if (el("hmu") && c !== null) el("hmu").textContent = c; }).catch(function(){});
  }
  var FLAG = '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M16 8v50" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M20 12c10-6 16 6 28 0v24c-12 6-18-6-28 0z" fill="#fff"/></svg>', STAR = '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M32 6l7.6 16.4 17.9 2.1-13.2 12.3 3.5 17.7L32 45.2 16.2 54.5l3.5-17.7L6.5 24.5l17.9-2.1z" fill="#fff"/></svg>';
  var ZZ = [50, 66, 74, 66, 50, 34, 26, 34];

  var GT = 0;
  function goldTick(){ var g = "gt" + (++GT);
    return '<svg class="gtk" viewBox="0 0 120 120" aria-label="Done"><defs><linearGradient id="' + g + 'a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffe066"/><stop offset="1" stop-color="#f2a900"/></linearGradient>'
      + '<linearGradient id="' + g + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd23f"/></linearGradient></defs>'
      + '<circle cx="60" cy="64" r="50" fill="#a86400"/><circle cx="60" cy="60" r="50" fill="url(#' + g + 'a)" stroke="#fff" stroke-opacity=".9" stroke-width="3"/><circle cx="60" cy="60" r="40" fill="none" stroke="#c47a00" stroke-opacity=".45" stroke-width="2.5"/>'
      + '<path d="M31 62l20 20 39-43" fill="none" stroke="#7a4600" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 4)"/>'
      + '<path d="M31 62l20 20 39-43" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
      + '<path d="M22 38a44 44 0 0 1 30-24" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="5" stroke-linecap="round"/><path class="gsp" d="M96 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#fff"/></svg>'; }
  function path(){
    page(top() + '<div id="cnbody"><p class="sub" id="cnsub" style="text-align:center">Opening…</p></div>'); el("cb").onclick = home;
    var tck = "nvt_" + String(O.tok || "").slice(-10), tcv = ss(tck), tchP = O.nofloor ? Promise.resolve(true) : tcv !== null ? Promise.resolve(tcv === "1") : Promise.resolve(R("nv_class_check", {tok: O.tok, u: 1})).then(function(r){ var t = !!(r && r.ok && r.teacher); if (r && r.ok) ss(tck, t ? "1" : "0"); return t; }, function(){ return false; });   /* asked once per visit, not on every redraw */   /* the real teacher account only: it sees every open unit */
    Promise.all([R("nv_nav", {tok: O.tok}), tchP]).then(function(pr){ var n = pr[0]; if (pr[1]) O.nofloor = true;
      if (!n || !n.ok){ el("cnsub").textContent = "Please try again in a moment."; return; }
      S.nav = n; var ck = (n.ckeys || []).map(Number), lim = O.nofloor ? 999 : 10 + ck.filter(function(u){ return u <= 10 + ck.length; }).length, open = (n.open || []).map(Number).filter(function(u){ return u <= lim; }), cur = null;
      for (var i = 0; i < open.length; i++) if (ck.indexOf(open[i]) < 0){ cur = open[i]; break; }
      var hint = cur === null ? "Everything open is complete. Well done!" : "Tap your stage to begin";
      var H = 170, tot = open.length * H + 330, h = '<div class="pth" style="height:' + tot + 'px">';
      var pts = open.map(function(u, k){ return [ZZ[k % 8], tot - 110 - k * H]; });
      open.forEach(function(u, k){ var st = ck.indexOf(u) >= 0 ? "done" : u === cur ? "cur" : "idle"; if (S.pop === u) st += " pop";
        h += '<button class="nd ' + st + '" data-u="' + u + '" style="left:' + pts[k][0] + '%;top:' + pts[k][1] + 'px">' + (st === "done" ? goldTick() + '<small class="ndn">' + u + '</small>' : '<b class="nn">' + u + '</b>') + (st === "cur" ? '<em>START</em>' : '') + '</button>'; });
      h += '<div class="hnt" style="left:' + pts[0][0] + '%;top:' + (pts[0][1] + 92) + 'px">' + hint + '</div>';
      /* only clouds above the last open stage: nothing else is drawn there */
      var top6 = pts[pts.length - 1][1] - 90, cw = 760, ch = cw * 0.376, step = 95, n = Math.ceil((top6 - ch * 0.5) / step) + 1, cs = "";
      for (var q = 0; q < n; q++){ var ty = Math.min(q * step, Math.max(0, top6 - ch + 30)); cs += '<img class="cli" src="' + (O.cloud || "cloud.png") + '" alt="" style="left:' + (q % 2 ? 18 : 6) + '%;top:' + ty + 'px;width:' + (cw - (q % 3) * 70) + 'px;animation-delay:-' + (q * 2.1) + 's">'; }
      h += '<div class="cld" style="height:' + top6 + 'px">' + cs + '</div></div>';
      el("cnbody").innerHTML = h; S.pop = null;
      [].forEach.call(document.querySelectorAll(".nd"), function(b){ b.onclick = function(){ S.unit = +b.getAttribute("data-u"); try { statusSync(); } catch (e) {} keyCheck(); }; });
      var c = document.querySelector(".nd.cur") || document.querySelector(".nd"); if (c && c.scrollIntoView) c.scrollIntoView({block: "center"});
    }).catch(function(){ el("cnsub").textContent = "No internet connection. Please try again."; });
  }
  /* the teacher account may paste and copy: the server says who is the teacher (hidden, non-test account); students never get this */
  function teacherFlag(){
    if (window.__NNT_TEACHER) return Promise.resolve(true);
    try { return Promise.resolve(R("nv_class_check", {tok: O.tok, u: S.unit || 1})).then(function(r){ if (r && r.ok && (r.teacher || r.testacct)) window.__NNT_TEACHER = true; return !!window.__NNT_TEACHER; }, function(){ return false; }); } catch (e) { return Promise.resolve(false); }
  }
  function keyCheck(){
    page(top() + '<div class="hero"><h2>Checking your key…</h2></div>'); el("cb").onclick = path;
    R("nv_class_check", {tok: O.tok, u: S.unit}).then(function(r){
      if (r && r.err === "classlocked"){ page(top() + '<div class="card warn"><h2>Novel is not open for you yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = path; return; }
      if (!r || !r.ok){ page(top() + '<div class="card warn"><h2>Please try again</h2><p>We could not check your key.</p></div>'); el("cb").onclick = path; return; }
      if (r.teacher){ O.nofloor = true; window.__NNT_TEACHER = true; } /* teacher: every stage open, no minimum times, may paste and copy */
      S.testacct = !!r.testacct && !r.teacher; if (r.testacct) window.__NNT_TEACHER = true; /* the test account may paste in the writing boxes too */ /* the Test Account may only SKIP steps (buttons); it has no other edge */
      if (!r.earned){
        var stp = function(n, ic, t){ return '<div style="flex:1;min-width:150px;background:#fff;border:2px solid #c9d6ee;border-radius:16px;padding:14px 12px;text-align:center"><div style="font-size:30px">' + ic + '</div><b style="display:block;color:#10204a;font-size:16px;margin-top:4px">' + t + '</b><small style="color:#5a6a86">Step ' + n + '</small></div>'; };
        page(top() + '<div style="text-align:center;padding:6px 0 0"><div style="position:relative;width:230px;max-width:60%;margin:0 auto;filter:grayscale(1) opacity(.55) drop-shadow(0 10px 22px rgba(40,60,120,.25))">' + portalKey() + '</div>'
          + '<div style="font-size:44px;margin:-26px 0 0;position:relative">🔒</div>'
          + '<h2 style="margin:6px 0 6px;font-size:32px;color:#10204a">Almost there! Unit ' + S.unit + ' is waiting for you</h2>'
          + '<p style="margin:0 auto 16px;max-width:560px;color:#3b4b69;font-size:18px;line-height:1.5">Earn the key of Unit ' + S.unit + ' at home first. It takes four short steps, and then this classroom opens for you.</p>'
          + '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:760px;margin:0 auto 18px">' + stp(1, "🎬", "Watch the videos") + stp(2, "📝", "Take the home test") + stp(3, "✍️", S.unit <= 2 ? "Read and summarise" : "Do the writing") + stp(4, "🎤", "Record your speaking") + '</div>'
          + '<button class="go" id="cgo" style="padding:15px 26px;font-size:18px">← Back to the stages</button></div>'); el("cb").onclick = path; el("cgo").onclick = path;
          if (S.testacct){ var sb = document.createElement("button"); sb.className = "go"; sb.id = "csk"; sb.type = "button"; sb.style.cssText = "margin:12px 0 0 8px;padding:15px 22px;font-size:17px;background:linear-gradient(135deg,#7a8bff,#5b6cff)"; sb.textContent = "⏭ Skip the home steps (test account)"; el("cgo").parentNode.appendChild(sb); sb.onclick = function(){ sb.disabled = true; skipRun("home", keyCheck); }; }
          return; }
      page(top() + '<div style="text-align:center;padding:10px 0 4px"><div class="kdrop" style="width:380px;max-width:80%;margin:0 auto;filter:drop-shadow(0 14px 30px rgba(255,196,40,.55))">' + portalKey() + '</div><h2 style="margin:10px 0 4px;font-size:34px">Your key is earned. Welcome!</h2><p class="sub">You can now begin the mock test of Unit ' + S.unit + '.</p><button class="go" id="cgo" style="margin-top:12px">Continue →</button></div>');
      el("cb").onclick = path; el("cgo").onclick = hub;
    }).catch(function(){ page(top() + '<div class="card warn"><h2>No internet connection</h2></div>'); el("cb").onclick = path; });
  }
  function skipRun(step, then){
    Promise.resolve(R("nv_skip", {tok: O.tok, u: S.unit, step: step})).then(function(r){ if (r && r.ok){ S.stU = null; if (then) then(); } else { var m = el("hlk"); if (m) m.textContent = "Could not skip this step."; } }, function(){ var m = el("hlk"); if (m) m.textContent = "No internet connection."; });
  }
  function opn(st){ if (O.nofloor) return true; return st === "read" ? (!LIS[S.unit] || !!(S.lisDone && S.lisDone[S.unit])) : !!(S.rdDone && S.rdDone[S.unit]); }
  function lockMsg(el_, txt){ el_.classList.add("shk"); setTimeout(function(){ el_.classList.remove("shk"); }, 400); var m = el("hlk"); if (m) m.textContent = txt; }
  function stKey(u){ return "nnt_clsst_" + ((O && O.name) || "") + "_" + u; }
  function stPrime(){ var u = S.unit; if (S.stPr && S.stPr[u]) return; S.stPr = S.stPr || {}; S.stPr[u] = 1;
    try { var c = JSON.parse(localStorage.getItem(stKey(u)) || "null"); if (!c) return; S.cdone = S.cdone || {}; S.lisDone = S.lisDone || {}; S.rdDone = S.rdDone || {}; S.wrDone = S.wrDone || {};
      [["lis", S.lisDone], ["read", S.rdDone], ["write", S.wrDone]].forEach(function(p){ if (c[p[0]] && !p[1][u]){ p[1][u] = true; S.cdone[u + ":" + p[0]] = 1; } }); } catch (e) {} }
  function statusSync(){
    if (S.stU === S.unit) return S.stP; S.stU = S.unit; stPrime();
    try { S.stP = Promise.resolve(R("nv_class_status", {tok: O.tok, u: S.unit})).then(function(r){
      if (!r || !r.ok || !r.lis){ S.stU = null; S.stTry = (S.stTry || 0) + 1; if (S.stTry <= 6) setTimeout(function(){ if (O && O.tok) statusSync(); }, 1500 * S.stTry); return; } S.stTry = 0; S.stOk = S.stOk || {}; S.stOk[S.unit] = true; var ch = false, u = S.unit; S.lisDone = S.lisDone || {}; S.rdDone = S.rdDone || {}; S.wrDone = S.wrDone || {};
      if (r.lis && r.lis.prog){ S.prog0 = S.prog0 || {}; S.prog0[u] = r.lis.prog; }
      if (r.lis && r.lis.prog4){ S.prog4 = S.prog4 || {}; S.prog4[u] = r.lis.prog4; }
      ["lis", "read", "write"].forEach(function(st){ if (r[st] && r[st].draft){ S.draft0 = S.draft0 || {}; S.draft0[u + ":" + st] = r[st].draft; } });
      [["lis", S.lisDone], ["read", S.rdDone], ["write", S.wrDone]].forEach(function(p){ var x = r[p[0]]; if (!x) return; S.srv[u + ":" + p[0]] = Math.max(S.srv[u + ":" + p[0]] || 0, x.secs || 0); if (x.done && !p[1][u]){ p[1][u] = true; ch = true; } });
      var sv = {}; [["lis", S.lisDone], ["read", S.rdDone], ["write", S.wrDone]].forEach(function(p){ var x = r[p[0]]; sv[p[0]] = !!(x && x.done);
        if (S.cdone && S.cdone[u + ":" + p[0]]){ delete S.cdone[u + ":" + p[0]]; if (!sv[p[0]] && p[1][u]){ delete p[1][u]; ch = true; } } });
      try { localStorage.setItem(stKey(u), JSON.stringify(sv)); } catch (e) {}
      if (ch && !S.cur && el("hl")) hub();
    }, function(){ S.stU = null; S.stTry = (S.stTry || 0) + 1; if (S.stTry <= 6) setTimeout(function(){ if (O && O.tok) statusSync(); }, 1500 * S.stTry); }); return S.stP; } catch (x) {}
  }
  function syncP(){ var p = statusSync(); return p ? Promise.race([p.catch(function(){}), new Promise(function(r){ setTimeout(r, 8000); })]) : Promise.resolve(); }
  function synced(fn){ var d = false, g = function(){ if (!d){ d = true; fn(); } }; var p = statusSync(); if (!p){ g(); return; } p.then(g, g); setTimeout(g, 8000); }
  var RW = {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1};
  var RMOCK = {14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1};   /* full reading mocks (Units 14-20) */
  var RWR = {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1};   /* units whose reading is open */
  var LIS = {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1};   /* units whose listening is published; reading opens at once for the others */
  /* the drilling takes the whole screen, like the classic tests; the hub gives it back */
  function goFS(){ var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen || d.msRequestFullscreen; try { var p = f && f.call(d); if (p && p.then) p.then(function(){ try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(["Escape"]).catch(function(){}); } catch (e) {} }, function(){}); } catch (e) {} }
  /* Esc cannot be fully blocked by a web page (Chrome lets a long press out), so if the student gets out, the drilling is covered until they return to full screen */
  function fsWatch(){
    var inFS = function(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); };
    var on = function(){
      var o = document.getElementById("fsback");
      if (inFS()){ if (o) o.remove(); return; }
      if (!S.cur || O && O.nofloor || !document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) return;
      if (o) return; o = document.createElement("div"); o.id = "fsback";
      o.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(10,20,40,.94);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,sans-serif";
      o.innerHTML = '<div style="background:#fff;border-radius:20px;max-width:420px;padding:26px;text-align:center"><div style="font-size:46px">🖥️</div><h2 style="margin:8px 0">Back to full screen</h2><p style="color:#445;line-height:1.5">The drilling is done in full screen. Press the button to continue.</p><button id="fsgo" style="background:#1558b0;color:#fff;border:0;border-radius:12px;padding:13px 26px;font-size:17px;font-weight:700">Continue in full screen</button></div>';
      document.body.appendChild(o); document.getElementById("fsgo").onclick = function(){ goFS(); };
    };
    document.addEventListener("fullscreenchange", on); document.addEventListener("webkitfullscreenchange", on);
  }
  fsWatch(); draftWatch();
  function leaveFS(){ if (document.fullscreenElement || document.webkitFullscreenElement){ try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} } }
  function hub(){ S.cur = null; S.fbn = null; leaveFS(); statusSync(); if (S.upd) setTimeout(updNow, 400);
    function card(id, ic, t, sub, tm, on, n){ return '<button class="fc' + (on ? " on" : "") + '" id="' + id + '"><i class="fb">' + n + '</i><span class="fi">' + ic + '</span><b>' + t + '</b><small>' + sub + '</small><em>' + tm + '</em></button>'; }
    function link(){ return '<div class="fl"><svg viewBox="0 0 120 24" preserveAspectRatio="none"><path d="M2 12H108" stroke="currentColor" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/><path d="M100 4l12 8-12 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>10 min break</span></div>'; }
    page(top() + '<div class="hero" style="padding:6px 8px 0"><h2>Unit ' + S.unit + '</h2><p class="sub">Your path today: three drillings, with a break between them</p></div>'
      + '<div class="fch">' + card("hl", "🎧", "Listening drilling", !LIS[S.unit] ? "Coming soon" : (S.lisDone && S.lisDone[S.unit]) ? "Done ✔ · you can redo it" : "Start here", "about 60 min", !!LIS[S.unit], 1) + link()
      + card("hr", "📖", RMOCK[S.unit] ? "Reading mock" : "Reading drilling", (S.rdDone && S.rdDone[S.unit]) ? "Done ✔ · you can redo it" : RMOCK[S.unit] ? "Full exam · 60 minutes" : "Passage + questions", RMOCK[S.unit] ? "about 60 min" : "about 30 min", RWR[S.unit] && opn("read"), 2) + link()
      + card("hw", "✍️", "Writing drilling", (S.wrDone && S.wrDone[S.unit]) ? "Done ✔ · you can redo it" : "Write · feedback · rewrite", "about 40 min", RW[S.unit] && opn("write"), 3) + '</div><p class="sub" id="hlk" style="text-align:center;margin-top:14px;min-height:22px"></p>');
    if (S.lisDone && S.lisDone[S.unit] && S.rdDone && S.rdDone[S.unit] && S.wrDone && S.wrDone[S.unit]){ var kb = document.createElement("div"); kb.style.cssText = "text-align:center;margin:18px 0 6px"; kb.innerHTML = '<button class="go" id="hkey" style="font-size:20px;padding:16px 28px">🔑 Get my class key</button>'; el("hlk").parentNode.insertBefore(kb, el("hlk")); el("hkey").onclick = function(){ unitDone(); }; }
    /* never start a stage before the saved progress has arrived: a student must not begin from zero because the answer was slow */
    function wait_(f){ return f; }   /* no waiting gate: a slow answer must never lock a student out */
    el("cb").onclick = path; el("hl").onclick = !LIS[S.unit] ? function(){ lockMsg(this, "🎧 The listening for this unit is coming soon."); } : wait_(function(){ goFS(); (MOCKU[S.unit] ? startMock : S.unit > 1 ? startPart4 : startPart)(); });
    el("hr").onclick = RWR[S.unit] && opn("read") ? wait_(function(){ goFS(); (RMOCK[S.unit] ? startReadMock : startReading)(); }) : function(){ lockMsg(this, RWR[S.unit] ? "🔒 Finish the listening drilling first." : ""); };
    el("hw").onclick = RW[S.unit] && opn("write") ? wait_(function(){ goFS(); startWriting(); }) : function(){ lockMsg(this, RW[S.unit] ? "🔒 Finish the reading drilling first." : "✍️ The writing for this unit is coming soon."); };
    if (S.testacct){
      var tb = document.createElement("div"); tb.style.cssText = "text-align:center;margin:18px auto 0;max-width:640px;padding:12px;border:2px dashed #9aa8d6;border-radius:14px;color:#10204a";
      tb.innerHTML = '<b>🧪 Test account: skip</b><div style="font-size:13px;margin:2px 0 8px;opacity:.75">Only this account can skip. Everything else works like for a student.</div>'
        + [["lis", "Skip listening"], ["read", "Skip reading"], ["write", "Skip writing"], ["class", "Skip all + get the class key"]].map(function(x){ return '<button type="button" class="go csk" data-s="' + x[0] + '" style="margin:4px;padding:9px 13px;font-size:15px;background:linear-gradient(135deg,#7a8bff,#5b6cff)">⏭ ' + x[1] + '</button>'; }).join("");
      el("hlk").parentNode.appendChild(tb);
      [].forEach.call(tb.querySelectorAll(".csk"), function(b){ b.onclick = function(){ b.disabled = true; skipRun(b.getAttribute("data-s"), function(){ var u = S.unit; S.lisDone = S.lisDone || {}; S.rdDone = S.rdDone || {}; S.wrDone = S.wrDone || {}; var st = b.getAttribute("data-s"); if (st === "lis" || st === "class") S.lisDone[u] = true; if (st === "read" || st === "class") S.rdDone[u] = true; if (st === "write" || st === "class") S.wrDone[u] = true; hub(); }); }; });
    }
  }

  /* ---------- Part runner (listening) ---------- */
  function norm(s){ return String(s).toLowerCase().replace(/[‐-―]/g, "-").replace(/\s*-\s*/g, "-").replace(/[.,;:!?"'‘’]/g, "").replace(/\s+/g, " ").trim(); }
  /* spelling variants that are not mistakes in a dictation: US/UK forms, OK/okay */
  function canon(w){
    if (w === "okay") return "ok";
    if (w === "mum") return "mom"; if (w === "grey") return "gray";
    w = w.replace(/(\w{2,})our(s|ed|ing|ite|ful|able)?$/, "$1or$2").replace(/(\w{1,})tre(s)?$/, "$1ter$2").replace(/(\w{2,})is(e|ed|es|ing|ation|ations)$/, "$1iz$2").replace(/(\w)ll(ing|ed|er|ers)$/, "$1l$2").replace(/(\w{2,})yse(s|d)?$/, "$1yze$2");
    return w;
  }
  function words(s){ return norm(s).replace(/-/g, " ").split(" ").filter(Boolean); }
  function cwords(s){ return words(s).map(canon); }
  function lcs(a, b){ var m = a.length, n = b.length, d = [], i, j; for (i = 0; i <= m; i++){ d[i] = []; for (j = 0; j <= n; j++) d[i][j] = 0; }
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = a[i-1] === b[j-1] ? d[i-1][j-1] + 1 : Math.max(d[i-1][j], d[i][j-1]); return d[m][n]; }
  function judge(ex, k, said){ if (ex.long){ var c = cwords(ex.items[k]), g = cwords(said); var l = lcs(c, g), pa = c.length ? l / Math.max(c.length, g.length, 1) : 0; return {ok: c.length > 0 && pa >= 0.9, pct: Math.round(100 * pa), pa: pa}; }
    return {ok: norm(said) === norm(ex.items[k]) || norm(said).replace(/[ -]/g, "") === norm(ex.items[k]).replace(/[ -]/g, "")}; }

  /* encrypted files: the server releases the key only to an allowed student who holds the unit's home key */
  function hex2b(h){ var a = new Uint8Array(h.length / 2); for (var i = 0; i < a.length; i++) a[i] = parseInt(h.substr(i * 2, 2), 16); return a; }
  function getFile(fid, plain, onp){
    if (!O.enc) return fetch(O.base + plain, {cache: "no-store"}).then(function(r){ if (!r.ok) throw 0; return r.arrayBuffer(); });
    function once(){
      return R("class_file", {tok: O.tok, fid: fid}).then(function(r){
        if (!r || !r.ok) throw 0;
        var ac = (onp && window.AbortController) ? new AbortController() : null, wd = null, dead = false;
        function kick(){ if (!ac) return; clearTimeout(wd); wd = setTimeout(function(){ dead = true; try { ac.abort(); } catch (e) {} }, 25000); }
        kick();
        return fetch(r.path, ac ? {cache: "no-store", signal: ac.signal} : {cache: "no-store"}).then(function(x){ if (!x.ok) throw 0;
          if (!onp || !x.body || !x.body.getReader) return x.arrayBuffer();
          var tot = +x.headers.get("content-length") || 0, rd = x.body.getReader(), parts = [], got = 0;
          return (function pump(){ return rd.read().then(function(c){ if (c.done) { var out = new Uint8Array(got), o = 0; parts.forEach(function(p){ out.set(p, o); o += p.length; }); return out.buffer; } kick(); parts.push(c.value); got += c.value.length; try { onp(tot ? Math.min(99, Math.round(got * 100 / tot)) : -1, got); } catch (e) {} return pump(); }); })();
        }).then(function(buf){ clearTimeout(wd); return buf; }, function(e){ clearTimeout(wd); throw e; }).then(function(buf){
          var u = new Uint8Array(buf);
          return crypto.subtle.importKey("raw", hex2b(r.key), "AES-GCM", false, ["decrypt"]).then(function(k){ return crypto.subtle.decrypt({name: "AES-GCM", iv: u.slice(0, 12)}, k, u.slice(12)); });
        });
      });
    }
    if (!onp) return once();
    /* big files: if the download freezes for 25 s it is dropped and started again (up to 4 tries) */
    var tries = 0;
    return (function go(){ return once().catch(function(e){ if (++tries >= 4) throw e; try { onp(0, 0); } catch (x) {} return new Promise(function(ok){ setTimeout(ok, 1500); }).then(go); }); })();
  }
  function audioUrl(ex){
    S.au = S.au || {}; if (S.au[ex.audio]) return Promise.resolve(S.au[ex.audio]);
    var m = /(\d+)-(\d+)$/.exec(ex.audio) || [0, S.unit, "01"];
    return getFile(ex.file || ("c" + m[1] + "_" + m[2]), ex.audio + ".mp3").then(function(b){ return (S.au[ex.audio] = URL.createObjectURL(new Blob([b], {type: "audio/mpeg"}))); });
  }
  function startPart(){
    page(top() + '<div class="hero"><h2>Loading Part ' + S.unit + '…</h2></div>');
    Promise.all([getFile("c" + S.unit + "_part", "part" + S.unit + ".json").then(function(b){ return JSON.parse(new TextDecoder().decode(b)); }), syncP()]).then(function(rr){ var P = rr[0];
      S.cur = "lis"; S.P = P; S.dict = true; S.ei = 0; S.res = {}; S.pl = {}; S.firstPct = null; S.fixRound = 0; if (!S.t0) S.t0 = Date.now();
      var sv = (S.lisDone && S.lisDone[S.unit]) ? null : loadProg();
      if (sv && sv.res && typeof sv.ei === "number"){ S.ei = Math.min(sv.ei, P.exercises.length); S.res = sv.res; S.pl = sv.pl || {}; S.firstPct = sv.first; S.fixRound = sv.fr || 0; }
      if (S.ei >= P.exercises.length && P.exercises.every(function(e){ return S.res[e.id]; })) summary(); else runEx();
    }).catch(function(){ page(top() + '<div class="card warn"><h2>This part is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }
  var ICO = {"01": "🔤", "02": "📝", "03": "🕒", "04": "🏠", "05": "🔢", "06": "👤", "07": "🌍", "08": "⭐"};
  function stepperOf(list, cur, scoreOf, fix){
    var h = '<div class="stp' + (fix ? " fx" : "") + '">';
    list.forEach(function(e, i){ var sc = scoreOf(e), st = i < cur ? "dn" : i === cur ? "cu" : "";
      h += (i ? '<u class="' + (i <= cur ? "f" : "") + '"></u>' : '') + '<div class="sn ' + st + '"><span class="sb">' + (i < cur ? "✔" : (ICO[e.id.slice(-2)] || (i + 1))) + '</span><small>' + esc(e.name) + '</small><em>' + (sc || (i === cur ? "you are here" : "")) + '</em></div>'; });
    return h + '</div>';
  }
  function dots(){ return stepperOf(S.P.exercises, S.ei, function(e){ var r = S.res && S.res[e.id]; return r ? r.good + "/" + r.n : ""; }); }

  function player(ex){
    if (ex.long) return '<div class="card" id="cpc"><div class="pl"><button class="go" id="cplay">▶ Play</button><input type="range" id="cseek" min="0" max="1000" value="0" class="seek"><span id="ctm" class="sub">0:00</span></div>'
      + '<div class="spd"><span class="sub">Speed</span><button class="pill sp5" data-s="0.6">0.6×</button><button class="pill sp5" data-s="0.8">0.8×</button><button class="pill sp5 on" data-s="1">1×</button><button class="pill sp5" data-s="1.25">1.25×</button></div>'
      + '<p class="sub" style="margin:8px 0 0">Dictation: you can pause, move around the recording and change the speed. Take your time.</p></div>';
    return '<div class="card" id="cpc"><div class="pl"><button class="go" id="cplay">▶ Play</button><div class="bar"><b id="cbar"></b></div><span id="ctm" class="sub">0:00</span></div>'
      + '<p class="sub" style="margin:8px 0 0">You cannot skip or rewind. Once it starts, listen to the end. ' + (S.inFix ? "You get one more play to check what you missed." : "You can play it twice.") + '</p></div>';
  }
  function fullPlayer(note){
    return '<div class="card" id="cpc"><div class="pl"><button class="go" id="cplay">▶ Play</button><input type="range" id="cseek" min="0" max="1000" value="0" class="seek"><span id="ctm" class="sub">0:00</span></div>'
      + '<div class="spd"><span class="sub">Speed</span><button class="pill sp5" data-s="0.6">0.6×</button><button class="pill sp5" data-s="0.8">0.8×</button><button class="pill sp5 on" data-s="1">1×</button><button class="pill sp5" data-s="1.25">1.25×</button></div>'
      + '<p class="sub" style="margin:8px 0 0">' + note + '</p></div>';
  }
  function wireFull(ex){
    var tok = S.pgn, b = el("cplay"), sk = el("cseek"), tm = el("ctm"), spd = 1, drag = false;
    function fmt(t){ t = Math.floor(t); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); }
    function ensure(){ if (A) return Promise.resolve(); b.disabled = true; b.textContent = "Loading…";
      var sn = S.stopN; return audioUrl(ex).then(function(url){ if (tok !== S.pgn || sn !== S.stopN) throw 0; A = new Audio(url); A.playbackRate = spd; b.disabled = false;
        A.ontimeupdate = function(){ if (!A) return; if (A.duration && !drag){ sk.value = 1000 * A.currentTime / A.duration; } tm.textContent = fmt(A.currentTime) + " / " + fmt(A.duration || 0); };
        A.onended = function(){ b.textContent = "▶ Play again"; };
      }); }
    b.onclick = function(){ ensure().then(function(){ if (A.paused){ A.playbackRate = spd; var p = A.play(); if (p && p.catch) p.catch(function(){}); b.textContent = "❚❚ Pause"; } else { A.pause(); b.textContent = "▶ Play"; } }).catch(function(){ b.disabled = false; b.textContent = "▶ Try again"; }); };
    sk.oninput = function(){ drag = true; };
    sk.onchange = function(){ drag = false; ensure().then(function(){ if (A.duration) A.currentTime = A.duration * sk.value / 1000; }); };
    [].forEach.call(document.querySelectorAll(".sp5"), function(x){ x.onclick = function(){ spd = +x.getAttribute("data-s"); if (A) A.playbackRate = spd; [].forEach.call(document.querySelectorAll(".sp5"), function(y){ y.classList.toggle("on", y === x); }); }; });
  }
  function wirePlayer(ex){
    if (ex.long) return wireFull(ex);
    var tok = S.pgn, b = el("cplay"), bar = el("cbar"), tm = el("ctm"), key = ex.audio + (S.inFix ? "f" + (S.fixRound || 0) : ""), lim = S.inFix ? 1 : 2; S.pl = S.pl || {};
    function left(){ return lim - (S.pl[key] || 0); }
    function label(){ var l = left(); b.disabled = l <= 0; b.textContent = l <= 0 ? "✔ Played" : S.pl[key] ? "▶ Play again (" + l + " left)" : "▶ Play (" + lim + (lim > 1 ? " plays" : " play") + ")"; }
    label();
    b.onclick = function(){
      if (left() <= 0) return;
      stopAudio(); var sn = S.stopN; S.pl[key] = (S.pl[key] || 0) + 1; b.disabled = true; b.textContent = "Loading…";
      audioUrl(ex).then(function(url){ if (tok !== S.pgn || sn !== S.stopN){ S.pl[key]--; return; } A = new Audio(url); b.textContent = "Playing…";
        A.ontimeupdate = function(){ if (A && A.duration){ bar.style.width = (100 * A.currentTime / A.duration) + "%"; var t = Math.floor(A.currentTime); tm.textContent = Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); } };
        A.onended = function(){ bar.style.width = "0"; label(); };
        A.onerror = function(){ S.pl[key]--; label(); };
        var p = A.play(); if (p && p.catch) p.catch(function(){ S.pl[key]--; label(); });
      }).catch(function(){ S.pl[key]--; label(); });
    };
  }
  function runEx(){
    var ex = S.P.exercises[S.ei]; S.checked = false; S.inFix = false;
    var ml = Math.max.apply(null, ex.items.map(function(t){ return t.length; })), gc = ex.long ? "" : ml <= 13 ? "g4" : ml <= 22 ? "g3" : "g2", w = Math.min(34, Math.max(9, ml + 3));
    var inputs = ex.items.map(function(_, k){ return ex.long ? '<div class="it"><span>' + (k + 1) + '</span><textarea class="a" data-k="' + k + '" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div>'
      : '<div class="it"><span>' + (k + 1) + '</span><input class="a" data-k="' + k + '" spellcheck="false" autocomplete="off" autocapitalize="off" style="max-width:' + Math.min(36, Math.max(8, ex.items[k].length + 4)) + 'ch"></div>'; }).join("");
    page(top("Exit") + dots() + '<h2 style="margin:8px 0 0">' + esc(ex.id + " · " + ex.name) + '</h2>'
      + '<div class="ins hlz"><span class="ii">' + (ex.long ? "✍️" : "🎧") + '</span><div><small>WHAT TO DO</small><strong>' + esc(ex.say) + '</strong></div></div>' + player(ex) + '<div id="cin" class="' + (gc ? "gr " + gc : "") + (ex.id === "1.05" ? " num" : "") + '">' + inputs + '</div><button class="go" id="cchk" style="margin-top:6px">Check my answers</button><div id="cout"></div>');
    el("cb").onclick = function(){ stopAudio(); hub(); }; wirePlayer(ex);
    el("cchk").onclick = function(){ checkEx(ex); };
  }
  function layoutCls(ex){ var ml = Math.max.apply(null, ex.items.map(function(t){ return t.length; })); return ex.long ? "" : ml <= 13 ? "g4" : ml <= 22 ? "g3" : "g2"; }
  function tier(pct){ return pct === 100 ? ["PERFECT", "✨", "#d98b00"] : pct >= 85 ? ["EXCELLENT", "🔥", "#0c9c84"] : pct >= 65 ? ["GOOD JOB", "👏", "#3e63d8"] : pct >= 40 ? ["KEEP GOING", "💪", "#e0710f"] : ["LET'S FIX IT", "🎯", "#d6395f"]; }
  /* the student's own text, wrong words in red, the correction in green brackets right after; right words stay plain */
  function dictInline(ref, said){
    var toks = String(said).split(/\s+/).filter(Boolean), rtoks = String(ref).split(/\s+/).filter(Boolean), A = [], B = [], i, j;
    rtoks.forEach(function(t, ti){ cwords(t).forEach(function(w){ A.push({w: w, t: ti}); }); });
    toks.forEach(function(t, ti){ cwords(t).forEach(function(w){ B.push({w: w, t: ti}); }); });
    if (!B.length) return '<div class="dfe">You wrote nothing for this part. Listen again and write what you hear.</div>';
    var m = A.length, n = B.length, d = [];
    for (i = 0; i <= m; i++){ d[i] = []; for (j = 0; j <= n; j++) d[i][j] = 0; }
    for (i = m - 1; i >= 0; i--) for (j = n - 1; j >= 0; j--) d[i][j] = A[i].w === B[j].w ? d[i+1][j+1] + 1 : Math.max(d[i+1][j], d[i][j+1]);
    var ops = [], x = 0, y = 0;
    while (x < m && y < n){ if (A[x].w === B[y].w){ ops.push(["=", x, y]); x++; y++; } else if (d[x+1][y] >= d[x][y+1]){ ops.push(["-", x++, -1]); } else { ops.push(["+", -1, y++]); } }
    while (x < m) ops.push(["-", x++, -1]); while (y < n) ops.push(["+", -1, y++]);
    var bad = {}; ops.forEach(function(o){ if (o[0] === "+") bad[B[o[2]].t] = 1; });
    var done = {}, out = [], k = 0, errs = 0;
    function strip(t){ return String(t).replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, ""); }
    var R = 'color:#c62846;background:#ffe3e8;border-radius:4px;padding:0 3px;font-weight:700', G = 'color:#0a7a5f;font-weight:800';
    while (k < ops.length){
      if (ops[k][0] === "="){ var tt = B[ops[k][2]].t; if (!done[tt]){ done[tt] = 1; out.push(bad[tt] ? '<span style="' + R + '">' + esc(toks[tt]) + '</span>' : esc(toks[tt])); } k++; continue; }
      var dels = [], ins = []; while (k < ops.length && ops[k][0] !== "="){ if (ops[k][0] === "-") dels.push(ops[k][1]); else ins.push(ops[k][2]); k++; }
      errs++;
      var ts = []; ins.forEach(function(bi){ var t = B[bi].t; if (!done[t]){ done[t] = 1; ts.push(t); } });
      if (ts.length) out.push('<span style="' + R + '">' + ts.map(function(t){ return esc(toks[t]); }).join(" ") + '</span>');
      if (dels.length){ var rt = [], seen = {}; dels.forEach(function(ai){ var t = A[ai].t; if (!seen[t]){ seen[t] = 1; rt.push(strip(rtoks[t])); } });
        out.push('<span style="' + G + '">(' + esc(rt.join(" ")) + ')</span>'); }
    }
    return '<div class="dfe" style="background:#fff;color:#1d2433;padding:11px 13px;border-radius:12px;line-height:1.85;font-size:15.5px;font-weight:500">' + (errs ? out.join(" ") : '✔ No mistakes. Well done.') + '</div>';
  }
  function dictPct(r){ if (!r) return 0; if (r.pa){ var s = 0; for (var k = 0; k < r.n; k++) s += (r.pa[k] || 0); return r.n ? s / r.n : 0; } return r.n ? r.good / r.n : 0; }
  /* listening score of Unit 1: 85% the item exercises, 15% the dictation (word accuracy) */
  /* progress saved before this version has no word accuracy yet: work it out again from the text the student wrote */
  function dictFill(){ (S.P && S.P.exercises || []).forEach(function(e){ var r = S.res && S.res[e.id]; if (!e.long || !r) return; r.pa = r.pa || {};
    for (var k = 0; k < r.n; k++){ if (r.pa[k] != null) continue; var t = r.txt && r.txt[k]; if (t != null) r.pa[k] = judge(e, k, t).pa || 0; else r.pa[k] = (r.miss || []).indexOf(k) < 0 ? 0.95 : 0; }
    r.miss = []; for (var q = 0; q < r.n; q++) if (r.pa[q] < 0.9) r.miss.push(q); r.good = r.n - r.miss.length; }); }
  function lisPct(){
    dictFill();
    var og = 0, on = 0, df = null; S.P.exercises.forEach(function(e){ var r = S.res && S.res[e.id]; if (!r) return; if (e.long) df = dictPct(r); else { og += r.good; on += r.n; } });
    var wo = on ? 0.85 : 0, wd = df == null ? 0 : 0.15; if (!wo && !wd) return 0;
    return Math.round(100 * (wo * (on ? og / on : 0) + wd * (df || 0)) / (wo + wd));
  }
  /* rows: [{k, said, ok, pct}] */
  function feedback(ex, rows, good, total, what){
    var pct = total ? Math.round(100 * good / total) : 100, sm = good + ' of ' + total + ' ' + what;
    if (ex.long){ pct = rows.length ? Math.round(rows.reduce(function(a, r){ return a + (r.pa || 0); }, 0) / rows.length * 100) : 0; sm = good + ' of ' + total + ' passages at 90%+'; }
    var t = tier(pct), ang = Math.round(3.6 * pct), sp = "";
    if (pct >= 90) for (var q = 0; q < 34; q++) sp += '<i style="left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;animation-duration:' + (2.4 + Math.random() * 2).toFixed(2) + 's;background:' + ["#ffd23f", "#5df2d6", "#ff7ad9", "#7aa2ff", "#ff9f43"][q % 5] + ';width:' + (5 + Math.random() * 6).toFixed(1) + 'px;height:' + (8 + Math.random() * 10).toFixed(1) + 'px"></i>';
    var h = '<div class="fbk"><div class="spk">' + sp + '</div><div class="ring" style="--c:' + t[2] + ';--a:' + ang + 'deg"><div><b>' + pct + '%</b><small>' + sm + '</small></div></div>'
      + '<div class="verd" style="color:' + t[2] + '">' + t[1] + ' ' + t[0] + '</div></div>'
      + (ex.long ? "" : (function(){ var okn = rows.filter(function(r){ return r.ok; }).map(function(r){ return r.k + 1; }); return okn.length ? '<div class="okln" style="margin:10px 0 0;padding:9px 14px;border-radius:12px;background:#d9f5ee;color:#0b4a3e;font-weight:700">✔ ' + okn.length + ' correct: ' + okn.join(", ") + '</div>' : ""; })())
      + '<div class="' + (ex.long ? "rl" : "gr " + layoutCls(ex)) + ' fr">';
    /* only the mistakes are shown, on their own: the parts the student got right are not repeated */
    rows.forEach(function(r, n){
      if (!ex.long){ if (r.ok) return;
        h += '<div class="rc b" style="animation-delay:' + (0.35 + n * 0.06).toFixed(2) + 's"><span class="rn">' + (r.k + 1) + '</span><div><s>' + esc(r.said || "(empty)") + '</s><strong>' + esc(ex.items[r.k]) + '</strong></div><i>✖</i></div>'; return; }
      var d = (r.pct != null && r.pct < 30) ? '<div class="dfe">Only a small part of this passage was written. Listen again and write everything you hear.</div>' : dictInline(ex.items[r.k], r.said);
      h += '<div class="rc ' + (r.ok ? "g" : "b") + '" style="animation-delay:' + (0.35 + n * 0.06).toFixed(2) + 's;align-items:flex-start"><span class="rn">' + (r.k + 1) + '</span><div style="flex:1">'
        + '<small style="display:block;margin:0 0 6px;font-weight:800">' + (r.ok ? "Passed (90%+)" : "Below 90% yet") + ' · ' + (r.pct == null ? 0 : r.pct) + '% word accuracy</small>' + d + '</div><i>' + (r.ok ? "✔" : "✖") + '</i></div>'; });
    return h + '</div>';
  }
  function checkEx(ex){
    var ins = [].slice.call(document.querySelectorAll("#cin .a")), good = 0, rows = [];
    /* bare minimum effort: at least half of the boxes must be filled before the answers are shown */
    var wc0 = function(t){ return (String(t).trim().match(/\S+/g) || []).length; }, filled = ins.filter(function(x, k){ return ex.long ? wc0(x.value) >= Math.max(3, Math.ceil(0.25 * wc0(ex.items[k]))) : x.value.trim().length > 0; }).length, minF = Math.ceil(ins.length / 2);
    if (!O.nofloor && filled < minF){
      var w = el("cwarn"); if (!w){ w = document.createElement("div"); w.id = "cwarn"; w.style.cssText = "margin:10px 0 0;padding:10px 14px;border-radius:12px;background:#fff3d6;color:#7a4b00;font-weight:700"; el("cchk").insertAdjacentElement("afterend", w); }
      w.textContent = "Not so fast! You filled " + filled + " of " + ins.length + " boxes properly" + (ex.long ? " (write at least a quarter of each passage)" : "") + ". Try at least " + minF + " before you check. Play the audio again and write what you hear, even if you are not sure.";
      return;
    }
    stopAudio();
    ins.forEach(function(x, k){ var j = judge(ex, k, x.value); if (j.ok) good++; rows.push({k: k, said: x.value.trim(), ok: j.ok, pct: j.pct, pa: j.pa}); });
    S.res[ex.id] = {good: good, n: ex.items.length, miss: rows.filter(function(r){ return !r.ok; }).map(function(r){ return r.k; })};
    if (ex.long){ S.res[ex.id].txt = {}; S.res[ex.id].pa = {}; rows.forEach(function(r){ S.res[ex.id].txt[r.k] = r.said; S.res[ex.id].pa[r.k] = r.pa || 0; }); }   /* dictation: the fix rounds bring this text back to be edited */
    saveProg();
    el("cchk").remove(); el("cin").style.display = "none"; if (el("cpc")) el("cpc").remove();
    el("cout").innerHTML = feedback(ex, rows, good, ex.items.length, "correct") + '<button class="go" id="cnext" style="margin-top:14px">' + (S.ei + 1 < S.P.exercises.length ? "Next exercise →" : "See my results →") + '</button>';
    el("cnext").onclick = function(){ S.ei++; saveProg(); upG(function(){ if (S.ei < S.P.exercises.length) runEx(); else summary(); }); };
    el("cout").scrollIntoView && el("cout").scrollIntoView({behavior: "smooth"});
  }
  function summary(){
    var g = 0, n = 0, rows = ""; S.P.exercises.forEach(function(e, i){ dictFill(); var r = S.res[e.id]; g += r.good; n += r.n; var pc = Math.round(100 * (e.long ? dictPct(r) : r.good / r.n));
      rows += '<div class="rc ' + (r.miss.length ? "b" : "g") + '" style="animation-delay:' + (0.4 + i * 0.08).toFixed(2) + 's"><span class="rn">' + (ICO[e.id.slice(-2)] || i + 1) + '</span><div><b>' + esc(e.name) + '</b><small style="color:#bcd0ff">' + (e.long ? pc + '% word accuracy · counts 15%' : r.good + ' of ' + r.n + ' · ' + pc + '%') + '</small></div><i>' + (r.miss.length ? "✖" : "✔") + '</i></div>'; });
    var pct = lisPct(), t = tier(pct), sp = "";
    S.fix = S.P.exercises.filter(function(e){ return S.res[e.id].miss.length; });   /* below 80%: fix rounds are compulsory; from 80% they are the optional road to 100% */
    var need80 = pct < 80;
    if (S.firstPct == null){ S.firstPct = pct; saveProg(); }
    flushLog("lis", {first: S.firstPct, fr: S.fixRound || 0, now: pct});
    if (pct >= 90) for (var q = 0; q < 34; q++) sp += '<i style="left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;animation-duration:' + (2.4 + Math.random() * 2).toFixed(2) + 's;background:' + ["#ffd23f", "#5df2d6", "#ff7ad9", "#7aa2ff", "#ff9f43"][q % 5] + ';width:' + (5 + Math.random() * 6).toFixed(1) + 'px;height:' + (8 + Math.random() * 10).toFixed(1) + 'px"></i>';
    var miss = S.fix.reduce(function(a, e){ return a + S.res[e.id].miss.length; }, 0), left80 = 0;
    page(top() + '<div class="fbk"><div class="spk">' + sp + '</div><small class="wu">WARM-UP FINISHED</small><div class="ring" style="--c:' + t[2] + ';--a:' + Math.round(3.6 * pct) + 'deg"><div><b>' + pct + '%</b><small>listening score</small></div></div><div class="verd" style="color:' + t[2] + '">' + t[1] + ' ' + t[0] + '</div></div>'
      + '<div class="gr g2 fr">' + rows + '</div>'
      + (S.fix.length && need80 ? '<div class="card warn" style="margin:14px 0 4px;text-align:center"><b>You need 80% to move on.</b> You are at ' + pct + '%. The dictation counts 15% of the score and each dictation passage needs 90% word accuracy to be won back. The fix rounds repeat until you get there.</div><button class="go fixgo" id="cfix">🛠 Start the fix round: ' + miss + ' item' + (miss > 1 ? "s" : "") + ' to win back →</button>' : S.fix.length ? '<button class="go fixgo" id="cfix" style="font-size:19px">🏆 Reach 100%: win back the last ' + miss + ' item' + (miss > 1 ? "s" : "") + ' →</button><button class="pill" id="cdone" style="margin-top:10px;width:100%;padding:14px">Continue to the reading part →</button><p class="sub" style="text-align:center;margin:8px 0 0">You passed with ' + pct + '%. The 100% round is your choice: perfect scores are what the best students bring home.</p>' : '<button class="go" id="cdone" style="margin-top:6px">Continue →</button>'));
    el("cb").onclick = hub;
    if (el("cfix")) el("cfix").onclick = function(){ S.fi = 0; S.fres = {}; S.fixRound = (S.fixRound || 0) + 1; saveProg(); flushLog("lis", {first: S.firstPct, fr: S.fixRound, now: pct}); fixEx(); };   /* every fix round has its own single play */
    if (el("cdone")) el("cdone").onclick = function(){ listeningDone(summary); };
  }
  function fixEx(){
    if (S.fi >= S.fix.length){ S.inFix = false; S.P.exercises.forEach(function(e){ var f = S.fres && S.fres[e.id]; if (f && f.ks && S.res[e.id]){ if (e.long && f.txt){ S.res[e.id].txt = S.res[e.id].txt || {}; Object.keys(f.txt).forEach(function(k){ S.res[e.id].txt[k] = f.txt[k]; }); if (f.pa){ S.res[e.id].pa = S.res[e.id].pa || {}; Object.keys(f.pa).forEach(function(k){ S.res[e.id].pa[k] = Math.max(S.res[e.id].pa[k] || 0, f.pa[k]); }); } } S.res[e.id].good += f.ks.length; S.res[e.id].miss = S.res[e.id].miss.filter(function(k){ return f.ks.indexOf(k) < 0; }); } }); S.fres = {}; saveProg(); return summary(); }
    S.inFix = true; var ex = S.fix[S.fi], miss = S.res[ex.id].miss, ml = Math.max.apply(null, miss.map(function(k){ return ex.items[k].length; })), gc = ex.long ? "" : ml <= 13 ? "g4" : ml <= 22 ? "g3" : "g2";
    var TX = (S.res[ex.id] && S.res[ex.id].txt) || {};
    var inputs = miss.map(function(k){ return ex.long ? '<div class="it"><span>' + (k + 1) + '</span><textarea class="a" data-k="' + k + '" spellcheck="false" autocomplete="off" autocapitalize="off">' + esc(TX[k] || "") + '</textarea></div>'
      : '<div class="it"><span>' + (k + 1) + '</span><input class="a" data-k="' + k + '" spellcheck="false" autocomplete="off" autocapitalize="off" style="max-width:' + Math.min(36, Math.max(8, ml + 4)) + 'ch"></div>'; }).join("");
    page(top("Exit") + '<div class="fxtag">🛠 FIX ROUND · ' + (S.fi + 1) + ' of ' + S.fix.length + '</div>' + stepperOf(S.fix, S.fi, function(e){ var r = S.fres && S.fres[e.id]; return r ? r.good + "/" + r.n : ""; }, true)
      + '<h2 style="margin:8px 0 0">' + esc(ex.id + " · " + ex.name) + '</h2>'
      + '<div class="ins fixc"><span class="ii">🎯</span><div><small>WIN THEM BACK</small><strong>' + (ex.long ? 'Your last version of the dictation is already in the box' + (miss.length > 1 ? 'es' : '') + '. Listen again and EDIT it: change only what does not match the recording. You do not start from zero. The answer stays hidden until you check.' : 'Listen once more and rewrite only the ' + miss.length + ' item' + (miss.length > 1 ? "s" : "") + ' you missed. The answers stay hidden until you check.') + '</strong></div></div>' + player(ex)
      + '<div id="cin" class="' + (gc ? "gr " + gc : "") + '">' + inputs + '</div><button class="go" id="cchk" style="margin-top:6px">Check my fixes</button><div id="cout"></div>');
    el("cb").onclick = function(){ stopAudio(); hub(); }; wirePlayer(ex);
    el("cchk").onclick = function(){
      stopAudio(); var rows = [], fixed = 0, ks = []; [].forEach.call(document.querySelectorAll("#cin .a"), function(x){ var k = +x.getAttribute("data-k"), j = judge(ex, k, x.value); if (j.ok){ fixed++; ks.push(k); } rows.push({k: k, said: x.value.trim(), ok: j.ok, pct: j.pct, pa: j.pa}); });
      S.fres = S.fres || {}; S.fres[ex.id] = {good: fixed, n: miss.length, ks: ks, txt: {}, pa: {}}; rows.forEach(function(r){ S.fres[ex.id].txt[r.k] = r.said; S.fres[ex.id].pa[r.k] = r.pa || 0; });
      el("cchk").remove(); el("cin").style.display = "none"; if (el("cpc")) el("cpc").remove(); el("cout").innerHTML = feedback(ex, rows, fixed, miss.length, "fixed") + '<button class="go" id="cnx" style="margin-top:14px">' + (S.fi + 1 < S.fix.length ? "Next fix →" : "Finish the fix round →") + '</button>';
      el("cnx").onclick = function(){ S.fi++; fixEx(); };
      el("cout").scrollIntoView && el("cout").scrollIntoView({behavior: "smooth"});
    };
  }
  /* ---------- four-stage listening (Units 2+): notes, answer from notes, exam, analysis ---------- */
  var STG = [["📝", "Take notes"], ["🧠", "Answer from notes"], ["⏱", "Exam"], ["🔎", "Analysis"]];
  function stgBar(n){ var mk = !!(S.P && S.P.mock), L3 = mk ? [STG[0], STG[2], STG[3]] : STG; if (mk && n) n = {1: 1, 3: 2, 4: 3}[n] || n; var h = '<div class="stp l4">'; L3.forEach(function(s, i){ h += (i ? '<u class="' + (i < n ? "f" : "") + '"></u>' : '') + '<div class="sn ' + (i + 1 < n ? "dn" : i + 1 === n ? "cu" : "") + '"><span class="sb">' + (i + 1 < n ? "✔" : s[0]) + '</span><small>' + s[1] + '</small><em>' + (i + 1 === n ? "you are here" : "") + '</em></div>'; }); return h + '</div>'; }
  function qn(ex){ return ex.kind === "grid" ? ex.groups.length * ex.cols.length : ex.qs.length; }
  function fnorm(s){ var t0 = String(s).toLowerCase().trim(); if (/^[a-z]$/.test(t0)) return t0; return String(s).toLowerCase().replace(/(\d)(st|nd|rd|th)\b/g, "$1").replace(/[^a-z0-9. ]/g, " ").replace(/\b(dollars?|per|a|day|the|of|from|until|to|and|all|whole|is|it)\b/g, " ").replace(/\s+/g, " ").trim(); }
  /* digital exam paper (practice test): the questions are the page itself; answers are typed or tapped in place */
  function paperHtml(ex){
    var h = '<div class="pp-paper">';
    ex.paper.forEach(function(b){
      if (b.t === "sec") h += '<div class="pp-sec">' + esc(b.x) + '</div>';
      else if (b.t === "ins") h += '<p class="pp-ins">' + esc(b.x) + '</p>';
      else if (b.t === "head") h += '<h4 class="pp-head">' + esc(b.x) + '</h4>';
      else if (b.t === "row"){
        if (b.n) h += '<div class="l4r fx pq pp-row" data-k="' + (b.n - 1) + '" data-m="0"><span class="pp-lab">' + esc(b.x) + '</span><b class="qn">' + b.n + '</b><input class="pp" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Answer ' + b.n + '"><input class="l4in" type="hidden"></div>';
        else h += '<div class="pp-row pp-st">' + esc(b.x) + '</div>';
      } else if (b.t === "q"){
        var parts = b.x.split("________"), t = "";
        parts.forEach(function(x, i){ t += esc(x) + (i < parts.length - 1 ? '<input class="pp pp-in" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Answer ' + b.n + (parts.length > 2 ? " part " + (i + 1) : "") + '">' : ""); });
        h += '<div class="l4r fx pq pp-q" data-k="' + (b.n - 1) + '" data-m="' + (b.m || 0) + '"><b class="qn">' + b.n + '</b><div class="pp-body"><div class="pp-qt">' + t + '</div>'
          + (b.o && b.o.length ? '<div class="pp-opts">' + b.o.map(function(o, i){ var L = String.fromCharCode(65 + i); return '<button type="button" class="pc" data-v="' + L + '"><i>' + L + '</i><span>' + esc(o) + '</span></button>'; }).join("") + '</div>' : '') + '</div><input class="l4in" type="hidden"></div>';
      }
    });
    return h + '</div>';
  }
  /* widgets: draw the answer controls of an exercise; read() gives the answers, mark() gives [{ok, said, right}] */
  function qWidget(ex, pre){
    var h = "", i;
    if (ex.paper) return paperHtml(ex);
    if (ex.kind === "tf"){
      h += '<div class="l4q">' + '<div class="l4ex"><b>Example</b><span>' + esc(ex.example.t) + '</span><i class="l4tf on">' + ex.example.a + '</i></div>';
      ex.qs.forEach(function(q, k){ h += '<div class="l4r" data-k="' + k + '"><b class="qn">' + (k + 1) + '</b><span class="qt">' + esc(q.t) + '</span><div class="l4t"><button type="button" class="l4tf" data-v="T">True</button><button type="button" class="l4tf" data-v="F">False</button></div></div>'; });
      return h + '</div>';
    }
    if (ex.kind === "grid"){
      var n = 0;
      ex.groups.forEach(function(g, gi){
        h += '<div class="l4g"><div class="l4gh">' + esc(g.title) + '<small>Tick one item for each person.</small></div><div class="l4gt"><div class="l4gr hd"><span></span>' + ex.cols.map(function(c, ci){ return '<b>' + esc(c) + ' <i>Q' + (gi * ex.cols.length + ci + 1) + '</i></b>'; }).join("") + '</div>';
        g.rows.forEach(function(r, ri){ h += '<div class="l4gr"><span>' + esc(r) + '</span>' + ex.cols.map(function(c, ci){ return '<button type="button" class="l4tk" data-g="' + gi + '" data-c="' + ci + '" data-r="' + ri + '" aria-label="' + esc(c + ": " + r) + '"></button>'; }).join("") + '</div>'; });
        h += '</div></div>';
      });
      return h;
    }
    h += '<div class="l4q">' + (ex.img ? '<div class="l4map"><img src="' + ex.img + '" alt="Map"></div>' : '') + '<div class="l4ex"><b>Example</b><span>' + esc(ex.example.l) + ': ' + (ex.example.s ? '<s>' + esc(ex.example.s) + '</s> → ' : '') + '<em>' + esc(ex.example.a) + '</em></span></div>' + (ex.example2 ? '<div class="l4ex"><b>Example</b><span>' + esc(ex.example2.l) + ': ' + esc(ex.example2.s) + ' → <em>✔ correct</em></span></div>' : '');
    ex.qs.forEach(function(q, k){ h += '<div class="l4r fx" data-k="' + k + '"><b class="qn">' + (k + 1) + '</b><span class="qt">' + esc(q.l) + (q.s ? ' <strong>' + esc(q.s) + '</strong>' : "") + '</span><div class="l4t">' + (q.nt ? '' : '<button type="button" class="l4ok">✔ correct</button>') + '<input class="a l4in" type="text" placeholder="' + (q.nt ? 'write your answer' : 'or write the correction') + '" spellcheck="false" autocomplete="off" autocapitalize="off"></div></div>'; });
    return h + '</div>';
  }
  function qWire(root, ex){
    [].forEach.call(root.querySelectorAll(".pq"), function(q){
      var hid = q.querySelector(".l4in"), ins = [].slice.call(q.querySelectorAll("input.pp")), cs = [].slice.call(q.querySelectorAll(".pc")), mx = +q.getAttribute("data-m") || 1, order = [];
      function sync(){ hid.value = cs.length ? cs.filter(function(c){ return c.classList.contains("on"); }).map(function(c){ return c.getAttribute("data-v"); }).sort().join(", ") : ins.map(function(i){ return i.value.trim(); }).filter(Boolean).join(" and "); q.classList.toggle("done", !!hid.value); }
      ins.forEach(function(i){ i.oninput = sync; });
      cs.forEach(function(c){ c.onclick = function(){
        var on = c.classList.contains("on"), v = c.getAttribute("data-v");
        if (on){ c.classList.remove("on"); order = order.filter(function(x){ return x !== v; }); }
        else { if (mx === 1){ cs.forEach(function(x){ x.classList.remove("on"); }); order = []; } c.classList.add("on"); order.push(v); if (order.length > mx){ var old = order.shift(); cs.forEach(function(x){ if (x.getAttribute("data-v") === old) x.classList.remove("on"); }); } }
        sync(); }; });
    });
    [].forEach.call(root.querySelectorAll(".l4tf[data-v]"), function(b){ b.onclick = function(){ var p = b.parentNode, was = b.getAttribute("data-sel") === "1"; [].forEach.call(p.querySelectorAll(".l4tf"), function(x){ x.removeAttribute("data-sel"); x.classList.remove("on"); }); if (!was){ b.setAttribute("data-sel", "1"); b.classList.add("on"); } }; });
    [].forEach.call(root.querySelectorAll(".l4tk"), function(b){ b.onclick = function(){ var g = b.getAttribute("data-g"), c = b.getAttribute("data-c"), was = b.classList.contains("on");
      [].forEach.call(root.querySelectorAll('.l4tk[data-g="' + g + '"][data-c="' + c + '"]'), function(x){ x.classList.remove("on"); }); if (!was) b.classList.add("on"); }; });
    [].forEach.call(root.querySelectorAll(".l4r.fx"), function(r){ var ok = r.querySelector(".l4ok"), inp = r.querySelector(".l4in"); if (!ok) return;
      ok.onclick = function(){ var on = !ok.classList.contains("on"); ok.classList.toggle("on", on); if (on) inp.value = ""; };
      inp.oninput = function(){ if (inp.value.trim()) ok.classList.remove("on"); }; });
  }
  function qRead(root, ex){
    var out = [];
    if (ex.kind === "tf"){ ex.qs.forEach(function(q, k){ var s = root.querySelector('.l4r[data-k="' + k + '"] .l4tf[data-sel="1"]'); out.push(s ? s.getAttribute("data-v") : ""); }); }
    else if (ex.kind === "grid"){ ex.groups.forEach(function(g, gi){ ex.cols.forEach(function(c, ci){ var s = root.querySelector('.l4tk[data-g="' + gi + '"][data-c="' + ci + '"].on'); out.push(s ? +s.getAttribute("data-r") : -1); }); }); }
    else { ex.qs.forEach(function(q, k){ var r = root.querySelector('.l4r[data-k="' + k + '"]'); out.push(r.querySelector(".l4ok") && r.querySelector(".l4ok").classList.contains("on") ? "tick" : r.querySelector(".l4in").value.trim()); }); }
    return out;
  }
  function qMark(ex, ans){
    var rows = [];
    if (ex.kind === "tf") ex.qs.forEach(function(q, k){ rows.push({n: k + 1, ok: ans[k] === q.a, said: ans[k] ? (ans[k] === "T" ? "True" : "False") : "", right: q.a === "T" ? "True" : "False", text: q.t, ev: q.ev}); });
    else if (ex.kind === "grid") ex.groups.forEach(function(g, gi){ ex.cols.forEach(function(c, ci){ var k = gi * ex.cols.length + ci, a = ans[k]; rows.push({n: k + 1, ok: a === g.ans[ci], said: a >= 0 ? g.rows[a] : "", right: g.rows[g.ans[ci]], text: c + ": " + g.title.replace(/^Which\s+/i, "").replace(/\?$/, ""), ev: g.ev[ci]}); }); });
    else ex.qs.forEach(function(q, k){ var a = ans[k], ok = false, right = q.a || "✔ correct (no change)";
      if (!q.a) ok = a === "tick"; else if (q.set){ if (a && a !== "tick"){ var L = String(a).toUpperCase().replace(/\bAND\b/g, " ").replace(/[^A-Z]/g, "").split("").filter(function(c, i, z){ return z.indexOf(c) === i; }).sort().join(""); ok = L === q.set.slice().sort().join(""); } } else if (a && a !== "tick"){ var f = " " + fnorm(a) + " "; ok = q.all ? q.all.every(function(x){ return f.indexOf(" " + fnorm(x) + " ") > -1; }) : (q.acc || []).some(function(x){ return f.indexOf(" " + fnorm(x) + " ") > -1 || (/\d/.test(x) && f.replace(/ /g, "").indexOf(fnorm(x).replace(/ /g, "")) > -1); }); }
      rows.push({n: k + 1, ok: ok, said: a === "tick" ? "✔ correct" : a, right: right, text: q.l + (q.s ? " (" + q.s + ")" : ""), ev: q.ev}); });
    return rows;
  }
  function l4Player(ex, lim, key){
    return '<div class="card" id="cpc"><div class="pl"><button class="go" id="cplay">▶ Play</button><div class="bar"><b id="cbar"></b></div><span id="ctm" class="sub">0:00</span></div><p class="sub" id="cplm" style="margin:8px 0 0"></p></div>';
  }
  function l4Wire(ex, lim, key, note){
    var tok = S.pgn, b = el("cplay"), bar = el("cbar"), tm = el("ctm"), m = el("cplm"); S.pl = S.pl || {}; var busy = false;
    function left(){ return lim === 0 ? 99 : lim - (S.pl[key] || 0); }
    function label(){ var l = left(); b.disabled = l <= 0 || busy; b.textContent = l <= 0 ? "✔ Played" : lim === 0 ? (S.pl[key] ? "▶ Play again" : "▶ Play") : S.pl[key] ? "▶ Play again (" + l + " left)" : "▶ Play (" + lim + (lim > 1 ? " plays" : " play") + ")"; m.textContent = note + (lim === 0 ? "" : ""); }
    label();
    b.onclick = function(){
      if (left() <= 0 || busy) return; busy = true; stopAudio(); var sn = S.stopN; S.pl[key] = (S.pl[key] || 0) + 1; b.disabled = true; b.textContent = "Loading…";
      audioUrl(ex).then(function(url){ if (tok !== S.pgn || sn !== S.stopN){ S.pl[key]--; return; } A = new Audio(url); b.textContent = "Playing… listen to the end";
        A.ontimeupdate = function(){ if (A && A.duration){ bar.style.width = (100 * A.currentTime / A.duration) + "%"; var t = Math.floor(A.currentTime); tm.textContent = Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); } };
        A.onended = function(){ busy = false; bar.style.width = "0"; label(); };
        A.onerror = function(){ busy = false; S.pl[key]--; label(); };
        var p = A.play(); if (p && p.catch) p.catch(function(){ busy = false; S.pl[key]--; label(); });
      }).catch(function(){ busy = false; S.pl[key]--; label(); });
    };
  }
  function startPart4(){
    page(top() + '<div class="hero"><h2>Loading Part ' + S.unit + '…</h2></div>'); el("cb").onclick = hub;
    Promise.all([getFile("c" + S.unit + "_part", "part" + S.unit + ".json").then(function(b){ return JSON.parse(new TextDecoder().decode(b)); }), wrTrack(), syncP()]).then(function(r){
      S.P = r[0]; S.dict = false; S.cur = "lis"; S.L = {stage: 1, ei: 0, notes: {}, a2: {}, a3: {}, track: r[1]}; S.res = {}; S.pl = {}; S.fix = []; if (!S.t0) S.t0 = Date.now();
      var sv = stDone("lis") ? null : loadProg4();
      if (sv && sv.L && sv.L.stage >= 1 && (sv.L.stage >= 4 || S.P.exercises[sv.L.ei || 0])){
        S.L = sv.L; S.L.track = r[1] || S.L.track; S.res = sv.res || {}; S.pl = sv.pl || {};
        Object.keys(S.pl).forEach(function(k){ if (k.charAt(0) === "x") delete S.pl[k]; });   /* an exam that was cut short gets its play back */
        S.fix = (sv.fix || []).map(function(id){ return S.P.exercises.filter(function(e){ return e.id === id; })[0]; }).filter(Boolean);
        var g = S.L.stage; if (S.L.drill) return l4DrillResume(sv.D); if (g === 1) return l4Notes(); if (g === 2) return l4Answer(); if (g === 3) return l4Exam(); return l4Analysis();
      }
      l4Intro();
    }).catch(function(){ page(top() + '<div class="card warn"><h2>This part is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }

  /* ---------- Full listening mock (Units 15-20): the exam itself runs in mockexam.js ---------- */
  var MOCKU = {14: 1, 15: 1, 16: 1, 17: 1, 18: 1, 19: 1, 20: 1};
  function mockKey(){ return "nnt_clsmock_" + ((O && O.name) || "") + "_" + S.unit; }
  function mockAudio(a){
    S.au = S.au || {}; if (S.au[a.fid]) return Promise.resolve(S.au[a.fid]);
    return getFile(a.fid, a.plain).then(function(b){ return (S.au[a.fid] = URL.createObjectURL(new Blob([b], {type: "audio/mpeg"}))); });
  }
  /* the finished result is kept on this phone AND on the server (the same place the other listening progress goes) the moment the exam ends, so a result can never be lost */
  function mockSave(res, st){
    var snap = {v: 5, mock: 1, res: res, retook: !!st.retook, ans: st.ans || {}, notes: st.notes || {}, at: Date.now()};
    try { localStorage.setItem(mockKey(), JSON.stringify(snap)); } catch (e) {}
    flushLog("lis", {prog4: snap});
  }
  /* the retake is closed the moment it is started or declined, so it can never be used twice */
  function mockRetake(){
    var sv = null; try { sv = JSON.parse(localStorage.getItem(mockKey()) || "null"); } catch (e) {}
    if (!sv) return; sv.retook = true; sv.at = Date.now();
    try { localStorage.setItem(mockKey(), JSON.stringify(sv)); } catch (e) {}
    flushLog("lis", {prog4: sv});
  }
  /* while the listening exam runs, the answers, the notes and the place reached are kept on this device and on the server, so a power cut brings the student back to the same recording with the same answers */
  function lmStore(d, now){
    d.sig = "lismock"; d.lm = 1; d.at = Date.now();
    try { localStorage.setItem(dKey("lis"), JSON.stringify(d)); } catch (e) {}
    if (now || !S.dsrv || Date.now() - S.dsrv > 8000){ S.dsrv = Date.now(); flushLog("lis", {draft: d}); }
  }
  function lmSave(st){ if (!st || (st.stage !== "exam" && st.stage !== "notes")) return; lmStore({stage: st.stage, part: st.part || 0, rec: st.rec || 0, ans: st.ans || {}, notes: st.notes || {}}); }
  function mockFinish(res){
    clearDrafts("lis"); S.lisAccMock = Math.round(100 * res.score / Math.max(1, res.total));
    flushLog("lis", {done: true, acc: S.lisAccMock, prog: null, prog4: null, draft: null});
    S.lisDone = S.lisDone || {}; S.lisDone[S.unit] = true; S.nextKind = "lis"; stageBreak("LISTENING DONE ✔", nextStage);
  }
  function startMock(){
    var u = S.unit;
    page(top() + '<div class="hero"><h2>Loading the listening mock…</h2></div>'); el("cb").onclick = hub;
    Promise.all([wrTrack(), syncP()]).then(function(r){
      var tr = r[0] === "ml" ? "ml" : "ie";
      return getFile("c" + u + "_m" + tr, "mock" + u + tr + ".json").then(function(b){ return JSON.parse(new TextDecoder().decode(b)); });
    }).then(function(D){
      if (!S.t0) S.t0 = Date.now();
      S.cur = "lis"; S.P = null; S.L = null;
      var sv = null; if (!stDone("lis")){ try { sv = JSON.parse(localStorage.getItem(mockKey()) || "null"); } catch (e) {} var b = S.prog4 && S.prog4[u]; if (b && b.mock && (!sv || (b.at || 0) > (sv.at || 0))) sv = b; }
      page(top() + '<div class="hero"><h2>Loading the listening mock…</h2></div>');   /* closes anything left open, then the mock takes the whole screen */
      S.cur = "lis";
      var box = document.createElement("div"); box.id = "mxroot"; box.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;overflow:auto;background:#fff;-webkit-overflow-scrolling:touch"; document.body.appendChild(box);
      var X = MockExam({root: box, track: D.track, unit: u, title: D.title, heading: D.heading, sub: D.sub, interval: 10, key: D.key, groups: D.groups, parts: D.parts,
        recordings: D.audio.map(function(a){ return {load: function(){ return mockAudio(a); }}; }),
        retake: true, onBack: function(){ hub(); }, onSave: lmSave, onDone: mockSave, onRetake: mockRetake, onExit: mockFinish});
      S.mx = X;
      var dr = stDone("lis") ? null : loadDraft("lis"); if (dr && !dr.lm) dr = null;
      if (sv && sv.res && sv.res.rows) X.showResult(sv.res, sv.retook); else if (dr && dr.at > Date.now() - 6 * 3600 * 1000) X.resumeListen(dr); else X.start();
    }).catch(function(){ page(top() + '<div class="card warn"><h2>This mock is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }

  /* ---------- Full reading mock (Units 14-20): the exam runs in mockexam.js ---------- */
  /* The result is kept on this phone AND on the server (the same "draft" place the old reading used) the moment the exam is handed in, so a result can never be lost.
     While the exam is running, the answers and the finishing time are kept too, so a power cut or a closed tab brings the student back to the same answers and the same clock. */
  var RM = {res: null, retook: false};
  function rmStore(d, now){
    d.sig = "rdmock"; d.rm = 1; d.at = Date.now();
    try { localStorage.setItem(dKey("read"), JSON.stringify(d)); } catch (e) {}
    if (now || !S.dsrv || Date.now() - S.dsrv > 8000){ S.dsrv = Date.now(); flushLog("read", {draft: d}); }
  }
  function rmSave(st){
    if (!st || st.stage !== "exam") return;
    rmStore({ans: st.ans || {}, endAt: st.endAt || 0, part: st.part || 0, res: RM.res, retook: RM.retook});
  }
  function rmDone(res, st){ RM.res = res; RM.retook = !!(st && st.retook); rmStore({ans: {}, endAt: 0, part: 0, res: res, retook: RM.retook}, true); }
  /* the retake is closed the moment it is started, so it can never be used twice */
  function rmRetake(){ RM.retook = true; rmStore({ans: {}, endAt: 0, part: 0, res: RM.res, retook: true}, true); }
  function rmFinish(res){
    clearDrafts("read"); S.rdAccMock = Math.round(100 * res.score / Math.max(1, res.total));
    flushLog("read", {done: true, acc: S.rdAccMock, draft: null});
    S.rdDone = S.rdDone || {}; S.rdDone[S.unit] = true; S.nextKind = "read"; stageBreak("READING DONE ✔", nextStage);
  }
  function startReadMock(){
    var u = S.unit;
    page(top() + '<div class="hero"><h2>Loading the reading mock…</h2></div>'); el("cb").onclick = hub; S.cur = "read";
    Promise.all([wrTrack(), syncP()]).then(function(r){
      var tr = r[0] === "ml" ? "ml" : "ie";
      return getFile("c" + u + "_r" + tr, "rmock" + u + tr + ".json").then(function(b){ return JSON.parse(new TextDecoder().decode(b)); });
    }).then(function(D){
      if (!S.t0) S.t0 = Date.now();
      S.cur = "read"; S.P = null; S.L = null; S.R = null; S.sig = null;
      var sv = stDone("read") ? null : loadDraft("read"); if (sv && !sv.rm) sv = null;
      page(top() + '<div class="hero"><h2>Loading the reading mock…</h2></div>');   /* closes anything left open, then the mock takes the whole screen */
      S.cur = "read"; S.sig = null;
      var box = document.createElement("div"); box.id = "mxroot"; box.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;overflow:auto;background:#fff;-webkit-overflow-scrolling:touch"; document.body.appendChild(box);
      RM = {res: (sv && sv.res) || null, retook: !!(sv && sv.retook)};
      var X = MockExam({root: box, kind: "read", track: D.track, unit: u, title: D.title, heading: D.heading, sub: D.sub, mins: D.mins, key: D.key, groups: D.groups, parts: D.parts,
        retake: true, onBack: function(){ hub(); }, onSave: rmSave, onDone: rmDone, onRetake: rmRetake, onExit: rmFinish});
      S.mx = X;
      if (sv && sv.endAt && sv.endAt > Date.now() - 6 * 3600 * 1000) X.resumeExam(sv.res, sv.retook, sv);
      else if (sv && sv.res && sv.res.rows) X.showResult(sv.res, sv.retook);
      else X.start();
    }).catch(function(){ page(top() + '<div class="card warn"><h2>This mock is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }
  /* ---------- Multilevel practice: 5 authentic Multi-level mock tests, all open from the start.
     Each test runs in order: listening (one recording, played once) -> reading (65 min) -> writing (60 min).
     Everything is kept on this phone under its own key; the unit saving code is not touched. ---------- */
  var MLW = null;
  function mlpKey(){ return "nnt_mlp_" + ((O && O.name) || ""); }
  function mlpLoad(){ try { var d = JSON.parse(localStorage.getItem(mlpKey()) || "{}"); return d && typeof d === "object" ? d : {}; } catch (e) { return {}; } }
  function mlpSave(d){ try { localStorage.setItem(mlpKey(), JSON.stringify(d)); } catch (e) {} }
  function mlpT(d, n){ d.t = d.t || {}; return (d.t[n] = d.t[n] || {}); }
  function mlpW(x){ return String(x || "").trim() ? String(x).trim().split(/\s+/).length : 0; }
  function mlpBest(t){ var b = 0; ((t.wr && t.wr.att) || []).forEach(function(a){ if (a.ai && a.ai.scores && a.ai.scores.total > b) b = a.ai.scores.total; }); return b; }
  function mlpLevel(s){ return s >= 65 ? "C1" : s >= 51 ? "B2" : s >= 36 ? "B1" : "A1–A2"; }
  function mlpMenu(){
    S.cur = null; var d = mlpLoad(), cards = "";
    for (var n = 1; n <= 5; n++){
      var t = (d.t && d.t[n]) || {}, lisOk = !!(t.lis && t.lis.res && t.lis.res.rows), rdOk = !!(t.rd && t.rd.res && t.rd.res.rows), wrOk = !!(t.wr && t.wr.att && t.wr.att.some(function(a){ return a.ai; }));
      function row(key, ico, name, ok, open, sc, lock){
        var st = ok ? '<b class="mlpd">✔ ' + sc + '</b>' : open ? '<b class="mlpo">' + ((t[key] && (t[key].draft || t[key].started || t[key].stage)) ? "Continue" : "Start") + ' →</b>' : '<b class="mlpl">🔒 ' + lock + '</b>';
        return '<button class="mlpr' + (open || ok ? "" : " off") + '" data-t="' + n + '" data-s="' + key + '"' + (open || ok ? "" : " disabled") + '><span>' + ico + '</span><i>' + name + '</i>' + st + '</button>';
      }
      var rdTot = rdOk ? t.rd.res.total : 35, lsTot = lisOk ? t.lis.res.total : 35;
      cards += '<div class="mlpc"><h3>Test ' + n + '</h3>'
        + row("lis", "🎧", "Listening", lisOk, true, lisOk ? t.lis.res.score + " / " + lsTot : "", "")
        + row("rd", "📖", "Reading", rdOk, lisOk, rdOk ? t.rd.res.score + " / " + rdTot : "", "Finish Listening first")
        + row("wr", "✍️", "Writing", wrOk, rdOk, wrOk ? mlpBest(t) + " / 75" : "", "Finish Reading first") + '</div>';
    }
    page(top("← Home") + '<div class="hero"><h2>Multilevel practice</h2><p class="sub">5 authentic Multi-level mock tests · all open · do each test in order: Listening, then Reading, then Writing</p></div><div class="mlpg">' + cards + '</div>');
    el("cb").onclick = home;
    [].forEach.call(document.querySelectorAll(".mlpr:not([disabled])"), function(b){ b.onclick = function(){ var n = +b.getAttribute("data-t"), s = b.getAttribute("data-s"); if (s === "lis") mlpLis(n); else if (s === "rd") mlpRd(n); else mlpWr(n); }; });
  }
  function mlpAudio(n){
    S.au = S.au || {}; S.aup = S.aup || {}; S.apg = S.apg || {}; var k = "mp" + n + "_a";
    if (S.au[k]) return Promise.resolve(S.au[k]);
    if (S.aup[k]) return S.aup[k];
    S.apg[k] = 0;
    S.aup[k] = getFile(k, "mp" + n + ".mp3", function(p){ S.apg[k] = p; }).then(function(b){ S.apg[k] = 100; return (S.au[k] = URL.createObjectURL(new Blob([b], {type: "audio/mpeg"}))); }).catch(function(e){ S.aup[k] = null; S.apg[k] = -2; throw e; });
    return S.aup[k];
  }
  /* a small badge so students can SEE the recording loading (it is a big file), with a retry if it fails */
  function mlpAudioBadge(n, box){
    var b = document.createElement("div"); b.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9500;background:#0b1f4d;color:#fff;padding:9px 18px;border-radius:22px;font:700 14px/1.3 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.3);max-width:92%;text-align:center";
    box.appendChild(b); var k = "mp" + n + "_a", iv = null;
    function go(){ mlpAudio(n).then(function(){ b.textContent = "✔ Audio is ready"; b.style.background = "#0b7a66"; clearInterval(iv); setTimeout(function(){ if (b.parentNode) b.parentNode.removeChild(b); }, 4000); }, function(){ clearInterval(iv); b.style.background = "#b42318"; b.style.cursor = "pointer"; b.textContent = "Audio could not load. Tap here to try again."; b.onclick = function(){ b.style.cursor = ""; b.onclick = null; b.style.background = "#0b1f4d"; b.textContent = "Loading the audio…"; tick(); go(); }; }); }
    function tick(){ clearInterval(iv); iv = setInterval(function(){ var p = (S.apg || {})[k]; if (p > 0) b.textContent = "Loading the audio… " + p + "%  (please wait, the recording is long)"; else if (p === -1) b.textContent = "Loading the audio… (please wait)"; }, 400); }
    b.textContent = "Loading the audio… (please wait, the recording is long)"; tick(); go();
  }
  function mlpJson(fid, plain){ return getFile(fid, plain).then(function(b){ return JSON.parse(new TextDecoder().decode(b)); }); }
  function mlpBox(){ var box = document.createElement("div"); box.id = "mxroot"; box.style.cssText = "position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;overflow:auto;background:#fff;-webkit-overflow-scrolling:touch"; document.body.appendChild(box); return box; }
  function mlpFail(){ page(top("← Tests") + '<div class="card warn"><h2>This test is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = mlpMenu; }
  function mlpLis(n){
    page(top("← Tests") + '<div class="hero"><h2>Loading the listening test…</h2></div>'); el("cb").onclick = mlpMenu;
    mlpJson("mp" + n + "_l", "mp" + n + "l.json").then(function(D){
      var t0 = (mlpT(mlpLoad(), n).lis) || {};
      page(top() + '<div class="hero"><h2>Loading the listening test…</h2></div>');
      var box = mlpBox();
      var X = MockExam({root: box, track: "ml", single: true, notesStage: false, endCheck: 300, stLabel: "Multilevel practice · Test " + n, unit: n, title: "Test " + n, heading: "Multilevel practice · Test " + n + " · Listening", sub: "Six parts · 35 questions · one recording · played once", interval: 10, key: D.key, groups: [], parts: D.parts,
        recordings: [{load: function(){ return mlpAudio(n); }}], retake: true, onBack: function(){ mlpMenu(); },
        onDone: function(res, st){ var d = mlpLoad(), t = mlpT(d, n); t.lis = {res: res, retook: !!(st && st.retook), at: Date.now()}; mlpSave(d); },
        onRetake: function(){ var d = mlpLoad(), t = mlpT(d, n); if (t.lis){ t.lis.retook = true; mlpSave(d); } },
        onExit: function(){ mlpMenu(); }});
      S.mx = X;
      if (t0.res && t0.res.rows) X.showResult(t0.res, t0.retook); else { mlpAudioBadge(n, box); X.start(); }
    }).catch(mlpFail);
  }
  function mlpRd(n){
    page(top("← Tests") + '<div class="hero"><h2>Loading the reading test…</h2></div>'); el("cb").onclick = mlpMenu;
    mlpJson("mp" + n + "_r", "mp" + n + "r.json").then(function(D){
      var sv = (mlpT(mlpLoad(), n).rd) || {};
      page(top() + '<div class="hero"><h2>Loading the reading test…</h2></div>');
      var box = mlpBox();
      function put(f){ var d = mlpLoad(), t = mlpT(d, n); t.rd = t.rd || {}; f(t.rd); mlpSave(d); }
      var X = MockExam({root: box, kind: "read", track: "ml", unit: n, stLabel: "Multilevel practice · Test " + n, title: "Test " + n, heading: "Multilevel practice · Test " + n + " · Reading", sub: "Five parts · 35 questions · 65 minutes", mins: 65, key: D.key, groups: [], parts: D.parts, retake: true, onBack: function(){ mlpMenu(); },
        onSave: function(st){ if (!st || st.stage !== "exam") return; put(function(r){ r.draft = {ans: st.ans || {}, endAt: st.endAt || 0, part: st.part || 0}; r.started = true; }); },
        onDone: function(res, st){ put(function(r){ r.res = res; r.retook = !!(st && st.retook); r.draft = null; }); },
        onRetake: function(){ put(function(r){ r.retook = true; r.draft = null; }); },
        onExit: function(){ mlpMenu(); }});
      S.mx = X;
      var dr = sv.draft;
      if (dr && dr.endAt && dr.endAt > Date.now() - 6 * 3600 * 1000 && !(sv.res && sv.res.rows && !dr.ans)) X.resumeExam(sv.res || null, !!sv.retook, dr);
      else if (sv.res && sv.res.rows) X.showResult(sv.res, sv.retook);
      else X.start();
    }).catch(mlpFail);
  }
  /* ----- writing: Part 1 (Task 1.1 + 1.2), then Part 2, 60 minutes in all, then marks, feedback and ONE optional rewrite ----- */
  var MLWL = {a11: [30, 70, "about 50 words"], a12: [100, 170, "120–150 words"], a2: [160, 230, "180–200 words"]};
  function mlpJoin(a){ return "TASK 1.1:\n" + (a.a11 || "") + "\n\nTASK 1.2:\n" + (a.a12 || "") + "\n\nPART 2:\n" + (a.a2 || ""); }
  function mlpWState(n, f){ var d = mlpLoad(), t = mlpT(d, n); t.wr = t.wr || {}; if (f) f(t.wr); mlpSave(d); return t.wr; }
  function mlpWr(n){
    page(top("← Tests") + '<div class="hero"><h2>Loading the writing test…</h2></div>'); el("cb").onclick = mlpMenu;
    (MLW ? Promise.resolve(MLW) : mlpJson("mp_w", "mpw.json").then(function(j){ return (MLW = j); })).then(function(J){
      var W = J.tests[n - 1], w = mlpWState(n);
      if (!W) return mlpFail();
      if (w.att && w.att.some(function(a){ return a.ai; })) return mlpFb(n, W);
      if (w.stage === "mark" && w.a) return mlpMark(n, W, w.a, null);
      if (w.stage === "p1" || w.stage === "p2") return mlpEdit(n, W);
      mlpWIntro(n, W);
    }).catch(mlpFail);
  }
  function mlpWIntro(n, W){
    page(top("← Tests") + '<div class="hero"><h2>✍️ Writing · Test ' + n + '</h2><p class="sub">60 minutes · Part 1 (two tasks) then Part 2</p></div>'
      + '<div class="gr g2 fr l4how"><div class="rc g"><span class="rn">1</span><div><b>Part 1</b><small>Task 1.1 is a short message to a friend (about 50 words). Task 1.2 is a letter to the organiser (120–150 words). Write both on the same page.</small></div></div>'
      + '<div class="rc g"><span class="rn">2</span><div><b>Next part</b><small>When you press <b>Next part</b>, Part 1 closes and you cannot go back. Part 2 is a blog post, article or forum post (180–200 words).</small></div></div>'
      + '<div class="rc g"><span class="rn">3</span><div><b>Mark and feedback</b><small>You have <b>60 minutes</b> for everything. After Part 2 you get your mark out of 75, a clear plan to improve, and you may rewrite once.</small></div></div></div>'
      + '<div class="rbar" style="margin-top:14px"><button class="go" id="wgo">Start writing →</button></div>');
    el("cb").onclick = mlpMenu;
    el("wgo").onclick = function(){ mlpWState(n, function(w){ w.stage = "p1"; w.endAt = Date.now() + 3600 * 1000; w.a = {a11: "", a12: "", a2: ""}; w.att = w.att || []; }); mlpEdit(n, W); };
  }
  function mlpCnt(id, k, v){ var c = mlpW(v), L = MLWL[k]; var e = el(id); if (!e) return; e.textContent = c + " word" + (c === 1 ? "" : "s") + " · " + L[2]; e.className = "mlwc" + (c >= L[0] && c <= L[1] ? " ok" : ""); }
  function mlpEdit(n, W, rewrite){
    var w = mlpWState(n), st = rewrite ? "rw" : w.stage, a = rewrite ? rewrite : w.a;
    var left = rewrite ? W.h1 + W.h2 : st === "p1" ? W.h1 : W.h2;
    var right = st === "p2" ? '<div class="wrh">Part 2 · ' + MLWL.a2[2] + '</div><textarea id="wt3" class="wrta mlta" style="height:380px" spellcheck="false" autocomplete="off" placeholder="Write Part 2 here…"></textarea><div class="mlwc" id="wc3"></div>'
      : '<div class="wrh">' + (rewrite ? "Your rewrite · " : "") + 'Task 1.1 · ' + MLWL.a11[2] + '</div><textarea id="wt1" class="wrta mlta" style="height:130px" spellcheck="false" autocomplete="off" placeholder="Write Task 1.1 here…"></textarea><div class="mlwc" id="wc1"></div>'
      + '<div class="wrh" style="margin-top:14px">Task 1.2 · ' + MLWL.a12[2] + '</div><textarea id="wt2" class="wrta mlta" style="height:250px" spellcheck="false" autocomplete="off" placeholder="Write Task 1.2 here…"></textarea><div class="mlwc" id="wc2"></div>'
      + (rewrite ? '<div class="wrh" style="margin-top:14px">Part 2 · ' + MLWL.a2[2] + '</div><textarea id="wt3" class="wrta mlta" style="height:380px" spellcheck="false" autocomplete="off"></textarea><div class="mlwc" id="wc3"></div>' : "");
    var bar = rewrite ? '<button class="go" id="wsub" disabled>Check my rewrite</button><small id="whint"></small>'
      : st === "p1" ? '<button class="go" id="wnext">Next part →</button><small id="whint">Part 1 closes when you press Next part. You cannot come back to it.</small>'
      : '<button class="go" id="wsub">Submit my writing</button><small id="whint"></small>';
    page(top("← Tests") + '<div class="rdh"><h2>✍️ Writing · Test ' + n + (rewrite ? " · rewrite" : st === "p1" ? " · Part 1" : " · Part 2") + '</h2>' + hlTip() + (rewrite ? "" : '<div class="rtm" id="rtm">⏱</div>') + '</div>'
      + '<div class="rsp"><div class="rpn hlz" id="rdp">' + left + '</div><div class="rpn q" id="rdq">' + right + '</div></div><div class="rbar rbfix" style="max-width:none">' + bar + '</div>');
    wide(true);
    var tas = {a11: el("wt1"), a12: el("wt2"), a2: el("wt3")}, cn = {a11: "wc1", a12: "wc2", a2: "wc3"}, tm = null;
    Object.keys(tas).forEach(function(k){ var ta = tas[k]; if (!ta) return; ta.value = a[k] || ""; ta.onpaste = function(e){ e.preventDefault(); }; ta.ondrop = function(e){ e.preventDefault(); }; ta.oncontextmenu = function(e){ e.preventDefault(); }; noPaste(ta);
      ta.oninput = function(){ a[k] = ta.value; mlpCnt(cn[k], k, ta.value); if (rewrite) chk(); else { clearTimeout(tm); tm = setTimeout(function(){ mlpWState(n, function(x){ x.a = a; }); }, 300); } }; mlpCnt(cn[k], k, ta.value); });
    function total(){ return mlpW(a.a11) + mlpW(a.a12) + mlpW(a.a2); }
    function chk(){ var b = el("wsub"); if (!b) return; var same = rewrite && mlpJoin(a) === mlpJoin(rewrite.__orig || {}); b.disabled = total() < 40 || !!MLP_BUSY; }
    el("cb").onclick = function(){ if (S.bt) clearInterval(S.bt); wide(false); mlpWState(n, function(x){ if (!rewrite) x.a = a; }); mlpMenu(); };
    if (!rewrite){
      function tk(){ var e = el("rtm"); if (!e){ clearInterval(S.bt); return; } var l = Math.round((w.endAt - Date.now()) / 1000); e.textContent = "⏱ " + mmss(Math.max(0, l)); e.classList.toggle("late", l <= 300); if (l <= 0){ clearInterval(S.bt); wide(false); mlpSubmit(n, W, a, true); } }
      tk(); S.bt = setInterval(tk, 500);
    }
    if (el("wnext")){ var armed = false; el("wnext").onclick = function(){ if (!armed){ armed = true; el("wnext").textContent = "Sure? Press again to continue"; el("whint").textContent = "You will not be able to change Part 1 after this."; setTimeout(function(){ armed = false; if (el("wnext")) el("wnext").textContent = "Next part →"; }, 6000); return; }
      mlpWState(n, function(x){ x.stage = "p2"; x.a = a; }); wide(false); mlpEdit(n, W); }; }
    if (el("wsub")) el("wsub").onclick = function(){ if (S.bt) clearInterval(S.bt); wide(false); if (rewrite) mlpMark(n, W, a, rewrite.__prev); else mlpSubmit(n, W, a, false); };
    if (rewrite) chk(); else if (el("wsub")){ var tt = function(){ el("wsub").disabled = total() < 40 && (w.endAt - Date.now()) > 0; }; tas.a2.addEventListener("input", tt); tt(); }
    (tas.a11 || tas.a2).focus();
  }
  var MLP_BUSY = false;
  function mlpSubmit(n, W, a, forced){
    if (S.bt) clearInterval(S.bt);
    mlpWState(n, function(x){ x.a = a; x.stage = "mark"; });
    if (mlpJoin(a).replace(/TASK 1\.1:|TASK 1\.2:|PART 2:/g, "").trim().length < 20){ var d = mlpLoad(), t = mlpT(d, n); t.wr.att = [{a: a, ai: {scores: {ta: 0, cc: 0, gr: 0, lr: 0, total: 0}, good: [], fix: [], coach: {TA: ["You did not write enough to be marked. Next time write all three texts."], CC: [], GR: [], LR: []}, next: "Write all three texts."}}]; t.wr.stage = "fb"; mlpSave(d); return mlpFb(n, W); }
    mlpMark(n, W, a, null);
  }
  function mlpAiCall(n, W, a, prev, hist){
    var P = window.PORTAL; if (!P || !O || !O.tok || !window.AbortController) return Promise.resolve(null);
    var ctl = new AbortController(), t = setTimeout(function(){ ctl.abort(); }, 95000);
    return fetch(P.URL + "/functions/v1/essay-check", {method: "POST", signal: ctl.signal, headers: {"Content-Type": "application/json", "apikey": P.KEY},
      body: JSON.stringify({tok: O.tok, u: "mlp" + n, track: "ml", kind: "mltest", tasks: W.tasks, topic: W.tasks.slice(0, 400), text: mlpJoin(a), units: [], prev: prev ? {text: mlpJoin(prev.a), scores: prev.ai.scores, nraw: prev.ai.nraw} : null, hist: hist})})
      .then(function(r){ return r.json(); }).then(function(j){ clearTimeout(t); if (j && j.err === "wait") return {wait: j.wait || 60}; return j && j.ok && j.scores && !j.junk ? j : null; }).catch(function(){ clearTimeout(t); return null; });
  }
  function mlpMark(n, W, a, prev){
    MLP_BUSY = true;
    page(top("← Tests") + '<div class="hero"><h2>Marking your writing…</h2><p class="sub">This takes a minute or two. Please stay on this page. Your texts are saved.</p></div>'); el("cb").onclick = function(){ MLP_BUSY = false; mlpMenu(); };
    var hist = []; (((mlpT(mlpLoad(), n).wr || {}).att) || []).forEach(function(x){ ((x.ai && x.ai.fix) || []).forEach(function(f){ if (f && f.bad && f.fix) hist.push({bad: f.bad, fix: f.fix}); }); });
    mlpAiCall(n, W, a, prev, hist.slice(-40)).then(function(ai){
      MLP_BUSY = false;
      if (ai && ai.wait){ return mlpWait(n, W, a, prev, ai.wait); }
      if (!ai){ page(top("← Tests") + '<div class="card warn"><h2>The marker did not answer</h2><p>Nothing is lost: your texts are saved. Press the button to try again.</p><div class="rbar"><button class="go" id="mrt">Try again</button></div></div>'); el("cb").onclick = mlpMenu; el("mrt").onclick = function(){ mlpMark(n, W, a, prev); }; return; }
      var d = mlpLoad(), t = mlpT(d, n); t.wr = t.wr || {}; t.wr.att = t.wr.att || []; t.wr.att.push({a: a, ai: ai, at: Date.now()}); t.wr.stage = "fb"; mlpSave(d); mlpFb(n, W);
    });
  }
  function mlpWait(n, W, a, prev, sec){
    var until = Date.now() + sec * 1000;
    page(top("← Tests") + '<div class="card warn"><h2>⏳ Your rewrite can be checked in <span id="mwt">' + mmss(sec) + '</span></h2><p>Use this time to read the feedback again and polish your texts. Your texts are saved.</p><div class="rbar"><button class="go" id="mrt" disabled>Check my rewrite</button></div></div>'); el("cb").onclick = function(){ if (S.bt) clearInterval(S.bt); mlpMenu(); };
    if (S.bt) clearInterval(S.bt); S.bt = setInterval(function(){ var l = Math.round((until - Date.now()) / 1000); if (!el("mwt")){ clearInterval(S.bt); return; } el("mwt").textContent = mmss(Math.max(0, l)); if (l <= 0){ clearInterval(S.bt); el("mrt").disabled = false; } }, 500);
    el("mrt").onclick = function(){ mlpMark(n, W, a, prev); };
  }
  function mlpFb(n, W){
    var d = mlpLoad(), t = mlpT(d, n), att = (t.wr && t.wr.att) || [], best = null; att.forEach(function(x){ if (x.ai && (!best || x.ai.scores.total >= best.ai.scores.total)) best = x; });
    if (!best) return mlpWr(n);
    var ai = best.ai, s = ai.scores, a = best.a, tot = s.total, col = tot >= 65 ? "#12805c" : tot >= 51 ? "#3e63d8" : tot >= 36 ? "#d98e04" : "#c62828";
    var crit = [["Task achievement", s.ta, 19], ["Coherence and cohesion", s.cc, 19], ["Grammar", s.gr, 19], ["Vocabulary", s.lr, 18]].map(function(c){ return '<div class="mlcr"><span>' + c[0] + '</span><i><u style="width:' + Math.round(100 * c[1] / c[2]) + '%"></u></i><b>' + c[1] + ' / ' + c[2] + '</b></div>'; }).join("");
    var cc = ai.coach || {}, coach = ["TA", "CC", "GR", "LR"].map(function(k, i){ var L = (cc[k] || []); if (!L.length) return ""; return '<div class="mlcc"><h4>' + ["Task achievement", "Coherence and cohesion", "Grammar", "Vocabulary"][i] + '</h4><ul>' + L.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>'; }).join("");
    var fixes = (ai.fix || []).map(function(f){ var wh = a.a11 && a.a11.indexOf(f.bad) > -1 ? "Task 1.1" : a.a12 && a.a12.indexOf(f.bad) > -1 ? "Task 1.2" : a.a2 && a.a2.indexOf(f.bad) > -1 ? "Part 2" : ""; return '<div class="mlfx"><small>' + wh + '</small><div><u class="err">' + esc(f.bad) + '</u> → <span class="okfx">' + esc(f.fix) + '</span></div>' + (f.why ? '<p>' + esc(f.why) + '</p>' : "") + '</div>'; }).join("");
    var canRw = att.length < 2, tm = att.length >= 2;
    page(top("← Tests") + '<div class="hero"><h2>✍️ Your writing result · Test ' + n + '</h2></div><div class="wrap mlfb">'
      + '<div class="ring" style="--c:' + col + ';--a:' + (3.6 * Math.round(100 * tot / 75)) + 'deg"><div><b>' + tot + '</b><small>of 75</small></div></div><p class="mlcen"><b>Level: ' + mlpLevel(tot) + '</b>' + (tot >= 51 ? " · you reached the B2 target (51)" : " · the B2 target is 51") + '</p>'
      + '<div class="mlcrs">' + crit + '</div>'
      + (ai.good && ai.good.length ? '<div class="mlcc good"><h4>What you did well</h4><ul>' + ai.good.map(function(x){ return "<li>" + esc(x) + "</li>"; }).join("") + '</ul></div>' : "")
      + (ai.next ? '<div class="mlcc nx"><h4>Your most useful next step</h4><p>' + esc(ai.next) + '</p></div>' : "")
      + coach + (fixes ? '<div class="mlcc"><h4>Your mistakes</h4>' + fixes + '</div>' : "")
      + '<div class="rbar" style="margin-top:16px;justify-content:center;gap:12px;flex-wrap:wrap">'
      + (canRw ? '<p class="mlcen" style="width:100%;margin:0;padding:10px 14px;border-radius:12px;background:#e8f7ee;border:2px solid #2fa365;color:#0b5d33;font-weight:700">✅ You do NOT have to rewrite. You can skip it: read your mistakes, note them in your notebook or take a photo, then press the button below to go back.</p><button class="go" id="mrw">✍️ Rewrite and improve (optional · one chance)</button>' : '<span class="mlcen">The rewrite is used. Your best mark is kept.</span>')
      + '<button class="go" id="mdone" style="background:#0f1c4d">Back to the tests</button></div></div>');
    el("cb").onclick = mlpMenu; el("mdone").onclick = mlpMenu;
    if (el("mrw")) el("mrw").onclick = function(){ var rw = {a11: a.a11, a12: a.a12, a2: a.a2}; Object.defineProperty(rw, "__orig", {value: a, enumerable: false}); Object.defineProperty(rw, "__prev", {value: best, enumerable: false}); mlpEdit(n, W, rw); };
  }
  function l4Intro(){
    var P = S.P, ie = S.L.track === "ie";
    if (P.mock){ page(top() + '<div class="hero"><h2>Listening · Practice test</h2><p class="sub">' + esc(P.title) + ' · one recording · about 60 minutes</p></div>' + stgBar(0) + '<div class="gr g2 fr l4how"><div class="rc g"><span class="rn">1</span><div><b>Take notes</b><small style="color:#bcd0ff">Sound only. Play the WHOLE recording as often as you like and write down names, numbers, dates, choices and reasons. You cannot see the questions yet.</small></div></div><div class="rc g"><span class="rn">2</span><div><b>Exam</b><small style="color:#bcd0ff">The test is on the screen like a real computer-based exam: type in the blanks and tap the letters right on the paper. The recording plays ONCE, no pausing, no rewinding.</small></div></div><div class="rc g"><span class="rn">3</span><div><b>Analysis</b><small style="color:#bcd0ff">See every mistake with the exact sentence you missed, read the script, and win your mistakes back.</small></div></div></div><button class="go" id="l4go" style="margin-top:8px">Start: take notes →</button>'); el("cb").onclick = hub; el("l4go").onclick = function(){ S.L.stage = 1; S.L.ei = 0; l4Notes(); }; return; }
    page(top() + '<div class="hero"><h2>Listening · Part ' + S.unit + '</h2><p class="sub">' + esc(P.title) + ' · ' + P.exercises.length + ' recordings · about 60 minutes</p></div>' + stgBar(0)
      + '<div class="gr g2 fr l4how">'
      + '<div class="rc g"><span class="rn">1</span><div><b>Take notes</b><small style="color:#bcd0ff">Sound only. Play each recording as often as you like and write down names, numbers, dates, choices and reasons. You cannot see the questions yet.</small></div></div>'
      + '<div class="rc g"><span class="rn">2</span><div><b>Answer from your notes</b><small style="color:#bcd0ff">No audio. The questions appear and you answer using only your own notes.</small></div></div>'
      + '<div class="rc g"><span class="rn">3</span><div><b>Exam</b><small style="color:#bcd0ff">Real exam conditions: each recording plays ' + (ie ? "ONCE only" : "up to TWICE") + '. Answer while you listen.</small></div></div>'
      + '<div class="rc g"><span class="rn">4</span><div><b>Analysis</b><small style="color:#bcd0ff">See every mistake with the exact sentence you missed, read the script, and win your mistakes back.</small></div></div></div>'
      + '<button class="go" id="l4go" style="margin-top:8px">Start stage 1 →</button>');
    el("cb").onclick = hub; el("l4go").onclick = function(){ S.L.stage = 1; S.L.ei = 0; l4Notes(); };
  }
  function l4Head(){ var ex = S.P.exercises[S.L.ei]; setTimeout(saveProg4, 0); return top("Exit") + stgBar(S.L.stage) + '<div class="l4ph">Stage ' + (S.P.mock ? {1: 1, 3: 2, 4: 3}[S.L.stage] : S.L.stage) + ' of ' + (S.P.mock ? 3 : 4) + ' · recording ' + (S.L.ei + 1) + ' of ' + S.P.exercises.length + '</div><h2 style="margin:4px 0 0">' + esc(ex.id + " · " + ex.name) + '</h2>'; }
  /* what the student has typed or ticked so far in an unsubmitted exercise is kept (this phone + server) and put back after a power cut */
  function domSnap(root){
    var on = [], sel = [];
    [].forEach.call(root.querySelectorAll("button"), function(b, i){ if (b.classList.contains("on")) on.push(i); if (b.getAttribute("data-sel") === "1") sel.push(i); });
    return {i: [].map.call(root.querySelectorAll("input,textarea"), function(x){ return x.value; }), on: on, sel: sel};
  }
  function domFill(root, d){
    if (!d) return;
    [].forEach.call(root.querySelectorAll("input,textarea"), function(x, i){ if (d.i && d.i[i] != null) x.value = d.i[i]; });
    var bs = root.querySelectorAll("button");
    (d.on || []).forEach(function(i){ if (bs[i]) bs[i].classList.add("on"); }); (d.sel || []).forEach(function(i){ if (bs[i]){ bs[i].classList.add("on"); bs[i].setAttribute("data-sel", "1"); } });
    [].forEach.call(root.querySelectorAll(".pq"), function(q){ var h = q.querySelector(".l4in"); if (h && h.value) q.classList.add("done"); });
  }
  function keepAnswers(root, st, ex){
    var L = S.L; if (L.cur && L.cur.st === st && L.cur.id === ex.id) domFill(root, L.cur.d);
    function go(){ if (S.cur !== "lis" || !el("l4a") || el("l4a") !== root) return; L.cur = {st: st, id: ex.id, d: domSnap(root)}; saveProg4(); }
    ["input", "click"].forEach(function(ev){ root.addEventListener(ev, function(){ clearTimeout(S.atm); S.atm = setTimeout(go, 500); }); });
    root.addEventListener("focusout", function(){ clearTimeout(S.atm); go(); });
  }
  function wc(s){ return (s.trim().match(/\S+/g) || []).length; }
  /* at least half of the questions must have an answer before a stage can be submitted */
  function l4Effort(ans, mid){
    if (O.nofloor) return true; var n = ans.length, f = ans.filter(function(x){ return x !== "" && x !== -1 && x != null; }).length, need = Math.ceil(n / 2);
    if (f >= need) return true;
    var m = mid && el(mid) || document.querySelector(".l4bar .wrm") || el("cout"); if (m){ m.innerHTML = '<b style="color:#c1121f">Answer at least ' + need + ' of the ' + n + ' questions first (you have ' + f + '). A guess is fine, a blank is not.</b>'; }
    return false;
  }
  function l4Notes(){
    var ex = S.P.exercises[S.L.ei], L = S.L;
    page(l4Head() + '<div class="ins hlz"><span class="ii">📝</span><div><small>STAGE 1 · TAKE NOTES</small><strong>' + esc(ex.intro) + (S.P.mock ? '' : ' Listen and write down everything useful. The questions come later.') + '</strong></div></div>'
      + l4Player(ex) + (ex.img && /map|plan/i.test(ex.name || "") ? '<div class="l4map"><img src="' + ex.img + '" alt="Map"></div>' : '') + '<textarea id="l4n" class="wrta l4na" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="Type your notes here. Names, numbers, dates, prices, who said what, what changed…">' + esc(L.notes[ex.id] || "") + '</textarea>'
      + '<div class="l4bar"><span id="l4wc" class="wrm"></span><button class="go" id="l4nx" disabled>' + (L.ei + 1 < S.P.exercises.length ? "Next recording →" : S.P.mock ? "Go to the exam →" : "Go to stage 2 →") + '</button></div>');
    el("cb").onclick = function(){ stopAudio(); hub(); };
    l4Wire(ex, 0, "n" + ex.id, "Play it as many times as you need. You cannot skip ahead or rewind: that is the exam skill.");
    var ta = el("l4n"), nx = el("l4nx"), c = el("l4wc");
    function up(){ L.notes[ex.id] = ta.value; var w = wc(ta.value); c.innerHTML = '<b>' + w + '</b> / ' + ex.min + ' words at least'; nx.disabled = w < ex.min && !O.nofloor; c.classList.toggle("ok", w >= ex.min); }
    ta.oninput = function(){ up(); clearTimeout(S.ntm); S.ntm = setTimeout(saveProg4, 400); }; up(); ta.focus();
    window.addEventListener("pagehide", function(){ try { if (S.cur === "lis" && !S.dict) saveProg4(); } catch (e) {} });
    nx.onclick = function(){ stopAudio(); L.ei++; if (L.ei < S.P.exercises.length) l4Notes(); else if (S.P.mock){ L.stage = 3; L.ei = 0; l4Exam(); } else { L.stage = 2; L.ei = 0; l4Answer(); } };
  }
  function l4Answer(){
    var ex = S.P.exercises[S.L.ei], L = S.L;
    page(l4Head() + '<div class="ins hlz"><span class="ii">🧠</span><div><small>STAGE 2 · ANSWER FROM YOUR NOTES</small><strong>No audio now. Use only your own notes to answer. You will not see the correct answers yet.</strong></div></div>'
      + '<div class="l4two"><div class="l4notes"><h3>Your notes</h3><div class="l4nt">' + esc(L.notes[ex.id] || "").replace(/\n/g, "<br>") + '</div></div><div class="l4ans" id="l4a"><div class="l4qh">' + esc(ex.say) + '</div>' + qWidget(ex) + '</div></div>'
      + '<div class="l4bar"><span class="wrm" id="l4m"></span><button class="go" id="l4ck">Check my answers</button></div><div id="cout"></div>');
    el("cb").onclick = hub; qWire(el("l4a"), ex); keepAnswers(el("l4a"), 2, ex);
    el("l4ck").onclick = function(){
      var ans = qRead(el("l4a"), ex); if (!l4Effort(ans, "l4m")) return; L.cur = null;
      var rows = qMark(ex, ans), g = rows.filter(function(r){ return r.ok; }).length; L.a2[ex.id] = {good: g, n: rows.length};
      var pct = Math.round(100 * g / rows.length), t = tier(pct);
      el("l4ck").remove(); el("l4a").classList.add("lk"); [].forEach.call(el("l4a").querySelectorAll("button,input"), function(x){ x.disabled = true; });
      el("cout").innerHTML = '<div class="l4sc" style="--c:' + t[2] + '"><b>' + g + ' / ' + rows.length + '</b><span>' + t[1] + ' ' + (pct >= 85 ? "Your notes are strong." : pct >= 55 ? "Decent notes. Next time catch more of the small details." : "Your notes missed a lot. Write more key words, numbers and names while you listen.") + '</span><small>The answers stay hidden. You will meet these recordings again in the exam.</small></div>'
        + '<button class="go" id="l4nx" style="margin-top:12px">' + (L.ei + 1 < S.P.exercises.length ? "Next recording →" : "Go to the exam →") + '</button>';
      el("l4nx").onclick = function(){ L.ei++; if (L.ei < S.P.exercises.length) l4Answer(); else { L.stage = 3; L.ei = 0; l4Exam(); } };
      el("cout").scrollIntoView && el("cout").scrollIntoView({behavior: "smooth"});
    };
  }
  function l4Exam(){
    var ex = S.P.exercises[S.L.ei], L = S.L, ie = L.track === "ie" || !!S.P.mock, lim = ie ? 1 : 2;
    page(l4Head() + '<div class="ins hlz"><span class="ii">⏱</span><div><small>' + (S.P.mock ? 'STAGE 2' : 'STAGE 3') + ' · EXAM CONDITIONS</small><strong>' + esc(ex.say) + ' The recording is played ' + (ie ? "once only" : "up to twice") + '. Your notes are hidden: answer while you listen.</strong></div></div>'
      + l4Player(ex) + '<div class="l4ans" id="l4a">' + qWidget(ex) + '</div><div class="l4bar"><span class="wrm"></span><button class="go" id="l4ck">Submit my answers</button></div><div id="cout"></div>');
    el("cb").onclick = function(){ stopAudio(); hub(); }; qWire(el("l4a"), ex); keepAnswers(el("l4a"), 3, ex);
    l4Wire(ex, lim, "x" + ex.id, "You cannot skip or rewind. " + (ie ? "One play only, exactly like the real test." : "You can play it twice."));
    el("l4ck").onclick = function(){
      stopAudio(); var ans = qRead(el("l4a"), ex); if (!l4Effort(ans)) return; L.cur = null;
      var rows = qMark(ex, ans), g = rows.filter(function(r){ return r.ok; }).length;
      L.a3[ex.id] = {ans: ans, rows: rows, good: g, n: rows.length}; S.res[ex.id] = {good: g, n: rows.length, miss: rows.filter(function(r){ return !r.ok; }).map(function(r){ return r.n - 1; })};
      L.ei++; if (L.ei < S.P.exercises.length){ l4ExamGap(); } else { L.stage = 4; l4Analysis(); }
    };
  }
  function l4ExamGap(){
    saveProg4();
    page(top("Exit") + stgBar(3) + '<div class="brk" style="padding:34px 0"><div class="bk good"><div class="be">✅</div><h1 class="bh">Answers locked</h1><p class="sub">Recording ' + S.L.ei + ' of ' + S.P.exercises.length + ' is submitted. You will see the results in the analysis at the end. Get ready for the next recording.</p></div><button class="go" id="l4nx" style="margin-top:20px">Next recording →</button></div>');
    el("cb").onclick = hub; el("l4nx").onclick = l4Exam;
  }
  function l4Analysis(){
    saveProg4();
    var L = S.L, g = 0, n = 0, rows = "", g2 = 0;
    S.P.exercises.forEach(function(e, i){ var r = L.a3[e.id], a2 = L.a2[e.id]; g += r.good; n += r.n; g2 += a2 ? a2.good : 0; var pc = Math.round(100 * r.good / r.n);
      rows += '<div class="rc ' + (r.good < r.n ? "b" : "g") + '"><span class="rn">' + (i + 1) + '</span><div><b>' + esc(e.name) + '</b><small style="color:#bcd0ff">Exam ' + r.good + ' of ' + r.n + ' · ' + pc + '% · from notes ' + (a2 ? a2.good + ' of ' + a2.n : "–") + '</small></div><i>' + (r.good < r.n ? "✖" : "✔") + '</i></div>'; });
    S.fix = S.P.exercises.filter(function(e){ return L.a3[e.id].good < L.a3[e.id].n; });
    var pct = Math.round(100 * g / n), t = tier(pct), sp = "";
    if (pct >= 90) for (var q = 0; q < 34; q++) sp += '<i style="left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 2.5).toFixed(2) + 's;animation-duration:' + (2.4 + Math.random() * 2).toFixed(2) + 's;background:' + ["#ffd23f", "#5df2d6", "#ff7ad9", "#7aa2ff", "#ff9f43"][q % 5] + ';width:' + (5 + Math.random() * 6).toFixed(1) + 'px;height:' + (8 + Math.random() * 10).toFixed(1) + 'px"></i>';
    var miss = n - g;
    page(top("Exit") + stgBar(4) + '<div class="fbk"><div class="spk">' + sp + '</div><small class="wu">EXAM RESULT</small><div class="ring" style="--c:' + t[2] + ';--a:' + Math.round(3.6 * pct) + 'deg"><div><b>' + pct + '%</b><small>' + g + ' of ' + n + ' correct</small></div></div><div class="verd" style="color:' + t[2] + '">' + t[1] + ' ' + t[0] + '</div></div>'
      + '<div class="gr g2 fr l4sm">' + rows + '</div>' + (S.lSkip === S.unit ? '<div class="card" style="margin:12px 0 0;text-align:center">Your teacher moved you on. This is your result so far. Go through every mistake and the sentence behind it.</div>' : pct < L4MIN ? '<div class="card warn" style="margin:12px 0 0;text-align:center"><b>You need ' + L4MIN + '% to move on.</b> You are at ' + pct + '%. Study every mistake, then win them back. The fix rounds repeat until you reach ' + L4MIN + '%.</div>' : '') + '<button class="go" id="l4rv" style="margin-top:6px">' + (miss ? 'See every mistake and the sentence behind it →' : 'Read the scripts →') + '</button>');
    el("cb").onclick = hub; el("l4rv").onclick = function(){ L.ri = 0; l4Review(); };
  }
  function hiEv(tape, ev){
    var h = esc(tape).replace(/\n/g, "<br>"); if (!ev) return h;
    ev.split(" ... ").forEach(function(part){ var e = esc(part.trim()); if (e && h.indexOf(e) > -1) h = h.replace(e, '<mark class="l4ev">' + e + '</mark>'); });
    return h;
  }
  function l4Review(){
    saveProg4();
    var L = S.L, ex = S.P.exercises[L.ri], r = L.a3[ex.id], last = L.ri + 1 >= S.P.exercises.length, h = "";
    r.rows.forEach(function(w){
      h += '<div class="l4rv ' + (w.ok ? "g" : "b") + '"><div class="l4rh"><b class="qn">' + w.n + '</b><span>' + esc(w.text) + '</span><i>' + (w.ok ? "✔" : "✖") + '</i></div>'
        + (w.ok ? '<div class="l4ro"><small>Your answer</small><strong>' + esc(w.said) + '</strong></div>' : '<div class="l4ro"><small>You wrote</small><s>' + esc(w.said || "(empty)") + '</s><small>Correct</small><strong>' + esc(w.right) + '</strong></div>')
        + (w.ev && !w.ok ? '<div class="l4evb">🎧 <em>“' + esc(w.ev.replace(/ \.\.\. /g, " … ")) + '”</em></div>' : "") + '</div>'; });
    page(top("Exit") + stgBar(4) + '<div class="l4ph">Analysis · recording ' + (L.ri + 1) + ' of ' + S.P.exercises.length + '</div><h2 style="margin:4px 0 8px">' + esc(ex.id + " · " + ex.name) + ' · ' + r.good + ' of ' + r.n + '</h2>'
      + '<div class="l4two rv"><div class="l4rvl">' + h + '</div><div class="l4tp"><h3>Script <small>the sentences you needed are highlighted</small></h3><div class="l4tx" id="l4tx">' + hiEv(ex.tape, r.rows.filter(function(w){ return !w.ok && w.ev; }).map(function(w){ return w.ev; }).join(" ... ")) + '</div><div class="l4au"><button class="pill" id="l4pl">▶ Listen again</button><span class="sub" id="l4ps">Pause, rewind and replay freely here.</span></div></div></div>'
      + '<button class="go" id="l4nx" style="margin-top:14px">' + (last ? (S.lSkip === S.unit ? "Finish the listening →" : S.fix.length && l4Pct() < L4MIN ? "🛠 Win your mistakes back →" : S.fix.length ? "🏆 Reach 100%: win the rest back →" : "Finish the listening →") : "Next recording →") + '</button>' + (last && S.fix.length && l4Pct() >= L4MIN && S.lSkip !== S.unit ? '<button class="pill" id="l4fin" style="margin-top:10px;width:100%;padding:14px">Continue to the reading part →</button>' : ''));
    el("cb").onclick = function(){ stopAudio(); hub(); };
    var tok = S.pgn, pl = el("l4pl"), B = null;
    pl.onclick = function(){ if (B){ if (B.paused){ B.play(); pl.textContent = "❚❚ Pause"; } else { B.pause(); pl.textContent = "▶ Continue"; } return; } pl.textContent = "Loading…"; var sn = S.stopN; audioUrl(ex).then(function(u){ if (tok !== S.pgn || sn !== S.stopN) return; B = new Audio(u); B.controls = false; B.onended = function(){ B = null; pl.textContent = "▶ Listen again"; }; A = B; B.play(); pl.textContent = "❚❚ Pause"; }); };
    el("l4nx").onclick = function(){ stopAudio(); if (!last){ L.ri++; l4Review(); } else if (S.fix.length && S.lSkip !== S.unit){ l4Drill(); } else listeningDone(l4Review); }; if (el("l4fin")) el("l4fin").onclick = function(){ stopAudio(); listeningDone(l4Review); };
  }
  /* win the mistakes back: re-answer each missed question after seeing the sentence, until all are right */
  var L4MIN = 90;
  function l4Pct(){ var g = 0, n = 0; S.P.exercises.forEach(function(e){ var r = S.L.a3[e.id]; if (r){ g += r.good; n += r.n; } }); return n ? Math.round(100 * g / n) : 100; }
  function l4Run(){ var g = 0, n = 0; S.P.exercises.forEach(function(e){ var r = S.L.a3[e.id]; if (r){ g += r.good; n += r.n; } }); return n ? (g + (S.L.dfix || 0)) / n : 1; }
  function l4Drill(){
    var L = S.L, items = [];
    S.P.exercises.forEach(function(e){ L.a3[e.id].rows.forEach(function(w){ if (!w.ok) items.push({ex: e, w: w}); }); });
    L.drill = true; L.dq = items; L.dn = items.length; L.dfix = 0; L.try = {}; L.tries = 0; L.rounds = 1; if (L.first == null) L.first = l4Pct(); saveProg4();
    flushLog("lis", {first: L.first, fr: 1, dtry: 0, now: Math.round(l4Run() * 100)});
    if (!L.dq.length) return l4DrillEnd();
    l4Pass();
  }
  /* one pass over everything still wrong: no answer is revealed while it runs, every answer is locked */
  function l4DrillResume(D){
    var L = S.L;
    function item(a){ var ex = S.P.exercises.filter(function(e){ return e.id === a[0]; })[0], r = ex && L.a3[ex.id], w = r && r.rows.filter(function(x){ return x.n === a[1]; })[0]; return ex && w ? {ex: ex, w: w} : null; }
    function items(l){ return (l || []).map(item).filter(Boolean); }
    if (!D || !D.dq) return l4Drill();
    L.dq = items(D.dq); L.dn = D.dn || L.dq.length; L.dfix = D.dfix || 0; L.tries = D.tries || 0; L.try = D["try"] || {};
    if (!L.dq.length) return l4DrillEnd();
    if (D.pq && D.pq.length){
      L.pq = items(D.pq); L.pi = Math.min(D.pi || 0, L.pq.length);
      L.pr = (D.pr || []).slice(0, L.pi).map(function(r){ var it = item([r[0], r[1]]); return it ? {it: it, ok: !!r[2], said: r[3] || ""} : null; }).filter(Boolean);
      if (L.pi >= L.pq.length){ if (D.re) L.re = L.pr; return l4RoundEnd(); }
      return l4DrillQ();
    }
    l4Pass();
  }
  function l4Pass(){ var L = S.L; L.pq = L.dq.slice(); L.pi = 0; L.pr = []; l4DrillQ(); }
  function l4DrillQ(){
    var L = S.L;
    if (L.pi >= L.pq.length) return l4RoundEnd();
    var it = L.pq[L.pi], ex = it.ex, w = it.w;
    var gi = ex.kind === "grid" ? Math.floor((w.n - 1) / ex.cols.length) : 0, ci = ex.kind === "grid" ? (w.n - 1) % ex.cols.length : 0;
    var wid = "";
    if (ex.kind === "tf") wid = '<div class="l4q"><div class="l4r" data-k="0"><b class="qn">' + w.n + '</b><span class="qt">' + esc(ex.qs[w.n - 1].t) + '</span><div class="l4t"><button type="button" class="l4tf" data-v="T">True</button><button type="button" class="l4tf" data-v="F">False</button></div></div></div>';
    else if (ex.kind === "grid"){ var g = ex.groups[gi]; wid = '<div class="l4g"><div class="l4gh">' + esc(ex.cols[ci]) + ': ' + esc(g.title) + '<small>Tick one item.</small></div><div class="l4gt">' + g.rows.map(function(r, ri){ return '<div class="l4gr one"><span>' + esc(r) + '</span><button type="button" class="l4tk" data-g="0" data-c="0" data-r="' + ri + '"></button></div>'; }).join("") + '</div></div>'; }
    else { var q = ex.qs[w.n - 1]; wid = '<div class="l4q"><div class="l4r fx" data-k="0"><b class="qn">' + w.n + '</b><span class="qt">' + esc(q.l) + (q.s ? ' <strong>' + esc(q.s) + '</strong>' : "") + '</span><div class="l4t">' + (q.nt ? '' : '<button type="button" class="l4ok">✔ correct</button>') + '<input class="a l4in" type="text" placeholder="' + (q.nt ? 'write your answer' : 'or write the correction') + '" spellcheck="false" autocomplete="off" autocapitalize="off"></div></div></div>'; }
    var pct = Math.round(100 * L.pi / L.pq.length);
    page(top("Exit") + stgBar(4) + '<div class="fxtag">🛠 WIN IT BACK · round ' + (L.rounds || 1) + ' · ' + (L.pi + 1) + ' of ' + L.pq.length + '</div><div class="drb"><i style="width:' + pct + '%"></i></div>'
      + '<div class="ins fixc"><span class="ii">🎯</span><div><small>NO HINTS THIS TIME</small><strong>Play the recording as often as you like. Pause it, move around in it and change the speed. Your answer is locked when you press the button. The full review comes at the end of the round.</strong></div></div>'
      + fullPlayer("Fix round: you can pause, move around the recording and replay it. This is not the exam.") + '<div class="l4ans" id="l4a"><div class="l4qh">' + esc(ex.id + " · " + ex.name) + '</div>' + wid + '</div><div class="l4bar"><span class="wrm" id="l4m"></span><button class="go" id="l4ck">Lock my answer</button></div>');
    el("cb").onclick = function(){ stopAudio(); hub(); }; qWire(el("l4a"), {kind: ex.kind});
    wireFull(ex);
    el("l4ck").onclick = function(){
      var root = el("l4a"), ok = false, ans, said = "";
      if (ex.kind === "tf"){ var s = root.querySelector(".l4tf[data-sel='1']"); if (!s){ el("l4m").className = "wrm bd"; el("l4m").textContent = "Choose an answer first."; return; } ok = s.getAttribute("data-v") === ex.qs[w.n - 1].a; said = s.getAttribute("data-v") === "T" ? "True" : "False"; }
      else if (ex.kind === "grid"){ var s2 = root.querySelector(".l4tk.on"); if (!s2){ el("l4m").className = "wrm bd"; el("l4m").textContent = "Tick an item first."; return; } ok = +s2.getAttribute("data-r") === ex.groups[gi].ans[ci]; said = ex.groups[gi].rows[+s2.getAttribute("data-r")]; }
      else { ans = qRead(root, {kind: "fix", qs: [ex.qs[w.n - 1]]}); if (!l4Effort(ans, "l4m")) return; var mk = qMark({kind: "fix", qs: [ex.qs[w.n - 1]]}, ans)[0]; ok = mk.ok; said = mk.said; }
      stopAudio(); L = S.L; L.pr.push({it: it, ok: ok, said: said}); L.tries = (L.tries || 0) + 1; L.try[ex.id + ":" + w.n] = (L.try[ex.id + ":" + w.n] || 0) + 1;
      var m = el("l4m"); m.className = "wrm"; m.textContent = "🔒 Answer locked."; [].forEach.call(root.querySelectorAll("button,input"), function(x){ x.disabled = true; });
      saveProg4(); var b = el("l4ck"); b.textContent = L.pi + 1 < L.pq.length ? "Next →" : "Finish the round →"; b.onclick = function(){ L.pi++; saveProg4(); l4DrillQ(); };
    };
  }
  /* end of a round: one full review of what is still wrong, with the sentence from the script */
  function l4RoundEnd(){
    var L = S.L, won = L.pr.filter(function(r){ return r.ok; }), lost = L.pr.filter(function(r){ return !r.ok; });
    if (L.re !== L.pr){ L.re = L.pr; L.dfix = (L.dfix || 0) + won.length;
      L.dq = L.dq.filter(function(it){ return !won.some(function(r){ return r.it === it; }); }); }
    var pct = Math.round(l4Run() * 100), t = tier(pct), left = L.dq.length, ok = pct >= L4MIN, rnd = L.rounds || 1;
    flushLog("lis", {first: L.first, fr: rnd, dtry: L.tries || 0, now: pct}); saveProg4();
    var h = lost.map(function(r){ var w = r.it.w;
      return '<div class="l4rv b"><div class="l4rh"><b class="qn">' + w.n + '</b><span>' + esc(r.it.ex.id + " · " + w.text) + '</span><i>✖</i></div>'
        + '<div class="l4ro"><small>You wrote</small><s>' + esc(r.said || "(empty)") + '</s><small>Correct</small><strong>' + esc(w.right) + '</strong></div>'
        + (w.ev ? '<div class="l4evb">🎧 <em>“' + esc(w.ev.replace(/ \.\.\. /g, " … ")) + '”</em></div>' : "") + '</div>'; }).join("");
    page(top("Exit") + stgBar(4) + '<div class="fbk"><small class="wu">ROUND ' + rnd + ' · REVIEW</small><div class="ring" style="--c:' + t[2] + ';--a:' + Math.round(3.6 * pct) + 'deg"><div><b>' + pct + '%</b><small>listening score now</small></div></div><div class="verd" style="color:' + t[2] + '">' + t[1] + ' ' + t[0] + '</div></div>'
      + '<p class="sub" style="text-align:center;margin:6px 0 12px">' + won.length + ' won back this round · ' + left + ' still to win</p>'
      + (lost.length ? '<div class="l4rvl">' + h + '</div>' : '')
      + (!left ? '' : ok ? '<div class="card" style="margin:12px 0 4px;text-align:center"><b>You reached ' + L4MIN + '%!</b> You can move on, or keep going to 100%.</div>' : '<div class="card warn" style="margin:12px 0 4px;text-align:center"><b>You need ' + L4MIN + '% to move on.</b> You are at ' + pct + '%. Read every mistake above. The next round only asks what is still wrong.</div>')
      + (!left ? '<button class="go" id="l4nx" style="margin-top:14px">Continue →</button>' : '<button class="go fixgo" id="l4mo" style="margin-top:14px;font-size:19px">' + (ok ? '🏆 Reach 100%: win the last ' + left + ' back →' : '🛠 Next round: win back the ' + left + ' left →') + '</button>' + (ok ? '<button class="pill" id="l4fin" style="margin-top:10px;width:100%;padding:14px">Continue to the reading part →</button>' : '')));
    el("cb").onclick = hub;
    if (el("l4mo")) el("l4mo").onclick = function(){ L.rounds = rnd + 1; l4Pass(); saveProg4(); };
    if (el("l4fin")) el("l4fin").onclick = function(){ listeningDone(l4RoundEnd); };
    if (el("l4nx")) el("l4nx").onclick = l4DrillEnd;
  }
  function l4DrillEnd(){
    saveProg4();
    page(top("Exit") + '<div class="brk"><div class="bk good"><div class="be">🏆</div><h1 class="bh">100%! Perfect!</h1><p class="sub">You fixed every mistake from the exam. That is exactly how listening scores go up.</p></div><button class="go" id="l4nx" style="margin-top:20px">Finish the listening →</button></div>');
    el("cb").onclick = hub; el("l4nx").onclick = function(){ listeningDone(l4DrillEnd); };
  }
  var BRK = 600;
  function mmss(t){ t = Math.max(0, Math.floor(t)); return ("0" + Math.floor(t / 60)).slice(-2) + ":" + ("0" + t % 60).slice(-2); }
  /* until reading and writing exist, a finished listening part ends on its own screen (no class key yet) */
  function nextStage(){
    S.lisDone = S.lisDone || {}; var k = S.nextKind, rd = k === "read", wr = k === "write"; if (!rd && !wr) S.lisDone[S.unit] = true;
    var ld = !!(S.lisDone && S.lisDone[S.unit]), rr = !!(S.rdDone && S.rdDone[S.unit]), ww = !!(S.wrDone && S.wrDone[S.unit]);
    if (O.finale && !rd && !wr) return unitDone();
    if (ld && rr && ww) return unitDone();
    page('<div class="brk"><div class="bk good"><div class="be">' + (wr ? "✍️" : rd ? "📖" : "🎧") + '</div><h1 class="bh">' + (wr ? "Writing complete!" : rd ? "Reading complete!" : "Listening complete!") + '</h1><p class="sub">Your ' + (wr ? "writing" : rd ? "reading" : "listening") + ' drilling for Unit ' + S.unit + ' is saved. ' + ((ld && rr && ww) ? "" : "Finish the other drillings of this unit to earn your class key.") + '</p>'
      + '<div class="fst" style="opacity:1;animation:none"><div><b style="color:' + (ld ? "#0c9c84" : "#8a98c4") + '">' + (ld ? "✔" : "…") + '</b><span>Listening</span></div><div><b style="color:' + (rr ? "#0c9c84" : "#8a98c4") + '">' + (rr ? "✔" : "…") + '</b><span>Reading</span></div><div><b style="color:' + (ww ? "#0c9c84" : "#8a98c4") + '">' + (ww ? "✔" : "…") + '</b><span>Writing</span></div></div></div><button class="go" id="cbk3" style="margin-top:20px">Back to my unit →</button></div>');
    el("cbk3").onclick = hub;
  }


  /* highlighter */
  function hlWire(){
    if (window._nvhl) return; window._nvhl = 1;
    document.addEventListener("mouseup", function(e){
      var r0 = el("cnv"); if (!r0) return;
      var sel = window.getSelection(); if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      var rg = sel.getRangeAt(0), a = rg.commonAncestorContainer, host = a.nodeType === 1 ? a : a.parentNode;
      var z = host && host.closest ? host.closest(".hlz") : null; if (!z || !r0.contains(z)) return;
      if (host.closest("input,textarea,button")) return;
      var tn = [], w = document.createTreeWalker(rg.commonAncestorContainer.nodeType === 3 ? rg.commonAncestorContainer.parentNode : rg.commonAncestorContainer, NodeFilter.SHOW_TEXT, null);
      while (w.nextNode()){ var n = w.currentNode; if (rg.intersectsNode(n) && n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest("input,textarea,button,.hlg,.hlr"))) tn.push(n); }
      if (a.nodeType === 3 && !tn.length && !(a.parentNode.closest && a.parentNode.closest(".hlg,.hlr"))) tn.push(a);
      tn.forEach(function(n){ var s0 = n === rg.startContainer ? rg.startOffset : 0, e0 = n === rg.endContainer ? rg.endOffset : n.nodeValue.length; if (e0 <= s0) return;
        var rr = document.createRange(); rr.setStart(n, s0); rr.setEnd(n, e0); if (!rr.toString().trim()) return; var sp = document.createElement("span"); sp.className = (z.id === "rdq" || z.closest("#rdq")) ? "hlr" : "hlg"; try { rr.surroundContents(sp); } catch (x) {} });
      sel.removeAllRanges();
    });
    document.addEventListener("click", function(e){ var t = e.target; if (t && t.classList && (t.classList.contains("hlg") || t.classList.contains("hlr")) && el("cnv") && el("cnv").contains(t)){ var p = t.parentNode; while (t.firstChild) p.insertBefore(t.firstChild, t); p.removeChild(t); p.normalize(); } });
  }
  function hlTip(){ return '<span class="hltip"><i>🖍</i> Select text to highlight it (green on the text, red on the questions) · click a highlight to remove it</span>'; }
  /* ---------- reading drilling (split screen) ---------- */
  function wide(on){ var w = document.querySelector("#cnv .w"); if (w) w.classList.toggle("rdw", !!on); }
  function rdJudge(q, said){
    said = String(said || "").trim(); if (!said) return false;
    if (q.t === "tf" || q.t === "sel" || q.t === "mcq" || q.t === "mp" || q.t === "pm" || q.t === "sl" || q.t === "se") return said.toUpperCase() === q.a[0];
    var n = norm(said).replace(/-/g, " "); return q.a.some(function(a){ return norm(a).replace(/-/g, " ") === n; });
  }
  function keyTxt(q, D){ var a = q.a[0]; if ((q.t === "sl" || q.t === "se") && q.lst){ var li = "ABCDEFGHIJKLMNOP".indexOf(a); return li >= 0 && q.lst[li] ? a + " · " + q.lst[li] : a; } if (q.t === "hd" && q.hlt){ var hi = ROM.indexOf(String(a).toLowerCase()); return hi >= 0 && q.hlt[hi] ? a + " · " + q.hlt[hi] : a; } if (q.t === "mcq" && q.opts){ var i = "ABCDEFGH".indexOf(a); return i >= 0 && q.opts[i] ? a + " · " + q.opts[i] : a; } if (q.t === "mp" && D && D.people){ var p = D.people.filter(function(x){ return x[0] === a; })[0]; return p && p[1] && String(p[1]).length > 2 ? a + " · " + p[1] : a; } return a; }
  function rdAll(D){ if (D.parts){ var o = []; D.parts.forEach(function(p){ o = o.concat(p.qs); }); return o; } return D.q.concat(D.t); }
  function startReading(){ if (!opn("read")) return hub(); S.cur = "read";
    page(top() + '<div class="hero"><h2>Loading the reading…</h2></div>'); el("cb").onclick = hub;
    Promise.resolve(R("nv_stage", {tok: O.tok, u: S.unit})).then(function(r){ return r && r.track === "ml" ? "ml" : "ie"; }, function(){ return "ie"; }).then(function(tr){
      return getFile("c" + S.unit + (tr === "ml" ? "_readm" : "_read"), (tr === "ml" ? "readm" : "read") + S.unit + ".json");
    }).then(function(b){ return JSON.parse(new TextDecoder().decode(b)); }).then(function(D){
      return Promise.all([syncP(), fetch(O.base + "readx.json", {cache: "no-store"}).then(function(r){ return r.json(); }).catch(function(){ return {}; }), fetch(O.base + "readp.json", {cache: "no-store"}).then(function(r){ return r.json(); }).catch(function(){ return {}; }), fetch(O.base + "readeg.json", {cache: "no-store"}).then(function(r){ return r.json(); }).catch(function(){ return {}; })]).then(function(z){ D.eg = z[3] || {}; D.x = (z[1] && z[1][S.unit]) || []; var pp = z[2] && z[2][D.parts ? "ml" : "ie"]; D.pw = (pp && pp[S.unit]) || []; if (D.pw.length) D.x = []; return D; });
    }).then(function(D){
      if (D.passes) D = twoPrep(D); else if (D.parts && D.twoPass){ D.pmins = Math.round((D.mins || 40) / 2); D.parts.forEach(function(p){ if (p.ieP){ (p.ieP.q || []).forEach(function(q){ if (q.t === "sl") q.lst = p.ieP.sl.list; if (q.t === "se") q.lst = p.ieP.se.list; if ((q.t === "sm" || q.t === "sl") && !q.q) q.q = "Summary, gap (" + q.n + ")"; }); p.qs = p.qs.concat(p.ieP.q); } }); }
      S.R = {D: D, ans: {}, first: null, second: null, t0: Date.now(), phase: 0, step: "test", mist: 0};
      var dr = loadDraft("read"), st0 = "test"; if (dr && dr.x && Date.now() - (dr.at || 0) < 12 * 3600 * 1000){ if (dr.x.t0) S.R.t0 = dr.x.t0 + awayShift(dr.x.t0, dr.at); S.R.ans = dr.x.ans || {}; st0 = dr.x.step || "test"; S.R.mist = dr.x.mist || 0; S.R.rounds = dr.x.rr || 0;
        if (D.twoPass){ S.R.pd = dr.x.pd || {}; S.R.sg = dr.x.sg || []; S.R.only = (dr.x.only === undefined ? null : dr.x.only); } }
      if (st0 === "vocab" || st0 === "quiz"){ S.R.last = {bad: new Array(Math.max(1, S.R.mist)), good: [], ans: {}}; S.R.first = S.R.last; S.R.ans = {}; rdVocab(); return; }
      if (st0 === "retake"){ S.R.first = {bad: new Array(Math.max(1, S.R.mist)), good: [], ans: {}}; S.R.hl = true; S.R.step = "retake"; if (D.twoPass && (S.R.only == null || S.R.only < 0)) S.R.only = rdNextIdx(); rdTest(true); }
      else rdTest(false);
      try { var A = S.R.ans; [].forEach.call(document.querySelectorAll("#rdq .tf, #rdq .mq"), function(g){ var n = +g.parentNode.parentNode.getAttribute("data-n"); if (A[n]) [].forEach.call(g.children, function(b){ if (b.getAttribute("data-v") === A[n]) b.onclick(); }); });
        [].forEach.call(document.querySelectorAll("#rdq select.rsel"), function(c){ var n = +c.getAttribute("data-n"); if (A[n]){ c.value = A[n]; if (c.onchange) c.onchange(); } });
        [].forEach.call(document.querySelectorAll("input.rin[data-n]"), function(i){ var n = +i.getAttribute("data-n"); if (A[n] && !i.value) i.value = A[n]; if (i.value && i.oninput) i.oninput(); }); } catch (e) {}
      try { var _sp = document.querySelector("#cnv .rsp"); if (_sp) _sp.dispatchEvent(new Event("change", {bubbles: true})); } catch (e) {}
    }).catch(function(){ page(top() + '<div class="card warn"><h2>The reading is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }
  /* two-passage reading (units 12+): the passages arrive as D.passes (IELTS) and are turned into the same "parts" the Multi-level reading already uses */
  var ROM = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv"];
  function twoPrep(D){
    D.twoPass = true; D.pmins = Math.round((D.mins || 40) / 2);
    D.parts = D.passes.map(function(P){
      (P.t || []).forEach(function(q){ var m = (P.tb || []).filter(function(r){ return (r.feat + r.note).indexOf("{" + q.n + "}") >= 0; })[0]; if (m && !q.q) q.q = m.name + ": " + (m.feat + " / " + m.note).replace(/<br>/g, " / ").replace(/<[^>]+>/g, "").replace(/\{(\d+)\}/g, "(" + "$1" + ") ____"); });
      (P.q || []).forEach(function(q){ if (q.t === "hd") q.hlt = P.hl; if (q.t === "sl") q.lst = P.sl.list; if (q.t === "se") q.lst = P.se.list; if ((q.t === "sm" || q.t === "sl") && !q.q) q.q = "Summary, gap (" + q.n + ")"; });
      var qs = (P.q || []).concat(P.t || []);
      var left = P.p.map(function(p, i){ return '<p class="rp"><span class="pl">' + String.fromCharCode(65 + i) + '</span>' + p + '</p>'; }).join("");
      return {tab: P.tab, ic: "📄", head: P.title.toUpperCase(), instr: P.sub, left: left, qs: qs, ieP: P};
    });
    D.passes = null; D.t = []; D.q = []; return D;
  }
  function rdNextIdx(){ var R_ = S.R; for (var i = 0; i < R_.D.parts.length; i++){ if (!(R_.pd && R_.pd[i])) return i; } return -1; }
  function rdSteps(cur){
    var L = ["1 · Test", "2 · Mistakes", "3 · Study", "4 · Quiz", "5 · Retake", "6 · Feedback"];
    return '<div class="rds">' + L.map(function(t, i){ return '<span class="' + (i < cur ? "dn" : i === cur ? "cu" : "") + '">' + (i < cur ? "✔ " : "") + t + '</span>'; }).join("") + '</div>';
  }
  function rdPassage(){
    var D = S.R.D; return '<div class="rpn hlz' + (S.R.hl ? " hl" : "") + '" id="rdp"><h1 class="rpt">' + esc(D.title).toUpperCase() + '</h1><p class="rpi">' + esc(D.sub) + '</p>'
      + D.p.map(function(p, i){ return '<p class="rp"><span class="pl">' + String.fromCharCode(65 + i) + '</span>' + p + '</p>'; }).join("") + '</div>';
  }
  function rdTimer(){
    if (S.bt) clearInterval(S.bt);
    var lim = ((S.R.D.twoPass && S.R.only != null && S.R.only >= 0) ? S.R.D.pmins : S.R.D.mins) * 60;
    function tk(){ var e = el("rtm"); if (!e){ clearInterval(S.bt); return; } var s = (Date.now() - S.R.t0) / 1000, left = lim - s;
      if (left >= 0){ e.textContent = "⏱ " + mmss(left); e.classList.remove("late"); } else { e.textContent = "⏱ +" + mmss(-left); e.classList.add("late"); } }
    tk(); S.bt = setInterval(tk, 500);
  }

  function rdTools(need){
    var sp = document.querySelector("#cnv .rsp"), q = el("rdq"), rtm = el("rtm"); if (!sp || !q || !rtm) return;
    if (!el("rres")){ var rs = document.createElement("div"); rs.className = "rres"; rs.id = "rres"; sp.insertBefore(rs, q); sp.classList.add("hasres");
      var drag = false; rs.onpointerdown = function(e){ drag = true; try { rs.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); };
      rs.onpointermove = function(e){ if (!drag) return; var r0 = sp.getBoundingClientRect(), w = Math.max(260, Math.min(r0.width - 300, e.clientX - r0.left)); sp.style.setProperty("--lw", w + "px"); };
      rs.onpointerup = rs.onpointercancel = function(){ drag = false; }; }
    var nk = dKey("rnotes"), zk = "nnt_rz", zl = 1; try { zl = parseFloat(localStorage.getItem(zk)) || 1; } catch (x) {}
    function setZ(z){ zl = Math.max(.8, Math.min(1.5, z)); try { localStorage.setItem(zk, String(zl)); } catch (x) {} sp.style.setProperty("--rz", String(zl)); var l = el("rzl"); if (l) l.textContent = Math.round(zl * 100) + "%"; }
    setZ(zl);
    rtm.insertAdjacentHTML("beforebegin", '<span class="rtl"><button type="button" id="rmb">☰ Menu</button><button type="button" id="rnb">📝 Notes</button></span>');
    function close(id){ var e = el(id); if (e) e.parentNode.removeChild(e); }
    el("rmb").onclick = function(){ if (el("rmenu")){ close("rmenu"); return; } var m = document.createElement("div"); m.className = "rmenu"; m.id = "rmenu";
      m.innerHTML = '<b>Text size</b><div class="row"><button type="button" id="rz1">A−</button><button type="button" id="rzl" style="flex:0 0 64px;cursor:default">' + Math.round(zl * 100) + '%</button><button type="button" id="rz2">A+</button></div><p style="margin:10px 0 0;font-size:13px;color:#3d4f80">Drag the bar between the text and the questions to give either side more room.</p>';
      sp.parentNode.appendChild(m); el("rz1").onclick = function(){ setZ(zl - .1); }; el("rz2").onclick = function(){ setZ(zl + .1); }; };
    el("rnb").onclick = function(){ if (el("rnote")){ close("rnote"); el("rnb").classList.remove("on"); return; } var m = document.createElement("div"); m.className = "rnote"; m.id = "rnote";
      var v = ""; try { v = localStorage.getItem(nk) || ""; } catch (x) {}
      m.innerHTML = '<b>Notes (only for you)</b><textarea id="rnt" spellcheck="false" placeholder="Write here…"></textarea>'; sp.parentNode.appendChild(m); el("rnb").classList.add("on");
      var t = el("rnt"); t.value = v; t.oninput = function(){ try { localStorage.setItem(nk, t.value); } catch (x) {} }; };
    var nav = document.createElement("div"); nav.className = "rnav"; nav.innerHTML = '<small><b>Questions</b></small>' + need.map(function(n){ return '<button type="button" data-n="' + n + '">' + n + '</button>'; }).join("");
    var bar = document.querySelector("#cnv .rbar"); if (bar) bar.insertBefore(nav, bar.firstChild);
    var ansOf = function(n){ var R_ = S.R; return R_ && R_.ans && String(R_.ans[n] || "").trim(); };
    function refresh(){ [].forEach.call(nav.querySelectorAll("button"), function(b){ b.classList.toggle("d", !!ansOf(+b.getAttribute("data-n"))); }); }
    [].forEach.call(nav.querySelectorAll("button"), function(b){ b.onclick = function(){ var n = b.getAttribute("data-n"), t = document.querySelector('#cnv .qr[data-n="' + n + '"]') || document.querySelector('#cnv [data-n="' + n + '"]'); if (!t) return;
      var pt = t.closest(".rpart"); if (pt){ var tb = document.querySelector('#cnv .rtab[data-p="' + pt.getAttribute("data-p") + '"]'); if (tb && !tb.classList.contains("sel")) tb.click(); }
      try { t.scrollIntoView({block: "center", behavior: "smooth"}); } catch (x) { t.scrollIntoView(); } var i = t.querySelector ? t.querySelector("input,select,button") : null; if (t.tagName === "INPUT" || t.tagName === "SELECT") t.focus(); else if (i && i.tagName !== "BUTTON") i.focus(); }; });
    ["input", "click", "change"].forEach(function(ev){ sp.addEventListener(ev, function(){ setTimeout(refresh, 0); }); }); refresh();
  }
  function rdTest(retake, PB){
    if (!PB && S.R.D.parts) return rdTestML(retake);
    var R_ = S.R, D = PB || R_.D, wrongSet = null;
    function on(n){ return true; }
    if (!PB){ if (retake && R_.step !== 'retake'){ R_.ans = {}; } rdStep(retake ? 'retake' : 'test'); }
    var h = '';
    var tfs = D.q.filter(function(q){ return q.t === "tf" && on(q.n); }), ws = D.q.filter(function(q){ return q.t === "w" && on(q.n); }), ts = D.t.filter(function(q){ return on(q.n); });
    function qrow(q){ return '<div class="qr" data-n="' + q.n + '"><div class="qn">' + q.n + '</div><div class="qb"><div class="qt">' + esc(q.q) + '</div>'
      + (q.t === "hd" ? '<select class="rsel" data-n="' + q.n + '"><option value="">Choose…</option>' + (D.hl || []).map(function(_, k){ return '<option>' + ROM[k] + '</option>'; }).join("") + '</select>' : q.t === "pm" ? '<select class="rsel" data-n="' + q.n + '"><option value="">Choose…</option>' + D.p.map(function(_, k){ return '<option>' + "ABCDEFGHIJKLMNOP".charAt(k) + '</option>'; }).join("") + '</select>' : q.t === "mp" ? '<select class="rsel" data-n="' + q.n + '"><option value="">Choose…</option>' + (D.people || []).map(function(p){ return '<option>' + p[0] + '</option>'; }).join("") + '</select>' : q.t === "tf" ? '<div class="tf">' + (D.tfv || ["TRUE", "FALSE", "NOT GIVEN"]).map(function(v){ return '<button type="button" data-v="' + v + '">' + v + '</button>'; }).join("") + '</div>' : q.t === "mcq" ? '<div class="mq one">' + q.opts.map(function(o, k){ return '<button type="button" class="mo" data-v="' + "ABCDEFGH".charAt(k) + '"><b>' + "ABCDEFGH".charAt(k) + '</b> ' + esc(o) + '</button>'; }).join("") + '</div>' : '<input class="rin" type="text" autocomplete="off" spellcheck="false" placeholder="Your answer" data-n="' + q.n + '">') + '</div></div>'; }
    if (retake && !PB) h += '<div class="qgh"><span class="qi">🔁</span><div><b>Full retake: every question again</b><small>You studied the vocabulary and passed the quiz. Now answer ALL the questions again.</small></div></div>';
    function rg(list){ var ns = list.map(function(q){ return q.n; }); return ns.length > 1 ? Math.min.apply(null, ns) + "–" + Math.max.apply(null, ns) : String(ns[0]); }
    var gtf = tfs.length ? '<div class="qg"><div class="qgh"><span class="qi">🧭</span><div><b>Questions ' + rg(D.q.filter(function(q){ return q.t === "tf"; })) + ' · ' + (D.tfv ? 'Yes / No / Not Given' : 'True / False / Not Given') + '</b><small>' + (D.tfv ? 'Do the statements agree with the claims of the writer?' : 'Do the statements agree with the information in the passage?') + '</small></div></div>'
      + (D.tfv ? '<div class="qd"><span><b>YES</b> = agrees with the claims of the writer</span><span><b>NO</b> = contradicts the claims of the writer</span><span><b>NOT GIVEN</b> = impossible to say what the writer thinks</span></div>' : '<div class="qd"><span><b>TRUE</b> = agrees with the passage</span><span><b>FALSE</b> = contradicts the passage</span><span><b>NOT GIVEN</b> = no information on this</span></div>') + tfs.map(qrow).join("") + '</div>' : "";
    var gws = ws.length ? '<div class="qg"><div class="qgh"><span class="qi">✏️</span><div><b>Questions ' + rg(D.q.filter(function(q){ return q.t === "w"; })) + ' · Short answers</b><small>Choose <b>' + (D.wl || wlim(D.q.filter(function(q){ return q.t === "w"; }), "ONE WORD ONLY")) + '</b> from the passage for each answer.</small></div></div>' + ws.map(qrow).join("") + '</div>' : "";
    var mps = D.q.filter(function(q){ return q.t === "mp" && on(q.n); });
    var gmp = mps.length ? '<div class="qg"><div class="qgh"><span class="qi">👥</span><div><b>Questions ' + rg(D.q.filter(function(q){ return q.t === "mp"; })) + ' · Matching</b><small>' + (D.mpi || "Match each statement with the correct person. You may use any letter more than once.") + '</small></div></div>'
      + '<div class="qd" style="display:block">' + (D.people || []).map(function(p){ return '<div><b>' + p[0] + '</b> ' + esc(p[1]) + '</div>'; }).join("") + '</div>' + mps.map(qrow).join("") + '</div>' : "";
    var pms = D.q.filter(function(q){ return q.t === "pm" && on(q.n); });
    var gpm = pms.length ? '<div class="qg"><div class="qgh"><span class="qi">📍</span><div><b>Questions ' + rg(D.q.filter(function(q){ return q.t === "pm"; })) + ' · Which paragraph?</b><small>The passage has paragraphs A–' + "ABCDEFGHIJKLMNOP".charAt(D.p.length - 1) + '. Which paragraph contains the following information?' + (D.pmi === undefined ? " You may use any letter more than once." : D.pmi) + '</small></div></div>' + pms.map(qrow).join("") + '</div>' : "";
    var hds = D.q.filter(function(q){ return q.t === "hd" && on(q.n); });
    var ghd = hds.length ? '<div class="qg"><div class="qgh"><span class="qi">🏷️</span><div><b>Questions ' + rg(hds) + ' · Matching headings</b><small>' + (D.hdi || ('The passage has paragraphs A–' + "ABCDEFGHIJKLMNOP".charAt(D.p.length - 1) + '. Choose the correct heading for each paragraph from the list of headings below. There are more headings than you need.')) + '</small></div></div>'
      + '<div class="qd" style="display:block"><div style="margin-bottom:4px"><b>List of Headings</b></div>' + (D.hl || []).map(function(t, k){ return '<div><b>' + ROM[k] + '</b> ' + esc(t) + '</div>'; }).join("") + '</div>' + hds.map(qrow).join("") + '</div>' : "";
    function sumHtml(S){ return '<div class="rsum">' + (S.t ? '<div class="rsumt">' + esc(S.t) + '</div>' : '') + S.h.replace(/\{(\d+)\}/g, function(m, n){ n = +n; var q = D.q.filter(function(x){ return x.n === n; })[0];
      if (q && q.t === "sl") return '<span class="tw"><span class="tqn">' + n + '</span><select class="rsel" data-n="' + n + '" style="min-width:74px"><option value="">…</option>' + (S.list || []).map(function(_, k){ return '<option>' + "ABCDEFGHIJKLMNOP".charAt(k) + '</option>'; }).join("") + '</select></span>';
      return '<span class="tw"><span class="tqn" data-t="' + n + '">' + n + '</span><input class="rin rt" type="text" autocomplete="off" spellcheck="false" data-n="' + n + '"></span>'; }) + '</div>'; }
    function listBox(L){ return '<div class="qd" style="display:block">' + (L || []).map(function(t, k){ return '<div><b>' + "ABCDEFGHIJKLMNOP".charAt(k) + '</b> ' + esc(t) + '</div>'; }).join("") + '</div>'; }
    var sms = D.q.filter(function(q){ return q.t === "sm" && on(q.n); });
    var gsm = sms.length ? '<div class="qg"><div class="qgh"><span class="qi">📝</span><div><b>Questions ' + rg(sms) + ' · ' + esc(D.sm.title || "Summary completion") + '</b><small>' + (D.sm.i || "Complete the summary below. Write ONE WORD ONLY from the passage for each answer.") + '</small></div></div>' + sumHtml(D.sm) + '</div>' : "";
    var sls = D.q.filter(function(q){ return q.t === "sl" && on(q.n); });
    var gsl = sls.length ? '<div class="qg"><div class="qgh"><span class="qi">🧾</span><div><b>Questions ' + rg(sls) + ' · Summary completion</b><small>' + (D.sl.i || "Complete the summary using the list of words, A–" + "ABCDEFGHIJKLMNOP".charAt(D.sl.list.length - 1) + ", below. Write the correct letter, A–" + "ABCDEFGHIJKLMNOP".charAt(D.sl.list.length - 1) + ".") + '</small></div></div>' + sumHtml(D.sl) + listBox(D.sl.list) + '</div>' : "";
    var ses = D.q.filter(function(q){ return q.t === "se" && on(q.n); });
    var gse = ses.length ? '<div class="qg"><div class="qgh"><span class="qi">🔗</span><div><b>Questions ' + rg(ses) + ' · Sentence endings</b><small>' + (D.se.i || "Complete each sentence with the correct ending, A–" + "ABCDEFGHIJKLMNOP".charAt(D.se.list.length - 1) + ", below.") + '</small></div></div>' + listBox(D.se.list)
      + ses.map(function(q){ return '<div class="qr" data-n="' + q.n + '"><div class="qn">' + q.n + '</div><div class="qb"><div class="qt">' + esc(q.q) + '</div><select class="rsel" data-n="' + q.n + '"><option value="">Choose…</option>' + D.se.list.map(function(_, k){ return '<option>' + "ABCDEFGHIJKLMNOP".charAt(k) + '</option>'; }).join("") + '</select></div></div>'; }).join("") + '</div>' : "";
    var mcs = D.q.filter(function(q){ return q.t === "mcq" && on(q.n); });
    var gmc = mcs.length ? '<div class="qg"><div class="qgh"><span class="qi">🔤</span><div><b>Questions ' + rg(D.q.filter(function(q){ return q.t === "mcq"; })) + ' · Multiple choice</b><small>Choose the correct letter, A, B, C or D.</small></div></div>' + mcs.map(qrow).join("") + '</div>' : "";
    var gts = "";
    if (ts.length){
      var tb = '<table class="rtb"><tr>' + D.th.map(function(x){ return '<th>' + x + '</th>'; }).join('') + '</tr>' + D.tb.map(function(r){
        function cell(t){ return t.replace(/\{(\d+)\}/g, function(m, n){ n = +n; if (!on(n)) return '<span class="tqn gd">' + n + '</span> <b>' + esc(D.t.filter(function(x){ return x.n === n; })[0].a[0]) + '</b>';
          return '<span class="tw"><span class="tqn" data-t="' + n + '">' + n + '</span><input class="rin rt" type="text" autocomplete="off" spellcheck="false" data-n="' + n + '"></span>'; }); }
        return '<tr><td>' + r.name + '</td><td>' + r.date + '</td><td>' + cell(r.feat) + '</td><td>' + cell(r.note) + '</td></tr>'; }).join("") + '</table>';
      gts = '<div class="qg"><div class="qgh"><span class="qi">🧩</span><div><b>Questions ' + rg(D.t) + ' · Table completion</b><small>Complete the table. Choose <b>' + (D.tl || wlim(D.t, "ONE WORD AND/OR A NUMBER")) + '</b> from the passage for each answer.</small></div></div>' + tb + '</div>'; }
    var GR = {tf: gtf, w: gws, tb: gts, mp: gmp, mcq: gmc, pm: gpm, hd: ghd, sm: gsm, sl: gsl, se: gse}; (D.order || ["tf", "w", "tb"]).forEach(function(k){ h += GR[k]; });
    var need = [].concat(tfs, ws, ts, mps, pms, mcs, hds, sms, sls, ses).map(function(q){ return q.n; });
    if (PB) return {h: h, need: need};
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · ' + esc(D.title) + '</h2>' + rdSteps(retake ? 4 : 0) + hlTip() + '<div class="rtm" id="rtm">⏱</div></div>'
      + '<div class="rsp">' + rdPassage() + '<div class="rpn q hlz" id="rdq">' + h + '<div class="rbar"><button class="go" id="rck" disabled>Check my answers</button><small id="rhint"></small></div></div></div>');
    wide(true); rdTimer();
    el("cb").onclick = function(){ if (S.bt) clearInterval(S.bt); wide(false); hub(); };
    var need_n = need.length, minFill = Math.max(1, Math.ceil(need_n * 0.7));
    function filled(){ return need.filter(function(n){ return (R_.ans[n] || "").trim(); }).length; }
    function upd(){ var f = filled(), ok = f >= minFill, b = el("rck"); if (!b) return; b.disabled = !ok; el("rhint").textContent = ok ? "Ready. You can still change answers." : "Answer " + (minFill - f) + " more to unlock the check (" + f + "/" + need_n + ")."; }
    [].forEach.call(document.querySelectorAll("#rdq .tf, #rdq .mq"), function(g){ var n = +g.parentNode.parentNode.getAttribute("data-n");
      [].forEach.call(g.children, function(b){ b.onclick = function(){ R_.ans[n] = b.getAttribute("data-v"); [].forEach.call(g.children, function(x){ x.classList.toggle("sel", x === b); }); g.parentNode.parentNode.classList.add("fld"); upd(); }; }); });
    [].forEach.call(document.querySelectorAll("#rdq input.rin"), function(i){ var n = +i.getAttribute("data-n");
      i.oninput = function(){ R_.ans[n] = i.value; var r = i.closest(".qr"); if (r) r.classList.toggle("fld", !!i.value.trim()); upd(); };
      i.onpaste = function(e){ e.preventDefault(); }; i.oncontextmenu = function(e){ e.preventDefault(); }; });
    [].forEach.call(document.querySelectorAll("#rdq select.rsel"), function(c){ var n = +c.getAttribute("data-n"); c.onchange = function(){ R_.ans[n] = c.value; var _r = c.closest(".qr"); if (_r) _r.classList.toggle("fld", !!c.value); upd(); }; });
    upd(); rdTools(need);
    el("rck").onclick = function(){ rdCheck(need); };
  }

  /* multi-level reading: tabs for the three parts, each with its own left panel and question list */
  function rdTestML(retake){
    var R_ = S.R, D = R_.D, wrongSet = null;
    function on(n){ return true; }
    if (retake && R_.step !== 'retake'){ R_.ans = {}; } rdStep(retake ? 'retake' : 'test');
    var need = [], tabs = "", lefts = "", rights = "", firstP = -1, fullP = {};
    D.parts.forEach(function(p, pi){
      if (R_.only != null && R_.only >= 0 && pi !== R_.only) return;
      var qs = p.qs.filter(function(q){ return on(q.n); }); if (!qs.length) return; if (firstP < 0) firstP = pi;
      qs.forEach(function(q){ need.push(q.n); });
      var gapL = p.qs[0].t === "gap" && p.left.indexOf("gapw") > -1; if (gapL) fullP[pi] = 1;
      tabs += '<button type="button" class="rtab" data-p="' + pi + '">' + p.ic + ' ' + p.tab + ' <small>(' + qs.length + ')</small></button>';
      var lf = p.left.replace(/<span class="gapw">.*?data-n="(\d+)"><\/span>/g, function(m, n){ n = +n; if (on(n)) return m; var q = p.qs.filter(function(x){ return x.n === n; })[0]; return '<span class="tqn gd">' + n + '</span> <b class="gdn">' + esc(q.a[0]) + '</b>'; });
      lefts += '<div class="rpn hlz' + (R_.hl ? " hl" : "") + ' rpart" data-p="' + pi + '">' + (retake ? "" : "") + '<h1 class="rpt" style="font-size:30px">' + esc(p.head) + '</h1><p class="rpi">' + esc(p.instr) + '</p>' + lf + '</div>';
      var rr = '<div class="rpart" data-p="' + pi + '"><div class="qgh"><span class="qi">' + p.ic + '</span><div><b>' + esc(p.head) + '</b><small>Questions ' + p.qs[0].n + '–' + p.qs[p.qs.length - 1].n + '</small></div></div>' + (p.legend ? '<div class="qd" style="display:block">' + p.legend + '</div>' : "");
      if (p.ieP){ var bl = rdTest(false, p.ieP); rr = '<div class="rpart" data-p="' + pi + '">' + bl.h; }
      else if (gapL) rr += '<p class="sub" style="text-align:left">Type the missing words into the gaps in the text on the left.</p>';
      else if (!p.ieP) rr += qs.map(function(q){ return (q.sh ? '<div class="qd" style="display:block;margin:14px 0 6px"><b>' + esc(q.sh) + '</b></div>' : "") + '<div class="qr" data-n="' + q.n + '"><div class="qn">' + q.n + '</div><div class="qb"><div class="qt">' + esc(q.q) + '</div>'
        + (q.t === "tf" ? '<div class="tf">' + (p.vals || ["TRUE", "FALSE", "NOT GIVEN"]).map(function(v){ return '<button type="button" data-v="' + v + '">' + v + '</button>'; }).join("") + '</div>'
          : q.t === "gap" ? '<input class="rin rt" type="text" autocomplete="off" spellcheck="false" data-n="' + q.n + '" placeholder="Your answer">' : q.t === "mcq" ? '<div class="mq one">' + q.opts.map(function(o, k){ return '<button type="button" class="mo" data-v="' + "ABCDEFGH".charAt(k) + '"><b>' + "ABCDEFGH".charAt(k) + '</b> ' + esc(o) + '</button>'; }).join("") + '</div>'
          : '<select class="rsel" data-n="' + q.n + '"><option value="">Choose…</option>' + q.opts.map(function(o){ return '<option>' + o + '</option>'; }).join("") + '</select>') + '</div></div>'; }).join("");
      rights += rr + '</div>';
    });
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · ' + esc(D.title) + '</h2>' + rdSteps(retake ? 4 : 0) + hlTip() + '<div class="rtm" id="rtm">⏱</div></div>'
      + '<div class="rtabs">' + tabs + '</div><div class="rsp"><div id="rdp">' + lefts + '</div><div class="rpn q hlz" id="rdq">' + rights + '</div></div><div class="rbar rbfix"><button class="go" id="rck" disabled>Check my answers</button><small id="rhint"></small></div>');
    wide(true); rdTimer();
    el("cb").onclick = function(){ if (S.bt) clearInterval(S.bt); wide(false); hub(); };
    function show(pi){ var sp = document.querySelector(".rsp"); if (sp) sp.classList.toggle("rfull", !!fullP[pi]); [].forEach.call(document.querySelectorAll(".rpart"), function(e){ e.style.display = +e.getAttribute("data-p") === pi ? "" : "none"; }); [].forEach.call(document.querySelectorAll(".rtab"), function(b){ b.classList.toggle("sel", +b.getAttribute("data-p") === pi); }); var rp = el("rdp"); }
    [].forEach.call(document.querySelectorAll(".rtab"), function(b){ b.onclick = function(){ show(+b.getAttribute("data-p")); }; }); show(firstP);
    var need_n = need.length, minFill = Math.max(1, Math.ceil(need_n * 0.7));
    function filled(){ return need.filter(function(n){ return (R_.ans[n] || "").trim(); }).length; }
    function upd(){ var f = filled(), ok = f >= minFill, b = el("rck"); if (!b) return; b.disabled = !ok; el("rhint").textContent = ok ? "Ready. You can still change answers." : "Answer " + (minFill - f) + " more to unlock the check (" + f + "/" + need_n + ")."; }
    [].forEach.call(document.querySelectorAll("#rdp input.rin, #rdq input.rin"), function(i){ var n = +i.getAttribute("data-n"); i.oninput = function(){ R_.ans[n] = i.value; upd(); }; i.onpaste = function(e){ e.preventDefault(); }; i.oncontextmenu = function(e){ e.preventDefault(); }; });
    function crossOut(){
      /* what is "used" is read from the boxes on the screen, never from remembered answers: a letter is crossed in the list above only while some box really holds it. The boxes themselves show plain letters. */
      D.parts.forEach(function(p, pi){ if (p.qs[0].t !== "sel") return; var used = {}, sels = [];
        p.qs.forEach(function(q){ var c = document.querySelector('select[data-n="' + q.n + '"]'); if (!c) return; sels.push(c); if (c.value) used[c.value] = 1; });
        var pe = document.querySelectorAll('.rpart[data-p="' + pi + '"] [data-l]'); [].forEach.call(pe, function(x){ x.classList.toggle("used", !!used[x.getAttribute("data-l")]); });
        sels.forEach(function(c){ [].forEach.call(c.options, function(o){ if (!o.value) return; o.disabled = false; o.textContent = o.value; }); }); });
    }
    [].forEach.call(document.querySelectorAll("#rdq select.rsel"), function(c){ var n = +c.getAttribute("data-n"); c.onchange = function(){ R_.ans[n] = c.value; var _r = c.closest(".qr"); if (_r) _r.classList.toggle("fld", !!c.value); crossOut(); upd(); }; });
    [].forEach.call(document.querySelectorAll("#rdq .tf, #rdq .mq"), function(g){ var row = g.closest(".qr"), n = +row.getAttribute("data-n");
      [].forEach.call(g.children, function(b){ b.onclick = function(){ R_.ans[n] = b.getAttribute("data-v"); [].forEach.call(g.children, function(x){ x.classList.toggle("sel", x === b); }); row.classList.add("fld"); upd(); }; }); });
    crossOut();
    upd(); rdTools(need);
    el("rck").onclick = function(){ rdCheck(need); };
  }
  function rdSave(){
    var R_ = S.R; if (!R_) return; var d = {sig: "rd", vals: [], at: Date.now(), x: {t0: R_.t0, ans: R_.ans || {}, step: R_.step, mist: R_.mist || 0, rr: R_.rounds || 0, pd: R_.pd || {}, sg: R_.sg || [], only: R_.only == null ? null : R_.only}};
    try { localStorage.setItem(dKey("read"), JSON.stringify(d)); } catch (e) {}
    flushLog("read", {draft: d});
  }
  function rdStep(st){ if (!S.R) return; S.R.step = st; if (st !== "test") rdSave(); }
  /* mistakes allowed on the RETAKE: 2 for Multi-level units 1-8 (long tests), 1 everywhere else; never on the first try */
  function rdAllow(){ return (S.R && S.R.D && S.R.D.parts && !S.R.D.twoPass && S.unit <= 8) ? 2 : 1; }
  function rdCheck(need){
    var R_ = S.R, D = R_.D, all = rdAll(D), bad = [], good = [];
    need.forEach(function(n){ var q = all.filter(function(x){ return x.n === n; })[0]; (rdJudge(q, R_.ans[n]) ? good : bad).push(n); });
    R_.last = {bad: bad, good: good, ans: JSON.parse(JSON.stringify(R_.ans))}; var firstTime = !R_.first; if (!R_.first) R_.first = R_.last;
    R_.rounds = (R_.rounds || 0) + 1; R_.mist = bad.length; if (!firstTime) R_.retaken = true; R_.curTot = need.length;
    var gAll = D.twoPass && !firstTime ? (R_.sg || []).concat(good) : good;
    flushLog("read", firstTime ? {r1: Math.round(100 * good.length / Math.max(1, all.length)), rr: R_.rounds} : {rr: R_.rounds, rl: Math.round(100 * gAll.length / Math.max(1, all.length))});
    if (S.bt) clearInterval(S.bt);
    if (D.twoPass){
      if (firstTime){ if (!bad.length){ R_.second = R_.last; rdAnswers(); } else { rdStep("vocab"); rdResults(); } return; }
      if (bad.length <= 1){
        R_.pd = R_.pd || {}; R_.pd[R_.only] = 1; R_.sg = (R_.sg || []).concat(good); R_.sa = R_.sa || {}; for (var k in R_.last.ans) R_.sa[k] = R_.last.ans[k];
        var nx = rdNextIdx();
        if (nx < 0){ R_.second = {bad: [], good: R_.sg, ans: R_.sa}; rdAnswers(); } else { rdPartDone(R_.only, good.length, need.length, nx); }
      } else { rdStep("vocab"); rdResults(); }
      return;
    }
    if (!bad.length || (!firstTime && bad.length <= rdAllow())){ R_.second = R_.last; rdAnswers(); } else { rdStep("vocab"); rdResults(); }
  }
  function rdPartDone(done, g, tot, nx){
    var R_ = S.R, D = R_.D; rdStep("retake"); R_.only = nx; rdSave();
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · retake</h2>' + rdSteps(4) + '</div><div class="brk" style="padding-top:6px"><div style="max-width:560px;margin:8px auto 0;background:#fff;border:2px solid #9ad8c2;border-radius:18px;padding:24px 28px;text-align:center;box-shadow:0 8px 24px rgba(40,160,120,.15)">'
      + '<div style="font-size:40px">✅</div><div style="font-size:26px;font-weight:800;color:#1b2559;margin:6px 0">' + esc(D.parts[done].tab) + ' passed</div>'
      + '<div style="font-size:17px;color:#2b6b58">' + g + ' of ' + tot + ' correct. Well done.</div>'
      + '<p class="sub" style="margin-top:14px">Next: <b>' + esc(D.parts[nx].tab) + '</b>. You need at least <b>' + (D.parts[nx].qs.length - 1) + ' of ' + D.parts[nx].qs.length + '</b> correct. The answers stay hidden until you pass both.</p>'
      + '<div style="margin-top:20px"><button class="go" id="rpn">Start ' + esc(D.parts[nx].tab) + ' →</button></div></div></div>');
    wide(false); el("cb").onclick = hub; el("rpn").onclick = function(){ R_.t0 = Date.now(); R_.hl = true; R_.ans = {}; rdTest(true); };
  }
  /* after each check the student sees ONLY how many mistakes they made, never which ones and never the answers */
  function rdResults(){
    var R_ = S.R, D = R_.D, n = R_.last.bad.length, tot = D.twoPass && (R_.rounds > 1 || R_.retaken) ? R_.curTot : rdAll(D).length;
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · result</h2>' + rdSteps(1) + '</div><div class="brk" style="padding-top:6px">'
      + '<div style="max-width:560px;margin:8px auto 0;background:#fff;border:2px solid #f0a0a0;border-radius:18px;padding:22px 26px;text-align:left;box-shadow:0 8px 24px rgba(220,60,60,.15)">'
      + '<div style="display:flex;align-items:center;gap:12px"><span style="font-size:34px">📝</span><div><div style="font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#b23a3a;font-weight:700">Reading test · ' + ((R_.rounds > 1 || R_.retaken) ? 'retake' : 'first attempt') + '</div><div style="font-size:30px;font-weight:800;color:#1b2559">' + (tot - n) + ' of ' + tot + ' correct</div></div></div>'
      + '<div style="margin:16px 0 8px;height:14px;border-radius:8px;background:#fbd3d3;overflow:hidden"><div style="height:100%;width:' + Math.round(100 * (tot - n) / tot) + '%;background:linear-gradient(90deg,#ef6b6b,#d64545)"></div></div>'
      + '<div style="font-size:17px;color:#8a2c2c"><b>' + n + '</b> question' + (n > 1 ? "s" : "") + ' to fix. The answers stay hidden.</div></div>'
      + (D.twoPass ? '<p class="sub">' + (R_.retaken ? 'You need <b>at least ' + (tot - 1) + ' of ' + tot + '</b> correct in ' + esc(D.parts[R_.only].tab) + ' to go on. ' : 'On the first try you need <b>every answer</b> right in both passages. ') + 'On the retake you take the passages <b>one at a time</b>: ' + D.parts.filter(function(p, i){ return !(R_.pd && R_.pd[i]); }).map(function(p){ return '<b>' + esc(p.tab) + '</b> needs at least <b>' + (p.qs.length - 1) + ' of ' + p.qs.length + '</b>'; }).join(', then ') + '. The answers stay hidden. Study the vocabulary, pass the 20-question quiz, then retake.</p>' : '<p class="sub">' + ((R_.rounds > 1 || R_.retaken) ? 'On the retake you need <b>at least ' + (tot - rdAllow()) + ' of ' + tot + ' correct</b>.' : '<b>On the retake you will need at least ' + (tot - rdAllow()) + ' of ' + tot + ' correct</b> to see the feedback.') + ' The answers stay hidden. Study the vocabulary, pass the 20-question quiz, then take the whole test again.</p>')
      + '<div style="margin-top:22px"><button class="go" id="rvo">Study the vocabulary →</button></div></div>');
    wide(false); el("cb").onclick = hub;
    el("rvo").onclick = function(){ rdVocab(); };
  }
  function rdVocab(){
    var D = S.R.D; rdStep("vocab");
    function card(x, c){ var eg = (D.eg && D.eg[String(x[0]).toLowerCase()]) || ""; return '<div class="vc ' + c + '"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><em>' + esc(x[2]) + '</em>' + (eg ? '<i>“' + esc(eg) + '”</i>' : "") + '</div>'; }
    var xs = D.x || [], ps = D.pw || [];
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · study</h2>' + rdSteps(2) + '</div>'
      + '<p class="sub" style="text-align:left;margin:4px 0">Learn every word and chunk below, the ones from the book <b>and</b> the new ones. The quiz has 20 questions and you need <b>18</b>.</p>'
      + '<div class="vh">Vocabulary from your Unit ' + S.unit + ' book</div><div class="vgrid">' + D.v.map(function(x){ return card(x, ""); }).join("") + '</div>'
      + '<div class="vh">Unit ' + S.unit + ' power chunks' + (D.topic ? ' · ' + esc(D.topic) : '') + '</div><div class="vgrid">' + D.c.map(function(x){ return card(x, "c"); }).join("") + '</div>'
      + (ps.length ? '<div class="vh">⭐ New words and chunks from your passage · not in the book</div><div class="vgrid">' + ps.map(function(x){ return card(x, "c"); }).join("") + '</div>' : "")
      + (xs.length ? '<div class="vh">⭐ Extra words, collocations and chunks · new for you</div><div class="vgrid">' + xs.map(function(x){ return card(x, "c"); }).join("") + '</div>' : "")
      + '<div style="text-align:center;margin:22px 0 10px"><button class="go" id="rrt">I am ready: start the 20-question quiz →</button></div>');
    wide(false); el("cb").onclick = hub; el("rrt").onclick = function(){ rdQuiz(); };
  }
  function shuf(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rdQuiz(){
    var R_ = S.R, D = R_.D; rdStep("quiz");
    var bk = D.v.concat(D.c), ps = D.pw || [], xs = ps.length ? ps : (D.x || []), pool = bk.concat(xs);
    var nx = Math.min(xs.length, ps.length ? 10 : 11), pick = shuf(xs).slice(0, nx).concat(shuf(bk).slice(0, 20 - nx));
    if (pick.length < 20) pick = pick.concat(shuf(pool.filter(function(p){ return pick.indexOf(p) < 0; })).slice(0, 20 - pick.length));
    pick = shuf(pick);
    var Q = pick.map(function(it, i){
      var ty = i % 3, others = shuf(pool.filter(function(p){ return p !== it; })).slice(0, 3);
      var stem, ans, opts;
      if (ty === 0){ stem = 'What does <b>“' + esc(it[0]) + '”</b> mean?'; ans = it[1]; opts = others.map(function(o){ return o[1]; }); }
      else if (ty === 1){ stem = 'Which word or phrase means: <b>“' + esc(it[1]) + '”</b>?'; ans = it[0]; opts = others.map(function(o){ return o[0]; }); }
      else { stem = 'Which word or phrase matches the Uzbek: <b>“' + esc(it[2]) + '”</b>?'; ans = it[0]; opts = others.map(function(o){ return o[0]; }); }
      opts.push(ans); return {stem: stem, ans: ans, opts: shuf(opts)};
    });
    var A = {};
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · vocabulary quiz</h2>' + rdSteps(3) + '</div>'
      + '<p class="sub" style="text-align:left;margin:4px 0">20 questions. You need <b>18</b> to move on. You will see only your score.</p>'
      + Q.map(function(q, i){ return '<div class="qr" data-i="' + i + '"><div class="qn">' + (i + 1) + '</div><div class="qb"><div class="qt">' + q.stem + '</div><div class="mq">' + q.opts.map(function(o, k){ return '<button type="button" class="mo" data-k="' + k + '">' + esc(o) + '</button>'; }).join("") + '</div></div></div>'; }).join("")
      + '<div class="rbar"><button class="go" id="rqs" disabled>Submit the quiz</button><small id="rqh"></small></div>');
    wide(false); el("cb").onclick = hub;
    [].forEach.call(document.querySelectorAll(".qr .mq"), function(g){ var i = +g.parentNode.parentNode.getAttribute("data-i");
      [].forEach.call(g.children, function(b){ b.onclick = function(){ A[i] = +b.getAttribute("data-k"); [].forEach.call(g.children, function(x){ x.classList.toggle("sel", x === b); }); var n = Object.keys(A).length; el("rqs").disabled = n < 20; el("rqh").textContent = n < 20 ? (20 - n) + " left" : "Ready."; }; }); });
    el("rqs").onclick = function(){
      var sc = 0; Q.forEach(function(q, i){ if (q.opts[A[i]] === q.ans) sc++; });
      var ok = sc >= 18, vc = ok ? "#0c9c84" : "#2f6fed";
      page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · word check</h2>' + rdSteps(3) + '</div><div class="brk" style="padding-top:6px"><div class="rsc"><div class="ring" style="--c:' + vc + ';--a:' + (sc * 5) + '%"><div><b style="font-size:46px;color:' + vc + '">' + sc + '/20</b><small>words known · need 18</small></div></div></div>'
        + '<h1 class="bh" style="font-size:34px">' + (ok ? (D.twoPass ? "Word check passed! Now the retake, one passage at a time." : "Word check passed! Now the whole reading test again.") : "Almost there. A little more practice with the words.") + '</h1>'
        + '<p class="sub">' + (ok ? (D.twoPass ? 'You will take ' + esc(D.parts[rdNextIdx() < 0 ? 0 : rdNextIdx()].tab) + ' first.' : 'Now answer ALL the questions again.') : "Tip: read each word with its Uzbek meaning, say it aloud, then try to use it in a sentence. You need 18 out of 20; a new set of questions is waiting.") + '</p>'
        + '<div style="margin-top:22px"><button class="go" id="rnx">' + (ok ? (D.twoPass ? "Start the retake →" : "Start the full retake →") : "Study again →") + '</button></div></div>');
      wide(false); el("cb").onclick = hub;
      el("rnx").onclick = function(){ if (ok){ R_.t0 = Date.now(); R_.hl = true; R_.ans = {}; R_.step = "quiz"; if (D.twoPass){ R_.pd = R_.pd || {}; R_.only = rdNextIdx(); } rdTest(true); } else rdVocab(); };
    };
  }
  /* safety net: the instruction can never allow fewer words than the longest correct answer needs */
  function wlim(items, def){ var m = 1; (items || []).forEach(function(q){ var a = q.a && q.a[0] ? String(q.a[0]).split(/\s+/).filter(function(w){ return !/^[\d.,%]+$/.test(w); }).length : 1; if (a > m) m = a; });
    if (m <= 1) return def; var n = m === 2 ? "TWO" : m === 3 ? "THREE" : String(m); return "NO MORE THAN " + n + " WORDS" + (/NUMBER/.test(def) ? " AND/OR A NUMBER" : ""); }
  function rdAnswers(){
    var R_ = S.R, D = R_.D, all = rdAll(D), f = R_.first, s2 = R_.second, tot = all.length;
    var fin = {}; all.forEach(function(q){ fin[q.n] = R_.skBest ? s2.good.indexOf(q.n) >= 0 : (s2.good.indexOf(q.n) >= 0 || f.good.indexOf(q.n) >= 0); });
    var g1 = f.good.length, g2 = Object.keys(fin).filter(function(k){ return fin[k]; }).length;
    var cards = all.map(function(q){ var ok1 = f.good.indexOf(q.n) >= 0, ok2 = fin[q.n], ya = (s2.ans && s2.ans[q.n]) || f.ans[q.n] || "", cls = ok2 ? "gd" : "bd";
      return '<div class="acard ' + cls + '"><div class="qn">' + q.n + '</div><div><p>' + (q.q ? '<b>' + esc(q.q) + '</b>' : "") + '</p>'
        + (ok2 ? '' : '<span class="yr">' + esc(ya || "no answer") + '</span>') + '<span class="ky">' + esc(keyTxt(q, D)) + (q.a.length > 1 ? ' <small style="font-weight:600">(also: ' + esc(q.a.slice(1).join(", ")) + ')</small>' : "") + '</span>'
        + '<p>' + esc(q.ex) + '</p>' + (ok1 ? '' : ok2 ? '<p style="color:#0b7a66;font-weight:700">✔ Fixed in the retake. Nice!</p>' : '') + '</div></div>'; }).join("");
    (D.t || []).forEach(function(q){ var m = D.tb.filter(function(r){ return (r.feat + r.note).indexOf("{" + q.n + "}") >= 0; })[0]; if (m) q.q = m.name + ": " + (m.feat + " / " + m.note).replace(/<br>/g, " / ").replace(/<[^>]+>/g, "").replace(/\{(\d+)\}/g, "(" + "$1" + ") ____"); });
    var phd = {}; if (D.twoPass) D.parts.forEach(function(p){ phd[p.qs[0].n] = p.head.toLowerCase().indexOf(p.tab.toLowerCase()) === 0 ? p.head : p.tab + " · " + p.head; });
    cards = all.map(function(q){ var ok1 = f.good.indexOf(q.n) >= 0, ok2 = fin[q.n], ya = (s2.ans && s2.ans[q.n]) || f.ans[q.n] || "", cls = ok2 ? "gd" : "bd";
      return (phd[q.n] ? '<h3 style="margin:22px 0 8px;color:#1b2559">' + esc(phd[q.n]) + '</h3>' : '') + '<div class="acard ' + cls + '"><div class="qn">' + q.n + '</div><div><p><b>' + esc(q.q || "") + '</b></p>'
        + (ok2 ? '' : '<span class="yr">' + esc(ya || "no answer") + '</span>') + '<span class="ky">' + esc(keyTxt(q, D)) + '</span>' + (q.a.length > 1 ? '<small style="color:#3d4f80;font-weight:600">also accepted: ' + esc(q.a.slice(1).join(", ")) + '</small>' : "")
        + '<p>' + esc(q.ex) + '</p>' + (!ok1 && ok2 ? '<p style="color:#0b7a66;font-weight:700">✔ Fixed in the retake. Nice!</p>' : '') + '</div></div>'; }).join("");
    page(top("← Unit") + '<div class="rdh"><h2>📖 Reading · answers & explanations</h2>' + rdSteps(5) + '</div>'
      + '<div class="brk" style="padding:4px 0 8px"><div class="fst" style="opacity:1;animation:none">' + (R_.skBest ? (s2 === f ? '' : '<div><b>' + g1 + '/' + tot + '</b><span>first try</span></div>') + '<div><b style="color:#0c9c84">' + g2 + '/' + tot + '</b><span>your best result</span></div>' : '<div><b>' + g1 + '/' + tot + '</b><span>first try</span></div><div><b style="color:#0c9c84">' + g2 + '/' + tot + '</b><span>after the retake</span></div><div><b>' + (g2 - g1 >= 0 ? "+" + (g2 - g1) : g2 - g1) + '</b><span>improvement</span></div>') + '</div></div>'
      + (R_.skBest ? '<p class="sub" style="text-align:center;margin:0 0 10px">Your teacher moved you on. This is your best result so far, with every answer and explanation.</p>' : '')
      + cards + '<div style="text-align:center;margin:20px 0 30px"><button class="go" id="rfin">Finish the reading →</button></div>');
    wide(false); el("cb").onclick = hub;
    el("rfin").onclick = function(){ S.rdRes = S.rdRes || {}; S.rdRes[S.unit] = {first: g1, final: g2, total: tot, secs: Math.round((Date.now() - R_.t0) / 1000)}; readingDone(); };
  }

  /* ---------- writing drilling: write, get feedback from the essay checker, rewrite, repeat ---------- */
  function wrLoad(){
    if (S.FB && S.FBu === S.unit) return Promise.resolve(S.FB);
    return getFile("c" + S.unit + "_essay", "essay" + S.unit + ".js").then(function(b){ var FB = (new Function(new TextDecoder().decode(b) + "\nreturn FB;"))(); S.FB = FB; S.FBu = S.unit; return FB; });
  }
  function wrTrack(){ if (S.trk && S.trku === S.unit) return Promise.resolve(S.trk); return Promise.resolve(R("nv_stage", {tok: O.tok, u: S.unit})).then(function(r){ S.trku = S.unit; return (S.trk = r && r.track === "ml" ? "ml" : "ie"); }, function(){ S.trku = S.unit; return (S.trk = "ie"); }); }
  function wrScore(W, tr){ return tr === "ml" ? W.m75.total : W.total; }
  function wrSan(tr, x){ return tr === "ml" ? String(x).replace(/band\s*\d+(\.\d)?\+?/ig, "the top mark").replace(/\bband\b/ig, "mark") : x; }
  function startWriting(){ if (!opn("write")) return hub(); S.cur = "write";
    page(top() + '<div class="hero"><h2>Loading the writing…</h2></div>'); el("cb").onclick = hub;
    Promise.all([wrLoad(), wrTrack(), syncP(), teacherFlag()]).then(function(r){
      var FB = r[0], tr = r[1], P = FB.ESSAY[tr];
      S.W = {need: tr === "ml" ? 180 : 250, FB: FB, P: P, tr: tr, ideas: [-1, -1], own: ["", ""], text: "", att: [], t0: Date.now(), mins: tr === "ml" ? 30 : 40};
      var dw = loadDraft("write"); if (dw && dw.x && Date.now() - (dw.at || 0) < 12 * 3600 * 1000){ if (dw.x.t0) S.W.t0 = dw.x.t0 + awayShift(dw.x.t0, dw.at); if (dw.x.ideas) S.W.ideas = dw.x.ideas; if (dw.x.own) S.W.own = dw.x.own; if (dw.x.text) S.W.text = dw.x.text; }
      var back = false;
      if (dw && dw.x && Date.now() - (dw.at || 0) < 12 * 3600 * 1000 && dw.x.att && dw.x.att.length){ try { S.W.att = dw.x.att.map(wrRebuild); back = true; } catch (e) { S.W.att = []; } }
      if (back){ var la = S.W.att[S.W.att.length - 1], mid = dw.x.text && dw.x.text.trim() && dw.x.text !== la.text; S.W.mode = "fb"; if (mid){ S.W.text = dw.x.text; wrRewrite(dw.x.text); } else wrFeedback(); }
      else wrFirst();
      try { [0, 1].forEach(function(sd){ var i = S.W.ideas[sd]; if (i >= 0){ var b = document.querySelector('.widea[data-s="' + sd + '"][data-i="' + i + '"]'); if (b) b.onclick(); } });
        [].forEach.call(document.querySelectorAll(".wown"), function(oi, k){ if (S.W.own[k] && !oi.value) oi.value = S.W.own[k]; }); } catch (e) {}
    }).catch(function(){ page(top() + '<div class="card warn"><h2>The writing is not ready yet</h2><p>Please ask your teacher.</p></div>'); el("cb").onclick = hub; });
  }
  function wrSteps(){
    var A = S.W.att, h = '<div class="rds"><span class="' + (A.length ? "dn" : "cu") + '">' + (A.length ? "✔ " : "") + '1 · Write</span>';
    A.forEach(function(a, i){ var d = i ? a.sc - A[i - 1].sc : 0; h += '<span class="' + (i === A.length - 1 && S.W.mode === "fb" ? "cu" : "dn") + '">' + (i ? "↻ Rewrite " + i : "✓ Feedback") + ' · ' + a.sc + (i ? (d >= 0 ? " ▲" + d : " ▼" + Math.abs(d)) : "") + '</span>'; });
    if (S.W.mode === "rw" || S.W.mode === "first" && A.length) h += '<span class="cu">↻ Rewrite ' + A.length + '</span>';
    return h + '</div>';
  }
  /* a clock restored from a draft: add the time the page was closed or the power was off (since the last beat on this device) */
  function awayShift(t0, at){
    if (!t0 || !S.loadAt || t0 >= S.loadAt) return 0;
    var b = S.prevBeat || at || 0; if (!b) return 0; var g = Date.now() - b; return g > 0 ? g : 0;
  }
  function wrTimer(){
    if (S.bt) clearInterval(S.bt); var W = S.W, lim = W.mins * 60;
    function tk(){ var e = el("rtm"); if (!e){ clearInterval(S.bt); return; } var s_ = (Date.now() - W.t0) / 1000, left = lim - s_;
      if (left >= 0){ e.textContent = "⏱ " + mmss(left); e.classList.remove("late"); } else { e.textContent = "⏱ +" + mmss(-left); e.classList.add("late"); } }
    tk(); S.bt = setInterval(tk, 500);
  }
  function wrEditor(leftHtml, init){
    var W = S.W, FB = W.FB, NEED = W.need;
    page(top("← Unit") + '<div class="rdh"><h2>✍️ Writing · Unit ' + S.unit + ' · ' + esc(W.P.title) + '</h2>' + wrSteps() + hlTip() + '<div class="rtm" id="rtm">⏱</div></div>'
      + '<div class="rsp"><div class="rpn hlz" id="rdp">' + leftHtml + '</div><div class="rpn q" id="rdq"><div class="wrh">Your answer' + (window.__NNT_TEACHER ? ' 👑 paste on' : '') + ' · ' + (W.tr === "ml" ? "180–200 words" : "at least " + NEED + " words") + '</div>'
      + '<textarea id="wtx" class="wrta" spellcheck="false" autocomplete="off" placeholder="Start writing here…"></textarea>'
      + '<div class="wrm"><b id="wcn">0 words</b><span id="wnd"></span><span id="wpr"></span></div></div></div>'
      + '<div class="rbar rbfix" style="max-width:none"><button class="go" id="wck" disabled>Check my writing</button><small id="whint"></small></div>');
    wide(true); wrTimer(); el("cb").onclick = function(){ if (S.bt) clearInterval(S.bt); wide(false); hub(); };
    var ta = el("wtx"); ta.value = init || ""; ta.onpaste = function(e){ e.preventDefault(); }; ta.ondrop = function(e){ e.preventDefault(); }; ta.oncontextmenu = function(e){ e.preventDefault(); }; noPaste(ta);
    function upd(){
      var tx = ta.value, n = FB.words(tx), u = FB.used(tx); W.text = tx;
      el("wcn").textContent = n + " word" + (n === 1 ? "" : "s"); el("wnd").textContent = n >= NEED ? (W.tr === "ml" && n > 200 ? "a bit long · aim for 180–200" : "enough ✓") : (NEED - n) + " more words needed";
      var pw = tx.split(/\n+/).map(function(x){ return FB.words(x); }).filter(function(x){ return x > 0; }); el("wpr").textContent = pw.length ? "paragraphs: " + pw.join(" + ") : "";
      var wl = W.nextAt ? Math.ceil((W.nextAt - Date.now()) / 1000) : 0;
      el("wck").disabled = (n < NEED && !O.nofloor) || wl > 0 || !!W.busy; el("whint").textContent = wl > 0 ? "⏳ The next check opens in " + mmss(wl) + ". Use this time to apply the feedback." : n < NEED ? "The check unlocks at " + NEED + " words." : "Ready. You can keep improving it before you check.";
      [].forEach.call(document.querySelectorAll(".wch span"), function(c){ c.classList.toggle("on", u.indexOf(c.getAttribute("data-c")) > -1); });
    }
    ta.oninput = upd; W.upd = upd; upd(); ta.focus();
    if (S.wi) clearInterval(S.wi); S.wi = setInterval(function(){ if (!el("wtx")){ clearInterval(S.wi); return; } if (W.nextAt) upd(); }, 1000);
    el("wck").onclick = function(){ wrCheck(); };
  }
  function wrFirst(){
    var W = S.W, P = W.P, FB = W.FB; W.mode = "first";
    function side(k, lab, cls){ var h = '<div class="wrsd">' + lab + '</div>'; [k, k + 1].forEach(function(i){ h += '<button type="button" class="widea ' + cls + '" data-i="' + i + '" data-s="' + (k / 2) + '"><b>Idea ' + (i + 1) + '</b>' + esc(P.ideas[i].t) + '</button>'; });
      return h + '<button type="button" class="widea own ' + cls + '" data-i="' + (4 + k / 2) + '" data-s="' + (k / 2) + '"><b>✏️ Your own idea</b>Write your own idea here</button><input type="text" class="rin wown" id="own' + (k / 2) + '" maxlength="140" placeholder="Type your idea in one short sentence…" style="display:none" spellcheck="false" autocomplete="off">'; }
    var left = '<h1 class="rpt" style="font-size:30px">' + esc(P.title) + '</h1><div class="qgh"><span class="qi">📝</span><div><b>' + esc(P.q) + '</b><small>' + esc(P.how) + '</small></div></div>'
      + '<div class="vh">' + esc(P.sh || "Pick one idea from each side") + '</div>' + side(0, (P.sl || ["👍 One side", "👎 The other side"])[0], "s1") + side(2, (P.sl || ["👍 One side", "👎 The other side"])[1], "s2")
      + '<div class="vh">Useful phrases</div><div class="wpb">' + FB.PHRASES.concat(P.handy ? [{h: "Handy phrases for this topic", l: P.handy}] : []).map(function(g){ return '<div><h4>' + esc(g.h) + '</h4><ul>' + g.l.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></div>'; }).join("") + '</div>'
      + '<div class="vh">Unit ' + S.unit + ' words and chunks · they turn green when you use them</div><div class="wch">' + FB.CHUNKS.map(function(c){ return '<span data-c="' + esc(c[0]) + '">' + esc(/^handy topic phrases$/i.test(c[0]) ? "any handy phrase above" : c[0]) + '</span>'; }).join("") + '</div>';
    wrEditor(left, W.text);
    [].forEach.call(document.querySelectorAll(".widea"), function(bt){ bt.onclick = function(){ var sd = +bt.getAttribute("data-s"); W.ideas[sd] = +bt.getAttribute("data-i");
      [].forEach.call(document.querySelectorAll('.widea[data-s="' + sd + '"]'), function(x){ x.classList.toggle("on", x === bt); }); var oi = el("own" + sd); oi.style.display = bt.classList.contains("own") ? "block" : "none"; if (bt.classList.contains("own")) oi.focus(); }; });
    [].forEach.call(document.querySelectorAll(".wown"), function(oi, k){ oi.oninput = function(){ W.own[k] = oi.value; }; });
  }
  /* the AI marker (server side). Any failure returns null and the standard checker's marks are used, so a student is never blocked */
  /* the marker must never contradict its own earlier advice: a suggestion the student followed is not flagged again, and the original is not suggested back */
  function aiHist(){ var h = []; ((S.W && S.W.att) || []).forEach(function(a){ ((a.ai && a.ai.fix) || []).forEach(function(f){ if (f && f.bad && f.fix) h.push({bad: String(f.bad), fix: String(f.fix)}); }); }); return h.slice(-40); }
  function aiConsistent(list, text, hist){
    var nm = function(x){ return String(x).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }, T = " " + nm(text) + " ";
    return (list || []).filter(function(f){
      var fb = nm(f.bad), ff = String(f.fix).split(/\s*\/\s*/).map(nm);
      return !hist.some(function(h){
        var hb = nm(h.bad), hf = String(h.fix).split(/\s*\/\s*/).map(nm);
        var followed = hf.some(function(a){ return a && (a === fb || (a.length > 3 && (" " + a + " ").indexOf(" " + fb + " ") > -1 && T.indexOf(" " + a + " ") > -1)); });
        var revert = ff.some(function(a){ return a && a === hb; }) && hf.indexOf(fb) > -1;
        return followed || revert;
      });
    });
  }
  function aiMark(){
    var P = window.PORTAL, Wd = S.W; if (!P || !O || !O.tok || !window.AbortController) return Promise.resolve(null);
    var prev = Wd.att.length ? Wd.att[Wd.att.length - 1] : null, ctl = new AbortController(), t = setTimeout(function(){ ctl.abort(); }, 95000);
    var sc = function(r){ return Wd.tr === "ml" ? {ta: r.m75.ta, cc: r.m75.cc, gr: r.m75.gr, lr: r.m75.lr, total: r.m75.total} : {ta: r.ta, cc: r.cc, gr: r.gr, lr: r.lr, total: r.total}; };
    return fetch(P.URL + "/functions/v1/essay-check", {method: "POST", signal: ctl.signal, headers: {"Content-Type": "application/json", "apikey": P.KEY},
      body: JSON.stringify({tok: O.tok, u: S.unit, track: Wd.tr, topic: Wd.P.q, text: Wd.text, units: (Wd.FB.CHUNKS || []).map(function(c){ return c[0]; }), prev: prev ? {text: prev.text, scores: sc(prev.W), nraw: prev.ai && prev.ai.nraw} : null, hist: aiHist()})})
      .then(function(r){ return r.json().then(function(j){ if (j) j._http = r.status; return j; }); }).then(function(j){ clearTimeout(t); if (j && j.ok) Wd.nextAt = j.nextWait ? Date.now() + j.nextWait * 1000 : 0; if (j && j.err === "wait"){ Wd.nextAt = Date.now() + (j.wait || 60) * 1000; return {wait: j.wait || 60}; } if (j && j.ok && j.fix) j.fix = aiConsistent(j.fix, Wd.text, aiHist()); window.__aiErr = j && j.ok ? "" : j ? ("http " + j._http + " · " + (j.err || "?") + (j.status ? " " + j.status : "") + (j.detail ? " · " + j.detail : "")) : "empty reply"; return j && j.ok && j.scores && !j.junk ? j : null; }).catch(function(e){ clearTimeout(t); window.__aiErr = "network: " + (e && e.name === "AbortError" ? "timeout" : e && e.message || "failed"); return null; });
  }
  /* every checked essay is kept on this phone AND on the server, so after a power cut the student comes back to their marks and feedback */
  function wrSaveAtt(){ var x = draftExtra(); if (!x || !S.W) return; var d = {sig: "w-att", vals: [], at: Date.now(), x: x}; try { localStorage.setItem(dKey("write"), JSON.stringify(d)); } catch (e) {} S.dsrv = Date.now(); flushLog("write", {draft: d}); }
  function wrRebuild(a){
    var W = S.W, r = W.FB.analyseEssay(a.text, W.tr, W.ideas); ["good", "better"].forEach(function(k){ if (r[k]) r[k] = r[k].map(function(x){ return wrSan(W.tr, x); }); }); if (!r.m75) r.m75 = {ta: 0, cc: 0, gr: 0, lr: 0, total: 0};
    if (a.ai && a.ai.scores){ var s = a.ai.scores; if (W.tr === "ml") r.m75 = {ta: s.ta, cc: s.cc, gr: s.gr, lr: s.lr, total: s.total}; else { r.ta = s.ta; r.cc = s.cc; r.gr = s.gr; r.lr = s.lr; r.total = s.total; } }
    return {W: r, sc: wrScore(r, W.tr), text: a.text, ai: a.ai || null, aiErr: ""};
  }
  function wrCheck(){
    var W = S.W; if (W.busy || (W.nextAt && W.nextAt > Date.now())) return;
    var r = W.FB.analyseEssay(W.text, W.tr, W.ideas); ["good", "better"].forEach(function(k){ if (r[k]) r[k] = r[k].map(function(x){ return wrSan(W.tr, x); }); });
    if (!r.m75) r.m75 = {ta: 0, cc: 0, gr: 0, lr: 0, total: 0};  /* junk or empty text returns early without the 75-mark scores */
    function done(ai){
      if (ai && ai.wait){ W.busy = false; var bw = el("wck"); if (bw) bw.textContent = "Check my writing"; if (W.upd) W.upd(); return; }
      if (!ai && !r.empty && !r.tooShort && !r.junk && !O.nofloor){
        /* the marker did not answer (time-out, busy, network): NO mark is given. A guessed score must never count towards the pass mark. The essay stays on screen. */
        W.busy = false; var bf = el("wck"); if (bf) bf.textContent = "Check my writing"; if (W.upd) W.upd();
        var wh = el("whint"); if (wh) wh.textContent = "⚠️ The marker did not answer this time, so no mark was given. Nothing is lost and your essay is kept. Press Check my writing again.";
        return;
      }
      if (ai){ var s = ai.scores; if (W.tr === "ml") r.m75 = {ta: s.ta, cc: s.cc, gr: s.gr, lr: s.lr, total: s.total}; else { r.ta = s.ta; r.cc = s.cc; r.gr = s.gr; r.lr = s.lr; r.total = s.total; } }
      W.busy = false; W.att.push({W: r, sc: wrScore(r, W.tr), text: W.text, ai: ai || null, aiErr: ai ? "" : (window.__aiErr || "")}); W.mode = "fb"; try { wrSaveAtt(); } catch (e) {} wrFeedback();
    }
    if (r.empty || r.tooShort || r.junk || O.nofloor && !/[a-z]/i.test(W.text)) return done(null);
    W.busy = true; var b = el("wck"); if (b){ b.disabled = true; b.textContent = "Marking your essay… this takes a minute or two"; }
    aiMark().then(done);
  }
  /* the tailored coaching written for this student's own essay by the AI marker */
  function aiCoach(a, ml){
    var G = a.ai, W = a.W, e = function(x){ return esc(wrSan(S.W.tr, x)); };
    var crit = wrCrit(W, ml).map(function(c){ return {k: c[0], r: c[1] / c[2]}; }).sort(function(x, y){ return x.r - y.r; });
    var NAME = {TA: "Answering the question", CC: "Organisation", GR: "Grammar", LR: "Vocabulary"}, h = '<div class="wsec" style="padding:14px 16px"><h3>🎯 What to do to raise your mark</h3><p class="sub" style="margin:2px 0 6px">Start with the first item: it is what is holding your mark down.</p>' + (S.W && S.W.nextAt && S.W.nextAt > Date.now() ? '<p class="sub" style="margin:2px 0 8px"><b>⏳ Do the whole list in one go.</b> The next check opens in a few minutes, so apply everything below first.</p>' : "");
    crit.forEach(function(c, i){ var L = (G.coach && G.coach[c.k]) || []; if (!L.length) return; if (i === 2) h += '<details style="margin:8px 0"><summary class="sub" style="cursor:pointer">More to improve</summary>';
      h += '<div style="margin:10px 0"><b>' + NAME[c.k] + '</b><ol style="margin:4px 0 0 20px;padding:0">' + L.slice(0, i < 2 ? 4 : 3).map(function(x){ return '<li style="margin:5px 0">' + e(x) + '</li>'; }).join("") + '</ol></div>'; });
    if (crit.length > 2) h += '</details>';
    if (G.good && G.good.length) h += '<div style="margin-top:10px"><b>✅ You did well</b><ul style="margin:4px 0 0 20px;padding:0">' + G.good.map(function(x){ return '<li>' + e(x) + '</li>'; }).join("") + '</ul></div>';
    if (G.fix && G.fix.length) h += '<div style="margin-top:10px"><b>🔧 Fix these</b><ul style="margin:4px 0 0 20px;padding:0">' + G.fix.map(function(f){ return '<li><span class="wbd">' + e(f.bad) + '</span> → <span class="wfx">' + e(f.fix) + '</span><small style="display:block">' + e(f.why) + '</small></li>'; }).join("") + '</ul></div>';
    if (G.next) h += '<p style="margin-top:10px"><b>➡️ Next time:</b> ' + e(G.next) + '</p>';
    return h + '</div>';
  }
  function gvP(ttl, emo, G){
    var esc = function(x){ return ESC0(wrSan(S.W.tr, x == null ? "" : x)); };
    var li = function(x){ return '<li>' + esc(x) + '</li>'; };
    var h = '<div class="wgv"><h3>' + emo + ' ' + ttl + '</h3><div class="wgh">✅ You did well</div><ul>' + G.good.map(li).join("") + '</ul><div class="wgh">🔧 Fix these</div>';
    if (!G.fix.length) h += '<p>No mistakes found here. Great!</p>';
    else h += '<ul>' + G.fix.map(function(f){ return '<li><b>' + esc(f.cat) + (f.count ? ' (' + f.count + ')' : '') + '</b><br><span class="wbd">' + esc(f.bad) + '</span> → <span class="wfx">' + esc(f.fix) + '</span>' + (f.extra ? '<br><span class="wbd">' + esc(f.extra.bad) + '</span> → <span class="wfx">' + esc(f.extra.fix) + '</span>' : '') + '<small>' + esc(f.why) + '</small></li>'; }).join("") + '</ul>';
    return h + '<div class="wgh">➡️ Next time</div><p>' + esc(G.next) + '</p></div>';
  }
  function wrNeed(Wd){ return Wd.tr === "ml" ? {n: 51, show: "51 / 75"} : {n: 6, show: "6 / 9"}; }
  function wrBest(A){ var b = 0; A.forEach(function(x){ if (x.sc > b) b = x.sc; }); return b; }
  /* the essay handed in must itself be marked by the marker and reach the pass mark: not an earlier draft, not a guessed score */
  function wrCanFinish(){ var Wd = S.W, A = Wd.att; if (O.nofloor) return A.length >= 1; return A.some(function(x){ return !!x.ai; }); }  /* no pass mark any more: one marked essay is enough, one optional rewrite, optional drill */
  function wrCanRw(){ var A = S.W.att; return A.length < 2 || !A.some(function(x){ return !!x.ai; }); }
  /* the student's own text with the AI's real mistakes underlined in red and the corrected words in green */
  function aiEssay(text, fixes){
    var T = String(text || ""), M = [];
    (fixes || []).forEach(function(f){ var i = T.indexOf(f.bad); if (i < 0 || !f.bad) return; M.push({i: i, j: i + f.bad.length, fix: f.fix}); });
    M.sort(function(x, y){ return x.i - y.i || (y.j - y.i) - (x.j - x.i); });
    var out = "", pos = 0;
    M.forEach(function(m){ if (m.i < pos) return; out += esc(T.slice(pos, m.i)) + '<u class="err">' + esc(T.slice(m.i, m.j)) + '</u> <span class="okfx">(' + esc(m.fix) + ')</span>'; pos = m.j; });
    return out + esc(T.slice(pos));
  }
  function wrDetail(a){
    var W = a.W, NEED = S.W.need, h = "", nt = [];
    if (W.junk) nt.push("This does not look like real English writing, so the mark is 0 and there are no corrections. Write real sentences about the topic."); else if (W.empty) nt.push("You wrote nothing, so the mark is 0."); else if (W.tooShort) nt.push("Only " + W.n + " words. Under 10 words cannot be marked, so the mark is 0."); else if (W.n < NEED) nt.push(W.n + " of " + NEED + " words, so the mark was lowered.");
    if (nt.length) h += '<div class="card warn">' + nt.map(esc).join("<br>") + '</div>';
    if (!W.empty && !W.tooShort){
      h += '<div class="wsec" style="padding:14px 16px">' + nntCrit(W, S.W.tr === "ml", ESC0, function(x){ return wrSan(S.W.tr, x); }) + '</div>';
    }
    var aiH = a.ai ? aiEssay(a.text, a.ai.fix) : null;
    h += '<div class="wsec"><h3>✍️ Your writing</h3><div class="wlg"><u>red</u> = mistake <span>(green = correct version)</span>' + (aiH ? '' : ' · amber dotted = please check · green highlight = unit word') + '</div>' + (a.text.trim() ? '<div class="wess">' + (aiH || W.html) + '</div>' : '<p>Nothing written.</p>') + '</div>';
    return h;
  }
  /* what holds the mark back: the two weakest criteria with one concrete job each, and the change since the last try */
  function wrCrit(W, ml){ return ml ? [["TA", W.m75.ta, 19], ["CC", W.m75.cc, 19], ["GR", W.m75.gr, 19], ["LR", W.m75.lr, 18]] : [["TA", W.ta, 9], ["CC", W.cc, 9], ["GR", W.gr, 9], ["LR", W.lr, 9]]; }
/* NNT coach: concrete, personal advice from the student's own text. Shared by the class writing and the home summary.
   NNTcoach(text, r, o) -> html.  r = FB.analyseEssay result; o = {kind: "essay"|"summary", ml: bool, FB: engine, prev: {text, r}|null, esc: fn} */
function NNTcoach(text, r, o){
  var esc = o.esc || function(x){ return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }, ml = !!o.ml, FB = o.FB, sum = o.kind === "summary";
  if (!r || r.empty || r.tooShort || r.junk) return "";
  function words(s){ return (String(s).match(/[A-Za-z’'-]+/g) || []).length; }
  function q(s, k){ s = String(s).replace(/\s+/g, " ").trim(); var w = s.split(" "); return "«" + esc(w.length > (k || 9) ? w.slice(0, k || 9).join(" ") + " …" : s) + "»"; }
  function cnt(re, s){ return (s.match(re) || []).length; }
  function facts(text, r){
    var T = String(text || ""), F = {};
    F.paras = T.split(/\n+/).map(function(x){ return x.trim(); }).filter(function(x){ return words(x) > 0; });
    F.pw = F.paras.map(words);
    F.sents = (T.replace(/\s+/g, " ").match(/[^.!?]+[.!?]*/g) || []).map(function(x){ return x.trim(); }).filter(function(x){ return words(x) > 0; });
    F.n = words(T); F.avg = F.n / Math.max(1, F.sents.length);
    F.op = /\b(in my (opinion|view)|i (firmly |strongly )?(believe|think|agree|disagree|feel|would argue)|to my mind|personally)\b/i.test(T);
    F.ex = /\b(for example|for instance|such as|e\.g\.)\b/i.test(T);
    F.co = /\b(in conclusion|to conclude|to sum up|in summary|overall|all in all)\b/i.test(F.paras.length ? F.paras[F.paras.length - 1] : "");
    F.rsn = cnt(/\b(because|since|as a result|therefore|which means|this means|so that|due to|leads? to|thanks to|consequently)\b/gi, T);
    var LK = ["however", "moreover", "furthermore", "in addition", "as a result", "therefore", "although", "while", "whereas", "for example", "for instance", "on the other hand", "in contrast", "nevertheless", "consequently", "besides", "meanwhile", "firstly", "secondly", "finally", "in conclusion", "because", "so that", "which"];
    F.lk = LK.filter(function(l){ return new RegExp("\\b" + l + "\\b", "i").test(T); }); F.lkNo = LK.filter(function(l){ return F.lk.indexOf(l) < 0; });
    F.struct = {"a sentence with although / while / whereas": /\b(although|though|while|whereas)\b/i.test(T), "a sentence with “which” or “who” adding information": /,\s*(which|who)\b/i.test(T), "an if-sentence (if … would / will …)": /\bif\b[^.!?]*\b(would|will|could|can|may|might|should|must)\b/i.test(T), "a passive sentence (is / are / was / were + past participle)": /\b(is|are|was|were|been|be)\s+(\w+ed|made|done|given|seen|known|built|taken|written|used)\b/i.test(T), "a sentence with not only … but also": /\bnot only\b/i.test(T)};
    F.unit = (FB && FB.used) ? FB.used(T) : (r.u || []);
    var uc = (FB && FB.CHUNKS) ? FB.CHUNKS.map(function(c){ return c[0]; }).filter(function(c){ return !/handy|however|important \/ essential|on the other hand/i.test(c); }) : [];
    F.unitNo = uc.filter(function(c){ return F.unit.indexOf(c) < 0; });
    var STOP = /^(that|this|these|those|with|have|from|they|their|there|which|would|could|should|about|because|where|while|when|what|were|been|being|also|other|than|then|them|into|more|most|some|very|just|only|such|even|much|many|each|both|does|dont|children's)$/;
    var fq = {}; (T.toLowerCase().match(/[a-z’']+/g) || []).forEach(function(w){ if (w.length >= 5 && !STOP.test(w)) fq[w] = (fq[w] || 0) + 1; });
    F.rep = Object.keys(fq).filter(function(w){ return fq[w] >= 4; }).sort(function(a, b){ return fq[b] - fq[a]; }).slice(0, 2).map(function(w){ return [w, fq[w]]; });
    var BASIC = {good: "beneficial, positive, effective", bad: "harmful, damaging, negative", very: "extremely, highly (or just delete it)", thing: "name the exact thing", things: "name the exact things", "a lot of": "a great deal of, numerous", nice: "pleasant, enjoyable", big: "significant, major", important: "essential, crucial", help: "support, assist, benefit", get: "obtain, receive, gain", make: "create, produce, cause", people: "individuals, citizens, the public"}; F.BASIC = BASIC;
    F.basic = Object.keys(BASIC).map(function(w){ var c = w.indexOf(" ") < 0 ? (fq[w] || (T.toLowerCase().match(/[a-z’']+/g) || []).filter(function(x){ return x === w; }).length) : cnt(new RegExp("\\b" + w + "\\b", "gi"), T); return c >= 2 && !F.rep.some(function(p){ return p[0] === w; }) ? [w, c, BASIC[w]] : null; }).filter(Boolean).sort(function(a, b){ return b[1] - a[1]; }).slice(0, 3);
    var st = {}; F.sents.forEach(function(s){ var w = (s.match(/^[A-Za-z’']+/) || [""])[0].toLowerCase(); if (w) st[w] = (st[w] || 0) + 1; });
    F.start = Object.keys(st).filter(function(w){ return st[w] >= 3 && !/^(the|in)$/.test(w); }).map(function(w){ return [w, st[w]]; })[0] || null;
    F.shortPair = null; for (var i = 0; i + 1 < F.sents.length; i++){ if (words(F.sents[i]) <= 9 && words(F.sents[i + 1]) <= 9 && !/\b(because|although|however|which|while|so)\b/i.test(F.sents[i] + " " + F.sents[i + 1])){ F.shortPair = i; break; } }
    return F;
  }
  var F = facts(text, r), P = r.P || {}, ih = [], A = {TA: [], CC: [], GR: [], LR: []};
  /* ----- TA ----- */
  var ideas = P.ideas || []; ideas.forEach(function(d, i){ ih[i] = (d.re || []).filter(function(x){ return x.test(text); }).length; });
  if (sum){
    var miss = [], hit = 0; ideas.forEach(function(d, i){ if ((ih[i] || 0) < 2) miss.push(i); else hit++; });
    miss.slice(0, 2).forEach(function(i){ A.TA.push("The article's idea " + (i + 1) + " is missing or too thin: " + q(ideas[i].t, 16) + " Write one sentence about it."); });
    if (hit === ideas.length) A.TA.push("All the main ideas are there. To score higher, give each one a detail from the article (a year, a name, a number)." );
  } else {
    var sa = 0, sb = 0; ideas.forEach(function(d, i){ if (i < 2) sa = Math.max(sa, ih[i]); else sb = Math.max(sb, ih[i]); }); var sl = P.sl || ["one side", "the other side"];
    function weak(sideIdx){ var ch = o.ideas && o.ideas[sideIdx] >= 0 ? o.ideas[sideIdx] : -1; if (ch >= 0 && ideas[ch]) return ideas[ch].t; var b = -1, t = ""; ideas.forEach(function(d, i){ if ((i < 2 ? 0 : 1) === sideIdx && ih[i] > b){ b = ih[i]; t = d.t; } }); return t; }
    if (sa < 2 && ideas.length) A.TA.push("Side “" + esc(sl[0].replace(/^[^A-Za-z]+/, "")) + "” is not developed. Add a paragraph on this idea: " + q(weak(0), 18) + " Give a reason and an example.");
    if (sb < 2 && ideas.length) A.TA.push("Side “" + esc(sl[1].replace(/^[^A-Za-z]+/, "")) + "” is not developed. Add a paragraph on this idea: " + q(weak(1), 18) + " Give a reason and an example.");
    if (!F.op) A.TA.push("You never say what YOU think. After your first paragraph add: «In my opinion, … because …».");
    if (!F.co) A.TA.push("Your last paragraph does not conclude. Start it with «In conclusion, …» and repeat your opinion in one sentence.");
    if (r.rel != null && r.rel < 0.75 && P.topic){ var KW = P.topic.slice(0, 4).concat(ideas.reduce(function(a, d){ return a.concat(d.re || []); }, [])); var off = F.sents.filter(function(s){ return !KW.some(function(k){ return k.test(s); }); }).slice(0, 2); if (off.length) A.TA.push("Check whether these sentences really answer the question: " + off.map(function(s){ return q(s, 10); }).join(" ") + " If not, connect them to the question or replace them."); }
  }
  if (F.rsn < 3){ var wi = 0, wm = 1e9; F.paras.forEach(function(p, i){ if (i === 0 || i === F.paras.length - 1) return; var c = cnt(/\b(because|since|as a result|therefore|which means|this means)\b/gi, p); if (c < wm){ wm = c; wi = i; } }); if (F.paras.length > 2) A.TA.push("Paragraph " + (wi + 1) + " (" + q(F.paras[wi], 6) + ") states ideas but gives no reasons. Add a sentence starting with «This is because …» or «As a result, …».");
    else A.TA.push("Ideas need reasons. After each main point add «because …» or «As a result, …» (you have " + F.rsn + " so far, aim for 3 or more)."); }
  if (!F.ex){ var li = 0; F.pw.forEach(function(w, i){ if (w > F.pw[li] && i > 0 && i < F.pw.length - 1) li = i; }); A.TA.push("There is no example. In paragraph " + (F.paras.length > 2 ? li + 1 : 1) + " add «For example, …» with a real situation (a student, a family, a school, a town).") ; }
  /* ----- CC ----- */
  if (F.paras.length < 3) A.CC.push("Write 3 or 4 paragraphs (you have " + F.paras.length + "): introduction, one or two body paragraphs, conclusion. Press Enter twice between them.");
  F.pw.forEach(function(w, i){ if (w < 50 && F.paras.length >= 3) A.CC.push("Paragraph " + (i + 1) + " has only " + w + " words (" + q(F.paras[i], 6) + "). Add " + (i === 0 ? "the main idea of your answer" : i === F.paras.length - 1 ? "your opinion and one final thought" : "a reason and an example") + " to reach 50 words."); });
  if (F.lk.length < 4) A.CC.push("You use only " + F.lk.length + " linking word" + (F.lk.length === 1 ? "" : "s") + " (" + (F.lk.length ? F.lk.map(esc).join(", ") : "none") + "). Add at least 2 of these: " + F.lkNo.filter(function(l){ return /^(however|moreover|furthermore|in addition|as a result|therefore|for instance|in contrast|whereas)$/.test(l); }).slice(0, 4).map(esc).join(", ") + ".");
  if (F.shortPair != null) A.CC.push("Join these two short sentences with « because », « so » or « although »: " + q(F.sents[F.shortPair] + " " + F.sents[F.shortPair + 1], 20));
  ["because", "however", "also", "but", "so"].forEach(function(l){ var c = cnt(new RegExp("\\b" + l + "\\b", "gi"), text); if (c > 4) A.CC.push("You use “" + l + "” " + c + " times. Replace some with " + ({because: "since / as / due to", however: "nevertheless / yet", also: "moreover / in addition / besides", but: "although / whereas / yet", so: "therefore / as a result"})[l] + "."); });
  if (F.start) A.CC.push(F.start[1] + " sentences begin with “" + esc(F.start[0]) + "”. Start some with a linking word or a different subject.");
  /* ----- GR ----- */
  var gv = (r.gvG && r.gvG.fix) || []; gv.slice().sort(function(a, b){ return (b.count || 1) - (a.count || 1); }).slice(0, 2).forEach(function(f){ A.GR.push("Your most frequent mistake: " + esc(f.cat) + (f.count ? " (" + f.count + "×)" : "") + ", for example " + q(f.bad, 8) + " → " + q(f.fix, 8) + "."); });
  var absent = Object.keys(F.struct).filter(function(k){ return !F.struct[k]; });
  if (absent.length > 1) A.GR.push("Your grammar range is narrow. Add " + esc(absent[0]) + " and " + esc(absent[1]) + ". Build them from sentences you already have" + (F.shortPair != null ? ", for example " + q(F.sents[F.shortPair], 9) : "") + ".");
  if (F.avg < 12) A.GR.push("Your average sentence is only " + Math.round(F.avg) + " words. Write at least 3 sentences of 20 words or more (main idea + because / although + detail).");
  /* ----- LR ----- */
  var unitN = F.unit.length;
  if (unitN < 5 && F.unitNo.length) A.LR.push("You used " + unitN + " unit word" + (unitN === 1 ? "" : "s") + "; the top marks need 5 or more, used where they fit. Not used yet: " + F.unitNo.slice(0, 4).map(function(c){ return "«" + esc(c) + "»"; }).join(", ") + ". Choose the ones that fit your ideas.");
  F.rep.forEach(function(p){ A.LR.push("“" + esc(p[0]) + "” appears " + p[1] + " times. Replace at least " + Math.ceil(p[1] / 2) + " of them with a different word or a pronoun" + (F.BASIC[p[0]] ? " (try: " + esc(F.BASIC[p[0]]) + ")" : "") + "."); });
  F.basic.forEach(function(b){ A.LR.push("“" + esc(b[0]) + "” ×" + b[1] + " is a basic word. Try: " + esc(b[2]) + "."); });
  /* ----- checklist and the weakest criteria ----- */
  var g = r.gate || {}, CK = [["Every paragraph has 50+ words", F.pw.length >= 3 && F.pw.every(function(x){ return x >= 50; })], ["5 or more unit words used", unitN >= 5], ["Fewer than 5 mistakes found", (r.errs || 0) < 5], [sum ? "All the article's ideas are covered" : "Both sides are discussed", sum ? (ideas.length && ideas.every(function(d, i){ return (ih[i] || 0) >= 2; })) : (sa >= 2 && sb >= 2)], ["At least 3 reasons (because / as a result …)", F.rsn >= 3], ["An example is given", F.ex], ["A clear conclusion", F.co]];
  if (!sum) CK.splice(4, 0, ["Your opinion is stated", F.op]);
  var P0 = o.prev ? facts(o.prev.text, o.prev.r) : null, pih = [], prevOk = null; if (o.prev) ideas.forEach(function(d, i){ pih[i] = (d.re || []).filter(function(x){ return x.test(o.prev.text); }).length; });
  if (P0){ var gp = o.prev.r.gate || {}, pu = P0.unit.length; prevOk = [P0.pw.length >= 3 && P0.pw.every(function(x){ return x >= 50; }), pu >= 5, (o.prev.r.errs || 0) < 5, sum ? (ideas.length && ideas.every(function(d, i){ return (pih[i] || 0) >= 2; })) : ((function(){ var x = 0, y = 0; ideas.forEach(function(d, i){ if (i < 2) x = Math.max(x, pih[i]); else y = Math.max(y, pih[i]); }); return x >= 2 && y >= 2; })()), P0.rsn >= 3, P0.ex, P0.co]; if (!sum) prevOk.splice(4, 0, P0.op); }
  var crit = ml ? [["TA", r.m75.ta, 19, "Task"], ["CC", r.m75.cc, 19, "Organisation"], ["GR", r.m75.gr, 19, "Grammar"], ["LR", r.m75.lr, 18, "Vocabulary"]] : [["TA", r.ta, 9, "Task"], ["CC", r.cc, 9, "Organisation"], ["GR", r.gr, 9, "Grammar"], ["LR", r.lr, 9, "Vocabulary"]];
  var BLK = /Paragraph \d+ has only|Write 3 or 4 paragraphs|unit word|idea \d+ is missing|is not developed|Your most frequent mistake/;
  ["TA","CC","GR","LR"].forEach(function(k){ A[k] = A[k].filter(function(a){ return BLK.test(a); }).concat(A[k].filter(function(a){ return !BLK.test(a); })); });
  var blocked = {}; ["TA","CC","GR","LR"].forEach(function(k){ blocked[k] = A[k].length && BLK.test(A[k][0]) ? 0 : 1; });
  var order = crit.map(function(c, i){ return {i: i, k: c[0], r: c[1] / c[2], n: A[c[0]].length}; }).filter(function(x){ return x.n; }).sort(function(a, b){ return blocked[a.k] - blocked[b.k] || a.r - b.r || a.i - b.i; });
  var NAME = {TA: sum ? "Covering the article" : "Answering the question", CC: "Organisation", GR: "Grammar", LR: "Vocabulary"};
  var h = '<div class="wsec" style="padding:14px 16px"><h3>🎯 What to do to raise your mark</h3><p class="sub" style="margin:2px 0 6px">Start with the first item: it is what is holding your mark down. Small word changes do not move the mark; these do.</p>';
  if (!order.length) h += '<p>No weak point found: keep your ideas, and make sure every paragraph has 50+ words and 5+ unit words.</p>';
  order.slice(0, 2).forEach(function(x){ var c = crit[x.i]; h += '<div style="margin:10px 0"><b>' + NAME[x.k] + '</b> <span class="sub">(' + x.k + ' ' + c[1] + ' / ' + c[2] + ')</span><ol style="margin:4px 0 0 20px;padding:0">' + A[x.k].slice(0, 3).map(function(a){ return '<li style="margin:5px 0">' + a + '</li>'; }).join("") + '</ol></div>'; });
  if (order.length > 2) h += '<details style="margin:8px 0"><summary class="sub" style="cursor:pointer">More to improve (' + order.slice(2).map(function(x){ return NAME[x.k]; }).join(", ") + ')</summary>' + order.slice(2).map(function(x){ return '<div style="margin:8px 0"><b>' + NAME[x.k] + '</b><ol style="margin:4px 0 0 20px;padding:0">' + A[x.k].slice(0, 2).map(function(a){ return '<li>' + a + '</li>'; }).join("") + '</ol></div>'; }).join("") + '</details>';
  h += '<div style="margin-top:10px"><b>Checklist</b><div style="margin-top:4px">' + CK.map(function(c, i){ var was = prevOk ? prevOk[i] : null, tag = was === false && c[1] ? ' <b style="color:#0a8f3c">new ✓</b>' : was === true && !c[1] ? ' <b style="color:#b00020">lost</b>' : ""; return '<div style="margin:3px 0">' + (c[1] ? "✅" : "⬜") + " " + esc(c[0]) + tag + '</div>'; }).join("") + '</div></div>';
  if (o.prev && o.prev.r){ var pc = ml ? [o.prev.r.m75.ta, o.prev.r.m75.cc, o.prev.r.m75.gr, o.prev.r.m75.lr] : [o.prev.r.ta, o.prev.r.cc, o.prev.r.gr, o.prev.r.lr]; h += '<div class="wcr" style="margin-top:8px">' + crit.map(function(c, i){ var d = Math.round((c[1] - pc[i]) * 10) / 10; return '<span>' + c[0] + ' <b>' + (d > 0 ? "▲ +" + d : d < 0 ? "▼ " + d : "same") + '</b></span>'; }).join("") + '</div>'; }
  return h + '</div>';
}

  function wrPrior(a, prev){
    var Wd = S.W; if (a.W.empty || a.W.tooShort || a.W.junk) return "";
    if (a.ai) return aiCoach(a, Wd.tr === "ml");
    return NNTcoach(a.text, a.W, {kind: "essay", ml: Wd.tr === "ml", FB: Wd.FB, ideas: Wd.ideas, esc: esc, prev: prev ? {text: prev.text, r: prev.W} : null});
  }
  function wrFeedback(){
    var Wd = S.W, A = Wd.att, a = A[A.length - 1], W = a.W, ml = Wd.tr === "ml", n = W.n, enough = n >= Wd.need;
    var big = ml ? W.m75.total + '<small> / 75</small>' : W.total + '<small> / 9</small>';
    var crit = ml ? [["TA", W.m75.ta, 19], ["CC", W.m75.cc, 19], ["GR", W.m75.gr, 19], ["LR", W.m75.lr, 18]] : [["TA", W.ta, 9], ["CC", W.cc, 9], ["GR", W.gr, 9], ["LR", W.lr, 9]];
    var prev = A.length > 1 ? A[A.length - 2] : null, d = prev ? a.sc - prev.sc : 0, nd = wrNeed(Wd), fin = wrCanFinish();
    var hist = A.map(function(x, i){ var dd = i ? x.sc - A[i - 1].sc : 0; return '<span class="wat ' + (i && dd < 0 ? "dw" : "up") + '"><i>' + (i ? "Rewrite " + i : "First try") + '</i><b>' + x.sc + '</b>' + (i ? '<em>' + (dd >= 0 ? "▲ +" + dd : "▼ " + dd) + '</em>' : "") + '</span>'; }).join('<span class="war">→</span>');
    page(top("← Unit") + '<div class="rdh"><h2>✍️ Writing · feedback</h2>' + wrSteps() + hlTip() + '</div>'
      + '<div class="wsc"><div class="wbg">' + (enough ? big : "–") + '</div>' + (enough ? '<div class="wcr">' + crit.map(function(c){ return '<span>' + c[0] + ' <b>' + c[1] + '</b> / ' + c[2] + '</span>'; }).join("") + '</div><div class="sub" style="margin:2px 0 8px">TA = task · CC = organisation · GR = grammar · LR = vocabulary</div>' : '<div class="sub" style="color:#b2334f;font-weight:700">Write at least ' + Wd.need + ' words to get a mark.</div>')
      + '<div class="wah">' + hist + '</div>' + (prev ? '<p class="sub" style="margin:8px 0 0">' + (d > 0 ? "🔥 You improved by " + d + ". Keep going!" : d === 0 ? "Same mark. Do the first action in the list below to move up." : "A little lower this time. Check what changed in the red words.") + '</p>' : '<p class="sub" style="margin:8px 0 0">Your first mark is already saved. A rewrite is only a bonus: your best mark counts.</p>') + '</div>'
      + '<div class="hlz" id="rdp" style="max-width:1100px;margin:0 auto">' + wrPrior(a, prev) + wrDetail(a) + '</div>'
      + '<div style="max-width:1100px;margin:14px auto 0;padding:12px 16px;border-radius:14px;background:#e8f7ee;border:2px solid #2fa365;color:#0b5d33;font-weight:700;text-align:center">✅ You do NOT have to rewrite your essay. You can skip it: look at your mistakes, write them in your notebook or take a photo, then press the blue button to get the key.</div><div class="rbar rbfix' + '">' + (wrCanRw() ? '<button class="go fixgo" id="wrw">↻ ' + (A.length < 2 ? "Rewrite my essay (optional · one try)" : "Try again") + '</button>' : '') + '<button class="pill" id="wdr" style="margin-right:6px">🔧 Practise my mistakes (optional)</button><button class="go fixgo" id="wfin"' + (!fin ? ' disabled style="opacity:.5;cursor:not-allowed"' : ' style="background:#3e63d8"') + '>📸 I have noted my mistakes: get the key →</button><small>' + (!fin ? "The marker could not mark this essay. Try again." : A.length < 2 ? "Rewriting is optional. You can simply read your mistakes, write them in your notebook or take a photo of this page, then press the blue button to get the key." : "Your marks: " + A.map(function(x){ return x.sc; }).join(" → ") + (ml ? " / 75" : " / 9") + ". Your best mark counts. Practise your mistakes or finish.") + '</small></div>');
    wide(false); el("cb").onclick = hub;
    if (!a.ai && a.aiErr && window.__NNT_TEACHER){ var rp0 = el("rdp"); if (rp0) rp0.insertAdjacentHTML("afterbegin", '<div class="card warn">👑 Teacher note: the AI marker was NOT used (' + esc(a.aiErr) + '). Students never see this note.</div>'); }
    if (el("wrw")) el("wrw").onclick = wrRewrite; el("wfin").onclick = function(){ if (wrCanFinish()){ flushLog("write", {ok: true, tries: S.W.att.length, sc: wrBest(S.W.att), drill: 0, fails: 0, draft: null}); writingDone(); } }; if (el("wdr")) el("wdr").onclick = startDrill;
  }
  function wrRewrite(init){
    var Wd = S.W, a = Wd.att[Wd.att.length - 1]; Wd.mode = "rw";
    var P = Wd.P, need = wrNeed(Wd);
    wrEditor('<h1 class="rpt" style="font-size:30px">' + esc(P.title) + '</h1><div class="qgh"><span class="qi">📝</span><div><b>' + esc(P.q) + '</b><small>Your essay is on the right. Improve it, then press Check. This is your last try, so make it count.</small></div></div>', typeof init === "string" && init ? init : a.text);
  }
  /* nothing can be pasted, dropped or inserted in one go (also from a phone keyboard's clipboard bar): text must be typed */
  function noPaste(ta){
    if (window.__NNT_TEACHER){ ta.onpaste = ta.ondrop = ta.oncontextmenu = null; return; }  /* the teacher account may paste */
    var last = ta.value || "";
    ta.addEventListener("focus", function(){ last = ta.value; });
    ta.addEventListener("keydown", function(e){ if ((e.ctrlKey || e.metaKey) && (e.key === "v" || e.key === "V" || e.key === "Insert") || e.shiftKey && e.key === "Insert") e.preventDefault(); });
    ta.addEventListener("beforeinput", function(e){ var t = e.inputType || ""; if (t === "insertFromPaste" || t === "insertFromDrop" || t === "insertFromYank" || t === "insertFromPasteAsQuotation") e.preventDefault(); });
    ta.addEventListener("input", function(e){
      var v = ta.value, d = v.length - last.length;
      if (d > 40 && !e.isComposing){ ta.value = last; try { ta.dispatchEvent(new Event("nvpaste")); } catch (x) {} var m = document.getElementById("nvnp"); if (!m){ m = document.createElement("div"); m.id = "nvnp"; m.style.cssText = "margin:6px 0;color:#c0213f;font-weight:700;font-size:14px"; ta.parentNode.insertBefore(m, ta.nextSibling); } m.textContent = "Pasting is not allowed. Please type your own text."; setTimeout(function(){ if (m && m.parentNode) m.parentNode.removeChild(m); }, 5000); }
      else last = v;
    });
  }
  /* the teacher moved the student on from the writing: they see their best result so far, then fix every listed mistake in their own essay to get the key */
  function wrSkipFix(){
    var Wd = S.W, A = Wd.att, best = A[0], ml = Wd.tr === "ml"; A.forEach(function(x){ if (x.sc >= best.sc) best = x; });
    if (!best || !best.ai || !best.ai.fix || best.W.empty || best.W.tooShort || best.W.junk) return false;
    var FB = Wd.FB, orig = String(best.text || ""), fixes = best.ai.fix.filter(function(f){ return f && f.bad && orig.indexOf(f.bad) > -1; });
    var nm = function(x){ return String(x).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); };
    var minW = Math.min(Wd.need, Math.floor(0.9 * FB.words(orig)));
    var W = best.W, big = ml ? W.m75.total + '<small> / 75</small>' : W.total + '<small> / 9</small>';
    var crit = wrCrit(W, ml).map(function(c){ return '<span>' + c[0] + ' <b>' + c[1] + '</b> / ' + c[2] + '</span>'; }).join("");
    var list = fixes.map(function(f, i){ return '<li class="wfi" data-i="' + i + '" style="list-style:none;margin:0 0 12px;padding:10px 12px;border:2px solid #f0a0a0;border-radius:12px;background:#fff"><span class="wtk" style="font-weight:800;margin-right:6px">○</span><span class="wbd">' + esc(wrSan(Wd.tr, f.bad)) + '</span> → <span class="wfx">' + esc(wrSan(Wd.tr, f.fix)) + '</span>' + (f.why ? '<small style="display:block;margin-top:4px">' + esc(wrSan(Wd.tr, f.why)) + '</small>' : '') + '</li>'; }).join("");
    Wd.skFix = 1; Wd.mode = "skfix"; if (S.bt) clearInterval(S.bt); if (S.wi) clearInterval(S.wi);
    page(top("← Unit") + '<div class="rdh"><h2>✍️ Writing · your best result</h2></div>'
      + '<div class="wsc"><div class="wbg">' + big + '</div><div class="wcr">' + crit + '</div><p class="sub" style="margin:8px 0 0">Your teacher moved you on. This is your best mark so far. To get the key, correct every mistake listed on the left in your essay.</p></div>'
      + '<div class="rsp"><div class="rpn hlz" id="rdp"><div class="wrh">Mistakes to fix · <b id="wsc">0</b> of ' + fixes.length + ' fixed</div>' + (fixes.length ? '<ul style="margin:0;padding:0">' + list + '</ul>' : '<p>No mistakes left to fix. Great!</p>') + '</div>'
      + '<div class="rpn q" id="rdq"><div class="wrh">Your essay · fix the mistakes here</div><textarea id="wsx" class="wrta" spellcheck="false" autocomplete="off"></textarea><div class="wrm"><b id="wsn"></b><span id="wsw"></span></div></div></div>'
      + '<div class="rbar rbfix" style="max-width:none"><button class="go" id="wsk" disabled>Get the key →</button><small id="wsh"></small></div>');
    wide(true); el("cb").onclick = function(){ wide(false); hub(); };
    var ta = el("wsx"); ta.value = orig; ta.onpaste = function(e){ e.preventDefault(); }; ta.ondrop = function(e){ e.preventDefault(); }; ta.oncontextmenu = function(e){ e.preventDefault(); }; noPaste(ta);
    function upd(){
      var tx = ta.value, T = " " + nm(tx) + " ", nw = FB.words(tx), lenOk = nw >= minW, done = 0;
      [].forEach.call(document.querySelectorAll(".wfi"), function(li){ var f = fixes[+li.getAttribute("data-i")], b = nm(f.bad), gone = b ? T.indexOf(" " + b + " ") < 0 : tx.indexOf(f.bad) < 0, ok = gone && lenOk;
        if (ok) done++; li.style.borderColor = ok ? "#7cc9a8" : "#f0a0a0"; li.style.background = ok ? "#effaf5" : "#fff"; li.querySelector(".wtk").textContent = ok ? "✓" : "○"; li.querySelector(".wtk").style.color = ok ? "#1f9d72" : "#d64545"; });
      el("wsc").textContent = done; el("wsn").textContent = nw + " words"; el("wsw").textContent = lenOk ? "" : "Keep your essay at least " + minW + " words long.";
      var all = done === fixes.length && lenOk; el("wsk").disabled = !all; el("wsh").textContent = all ? "Every mistake is fixed. You can get the key." : (fixes.length - done) + " mistake" + (fixes.length - done === 1 ? "" : "s") + " left. Change each wrong phrase in your essay on the right.";
    }
    ta.oninput = upd; upd(); S.sig = null;
    el("wsk").onclick = function(){ if (el("wsk").disabled) return; S.cur = null; S.wrDone = S.wrDone || {}; S.wrDone[S.unit] = true; wide(false); S.nextKind = "write"; nextStage(); };
    return true;
  }
  function writingDone(){ if (S.W && !wrCanFinish()) return wrFeedback(); if (!floorOk("write", wrFeedback)) return; clearDrafts("write"); S.cur = null; S.wrDone = S.wrDone || {}; S.wrDone[S.unit] = true; if (S.bt) clearInterval(S.bt); wide(false); S.nextKind = "write"; nextStage(); }

  /* ---------- supervision: active time per stage, minimum floors ---------- */
  var FLOOR = {lis: 1800, read: 0, write: 1200}, SHOWF = {}, SNAME = {lis: "listening", read: "reading", write: "writing"};
  function trk(){
    if (S.trkOn) return; S.trkOn = true; S.tm = {}; S.srv = {}; S.act = Date.now(); S.pend = {};
    /* the stage clocks run only while the student is really here: time offline, asleep, or with the page closed (power cut) is never counted */
    var bk = "nnt_beat_" + ((O && O.name) || ""); S.loadAt = Date.now(); S.prevBeat = 0; try { S.prevBeat = +localStorage.getItem(bk) || 0; } catch (e) {}
    S.lastBeat = Date.now();
    function shiftClk(g){ if (S.R && S.R.t0) S.R.t0 += g; if (S.W){ if (S.W.t0) S.W.t0 += g; if (S.W.dr && S.W.dr.t0) S.W.dr.t0 += g; } if (S.t0) S.t0 += g; }
    function putBeat(){ try { localStorage.setItem(bk, String(Date.now())); } catch (e) {} }
    setInterval(function(){
      var n = Date.now(), g = n - S.lastBeat; S.lastBeat = n; if (g < 0) g = 0;
      S.offl = (typeof navigator !== "undefined" && navigator.onLine === false);
      if (S.offl || (g > 3000 && document.visibilityState === "visible")) shiftClk(g);
      putBeat();
    }, 1000);
    window.addEventListener("pagehide", putBeat);
    ["mousemove", "keydown", "mousedown", "touchstart", "scroll"].forEach(function(ev){ document.addEventListener(ev, function(){ S.act = Date.now(); }, true); });
    function ping(){ if (document.visibilityState !== "visible" || !O.tok) return; try { Promise.resolve(R("nv_class_ping", {tok: O.tok, u: S.unit || 0, cur: S.cur || "hub"})).catch(function(){}); } catch (x) {} }
    setInterval(ping, 45000); setTimeout(ping, 2500);
    setInterval(function(){ try { skipWatch(); } catch (x) {} }, 20000);
    /* leaving the window is counted for every classroom stage (one count per trip away) */
    S.lvp = {}; S.away = false;
    function lvSend(){
      Object.keys(S.lvp).forEach(function(k){ var n = S.lvp[k]; if (!n || !O.tok) return; var p = k.split(":"); S.lvp[k] = 0;
        try { Promise.resolve(R("nv_class_log", {tok: O.tok, u: +p[0], stage: p[1], add_secs: 0, detail: {lv: n}})).then(function(r){ if (!r || !r.ok) S.lvp[k] = (S.lvp[k] || 0) + n; }, function(){ S.lvp[k] = (S.lvp[k] || 0) + n; }); } catch (x) { S.lvp[k] += n; } });
    }
    function lvKey(k){ return "nnt_lvn_" + ((O && O.name) || "") + "_" + k; }
    function gone(){ if (S.away) return; S.away = true; if (!S.cur || !S.unit || ["lis", "read", "write"].indexOf(S.cur) < 0 || stDone(S.cur)) return; var k = S.unit + ":" + S.cur; S.lvp[k] = (S.lvp[k] || 0) + 1; S.lvShow = k;
      var c = 0; try { c = +localStorage.getItem(lvKey(k)) || 0; } catch (e) {} c++; try { localStorage.setItem(lvKey(k), String(c)); } catch (e) {} S.lvn = c; lvSend(); }
    function warn(){
      if (!S.lvShow || !S.cur || document.getElementById("lvwarn")) return; S.lvShow = null;
      var d = document.createElement("div"); d.id = "lvwarn"; d.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(8,18,45,.94);display:flex;align-items:center;justify-content:center;padding:20px";
      d.innerHTML = '<div style="background:#fff;color:#16305a;border-radius:20px;max-width:460px;padding:26px 24px;text-align:center;font-family:system-ui"><div style="font-size:54px">⚠️</div><h2 style="margin:6px 0 8px">Please stay on the test</h2><p style="margin:0 0 10px;font-size:17px;line-height:1.45">You left the test screen. This has been recorded: <b>' + (S.lvn || 1) + ' time' + ((S.lvn || 1) === 1 ? "" : "s") + '</b>. Your time is still running.</p><p style="margin:0 0 10px;font-size:17px;font-weight:800;color:#c1121f">👁 Your teacher is watching.</p><button class="go" id="lvbk" style="margin-top:6px;padding:13px 22px;font-size:17px">Return to the test</button></div>';
      document.body.appendChild(d); d.querySelector("#lvbk").onclick = function(){ d.remove(); };
    }
    function back(){ S.away = false; lvSend(); warn(); }
    document.addEventListener("visibilitychange", function(){ if (document.visibilityState === "hidden") gone(); else back(); });
    window.addEventListener("blur", function(){ setTimeout(function(){ if (!document.hasFocus()) gone(); }, 400); });
    window.addEventListener("focus", function(){ if (document.visibilityState === "visible") back(); });
    window.addEventListener("beforeunload", function(e){ if (S.cur && ["lis", "read", "write"].indexOf(S.cur) >= 0 && !stDone(S.cur) && !O.nofloor){ e.preventDefault(); e.returnValue = ""; } });
    setInterval(lvSend, 20000);
    setInterval(function(){
      if (!S.cur || document.visibilityState !== "visible" || S.offl || Date.now() - S.act > 120000) return;
      var k = S.unit + ":" + S.cur; S.tm[k] = (S.tm[k] || 0) + 1; S.pend[k] = (S.pend[k] || 0) + 1;
      if (S.pend[k] >= 30) flushLog(S.cur);
    }, 1000);
  }
  /* ---- drafts: whatever the student has typed on the current screen, and where they are in the four-stage listening, is kept on this phone AND on the server ---- */
  function stDone(st){ var m = st === "lis" ? S.lisDone : st === "read" ? S.rdDone : S.wrDone; return !!(m && m[S.unit]); }
  /* the teacher can let a student through a stage from the dashboard: the server then shows that stage as done, and the open stage ends as if the student had finished it */
  function skipWatch(){
    if (document.visibilityState !== "visible" || !O.tok) return; if (S.skChk && Date.now() - S.skChk < 12000) return; var st = S.cur, u = S.unit;
    if (st !== "lis" && st !== "read" && st !== "write") return; if (stDone(st)) return; S.skChk = Date.now();
    Promise.resolve(R("nv_class_status", {tok: O.tok, u: u})).then(function(r){ S.skChk = 0; var x = r && r.ok && r[st];
      if (!x || !x.done || S.cur !== st || S.unit !== u || stDone(st)) return;
      clearDrafts(st);
      S.skipped = S.skipped || {}; S.skipped[u + ":" + st] = true;
      /* the teacher moved this student on: show the best result reached so far, with the key, instead of the next step */
      if (st === "read" && S.R && S.R.D && S.R.first && S.R.unit !== -1){ if (S.R.skShown) return; S.R.skShown = 1;
        var f0 = S.R.first, l0 = S.R.last || f0, bst = l0.good.length >= f0.good.length ? l0 : f0; if (S.R.D.twoPass){ var ug = f0.good.slice(); (S.R.sg || []).concat(l0.good).forEach(function(n){ if (ug.indexOf(n) < 0) ug.push(n); }); var ua = {}; [f0.ans, S.R.sa || {}, l0.ans].forEach(function(o){ for (var k in o) ua[k] = o[k]; }); bst = {bad: [], good: ug, ans: ua}; } S.R.second = bst; S.R.skBest = true; try { rdAnswers(); return; } catch (e) { S.R.skShown = 0; S.R.skBest = false; } }
      if (st === "write" && S.W && S.W.att && S.W.att.length){ if (S.W.skFix) return; var bw = 0; S.W.att.forEach(function(x){ if (x.sc > bw) bw = x.sc; }); flushLog("write", {ok: true, tries: S.W.att.length, sc: bw, skipped: true}); try { if (wrSkipFix()) return; } catch (e) { S.W.skFix = 0; } } /* writing: the student already saw the feedback, so the best mark is saved and they go straight on to the key */
      if (st === "lis" && S.L && S.P && S.P.exercises && S.P.exercises.length && S.P.exercises.every(function(e){ return S.L.a3 && S.L.a3[e.id]; })){ if (S.lSkip === u) return; S.lSkip = u; stopAudio(); try { l4Analysis(); return; } catch (e) { S.lSkip = 0; } }
      if (st === "write"){ S.cur = null; S.wrDone = S.wrDone || {}; S.wrDone[S.unit] = true; if (S.bt) clearInterval(S.bt); wide(false); S.nextKind = "write"; nextStage(); }
      else if (st === "read"){ S.rdDone = S.rdDone || {}; S.rdDone[S.unit] = true; S.nextKind = "read"; stageBreak("READING DONE ✔", nextStage); }
      else { S.lisDone = S.lisDone || {}; S.lisDone[S.unit] = true; S.nextKind = "lis"; stageBreak("LISTENING DONE ✔", nextStage); }
    }, function(){ S.skChk = 0; });
  }
  function dKey(st){ return "nnt_clsdraft_" + ((O && O.name) || "") + "_" + S.unit + "_" + st; }
  function draftFields(){ var r = root(); return r ? [].slice.call(r.querySelectorAll("textarea, input[type=text], input:not([type])")).filter(function(f){ return !f.disabled && f.type !== "password" && f.type !== "hidden"; }) : []; }
  function loadDraft(st){
    var a = null; try { a = JSON.parse(localStorage.getItem(dKey(st)) || "null"); } catch (e) {}
    var b = S.draft0 && S.draft0[S.unit + ":" + st]; if (b && (!a || (b.at || 0) > (a.at || 0))) a = b; return a;
  }
  function restoreDraft(){
    S.sig = null; if (!S.cur || ["lis", "read", "write"].indexOf(S.cur) < 0) return;
    var f = draftFields(); if (!f.length) return;
    var h2 = root().querySelector("h2"); S.sig = S.unit + "|" + S.cur + "|" + (h2 ? h2.textContent.slice(0, 80) : "") + "|" + f.length;
    if (stDone(S.cur)) return;
    var d = loadDraft(S.cur); if (!d || d.sig !== S.sig) return;
    f.forEach(function(x, i){ if (!x.value && d.vals[i]){ x.value = d.vals[i]; try { x.dispatchEvent(new Event("input", {bubbles: true})); } catch (e) {} } });
  }
  function draftExtra(){
    try {
      if (S.cur === "read" && S.R && S.R.ans) return {t0: S.R.t0, ans: S.R.ans};
      if (S.cur === "write" && S.W){ var ta = el("wtx"); return {t0: S.W.t0, ideas: S.W.ideas, own: S.W.own, text: ta ? ta.value : S.W.text, att: (S.W.att || []).map(function(a){ return {text: a.text, ai: a.ai || null}; })}; }
    } catch (e) {} return null;
  }
  function saveDraft(){
    if (!S.sig || !S.cur) return; var vals = draftFields().map(function(f){ return f.value; }); var x = draftExtra();
    if (!vals.some(function(v){ return v.trim(); }) && !(x && ((x.ans && Object.keys(x.ans).length) || (x.ideas && x.ideas.some(function(i){ return i >= 0; }))))) return;
    var d = {sig: S.sig, vals: vals, at: Date.now()}; if (x) d.x = x;
    try { localStorage.setItem(dKey(S.cur), JSON.stringify(d)); } catch (e) {}
    if (!S.dsrv || Date.now() - S.dsrv > 8000){ S.dsrv = Date.now(); flushLog(S.cur, {draft: d}); }
  }
  function draftWatch(){
    ["click", "change"].forEach(function(ev){ document.addEventListener(ev, function(e){ var c = el("cnv"); if (!S.cur || (S.cur !== "read" && S.cur !== "write") || !c || !c.contains(e.target)) return; clearTimeout(S.dtm); S.dtm = setTimeout(saveDraft, 900); }, true); });
    document.addEventListener("input", function(e){ var t = e.target, c = el("cnv"); if (!S.cur || !c || !c.contains(t)) return; if (t.tagName !== "TEXTAREA" && !(t.tagName === "INPUT" && (!t.type || t.type === "text"))) return; clearTimeout(S.dtm); S.dtm = setTimeout(saveDraft, 1200); }, true); }
  function clearDrafts(st){ try { localStorage.removeItem(dKey(st)); if (st === "lis"){ localStorage.removeItem(progKey()); localStorage.removeItem(prog4Key()); localStorage.removeItem(mockKey()); } } catch (e) {} if (S.draft0) delete S.draft0[S.unit + ":" + st]; }
  /* four-stage listening (units 2+): where the student is */
  function prog4Key(){ return "nnt_clsprog4_" + ((O && O.name) || "") + "_" + S.unit; }
  function saveProg4(){
    if (S.dict || !S.L || !S.P || S.cur !== "lis") return;
    var L2 = {}; Object.keys(S.L).forEach(function(k){ if (["dq", "di", "dn", "dfix", "try", "pq", "pi", "pr", "tries", "re", "ri"].indexOf(k) < 0) L2[k] = S.L[k]; });
    var D = null;
    if (S.L.drill){
      var ids = function(a){ return (a || []).map(function(it){ return [it.ex.id, it.w.n]; }); }, pr = S.L.pr || [];
      D = {dq: ids(S.L.dq), dn: S.L.dn || 0, dfix: S.L.dfix || 0, tries: S.L.tries || 0, "try": S.L.try || {}, pq: ids(S.L.pq), pi: (S.L.pi || 0) + (pr.length > (S.L.pi || 0) ? 1 : 0),
        pr: pr.map(function(r){ return [r.it.ex.id, r.it.w.n, r.ok ? 1 : 0, r.said || ""]; }), re: S.L.re === S.L.pr && !!S.L.pr};
    }
    var snap = {v: 4, L: L2, D: D, res: S.res || {}, pl: S.pl || {}, fix: (S.fix || []).map(function(e){ return e.id; }), at: Date.now()};
    try { localStorage.setItem(prog4Key(), JSON.stringify(snap)); } catch (e) {}
    flushLog("lis", {prog4: snap});
  }
  function loadProg4(){
    var a = null; try { a = JSON.parse(localStorage.getItem(prog4Key()) || "null"); } catch (e) {}
    var b = S.prog4 && S.prog4[S.unit]; if (b && (!a || (b.at || 0) > (a.at || 0))) a = b; return a && a.v === 4 ? a : null;
  }
  /* the dictation progress is kept on this phone AND on the server, so a log out / log in (even on another device) never loses it */
  function progKey(){ return "nnt_clsprog_" + ((O && O.name) || "") + "_" + S.unit; }
  function saveProg(){
    if (!S.dict || !S.P || S.cur !== "lis") return;
    var ei = 0; S.P.exercises.forEach(function(e, i){ if (S.res[e.id] && ei === i) ei = i + 1; });
    var snap = {ei: ei, res: S.res, pl: S.pl || {}, first: S.firstPct, fr: S.fixRound || 0, at: Date.now()};
    try { localStorage.setItem(progKey(), JSON.stringify(snap)); } catch (e) {}
    flushLog("lis", {prog: snap});
  }
  function loadProg(){
    var a = null; try { a = JSON.parse(localStorage.getItem(progKey()) || "null"); } catch (e) {}
    var b = S.prog0 && S.prog0[S.unit]; if (b && (!a || (b.at || 0) > (a.at || 0))) a = b; return a;
  }
  /* a finished step (done / ok) that the server did not confirm is kept on this device and resent until it is saved, so a refused or lost save can never silently cancel a step */
  function pdKey(){ return "nnt_clspd_" + ((O && O.name) || ""); }
  function pdLoad(){ try { var d = JSON.parse(localStorage.getItem(pdKey()) || "{}"); return d && typeof d === "object" ? d : {}; } catch (e) { return {}; } }
  function pdSave(d){ try { localStorage.setItem(pdKey(), JSON.stringify(d)); } catch (e) {} }
  function pdAdd(u, st, detail){ var d = pdLoad(); var k = u + ":" + st; d[k] = Object.assign(d[k] || {}, detail); pdSave(d); }
  function pdDel(u, st){ var d = pdLoad(); delete d[u + ":" + st]; pdSave(d); }
  function pdFlush(){
    if (!O || !O.tok) return Promise.resolve();
    var d = pdLoad(), ks = Object.keys(d).sort(function(a, b){ var x = a.split(":"), y = b.split(":"), o = {lis: 0, read: 1, write: 2}; return (+x[0] - +y[0]) || (o[x[1]] - o[y[1]]); }), chain = Promise.resolve();
    ks.forEach(function(k){ var x = k.split(":"), u = +x[0], st = x[1]; chain = chain.then(function(){ return Promise.resolve(R("nv_class_log", {tok: O.tok, u: u, stage: st, add_secs: 0, detail: d[k]})).then(function(r){ if (r && r.ok) pdDel(u, st); }, function(){}); }); });
    return chain;
  }
  function flushLog(st, detail){
    var u = S.unit, k = u + ":" + st, a = S.pend[k] || 0; if (!a && !detail) return; S.pend[k] = 0;
    var fin = !!(detail && (detail.done || detail.ok === true)); if (fin) pdAdd(u, st, detail);
    try { Promise.resolve(R("nv_class_log", {tok: O.tok, u: u, stage: st, add_secs: a, detail: detail || null})).then(function(r){ if (r && r.secs != null) S.srv[k] = r.secs; if (fin && r && r.ok) pdDel(u, st); }, function(){ S.pend[k] = (S.pend[k] || 0) + a; }); } catch (x) {}
  }
  if (!window.__nvPd){ window.__nvPd = setInterval(function(){ try { if (O && O.tok && Object.keys(pdLoad()).length) pdFlush(); } catch (e) {} }, 25000); }
  function stageSecs(st){ var k = S.unit + ":" + st; return Math.max(S.tm[k] || 0, S.srv[k] || 0); }
  /* true = may finish. Otherwise shows the "keep going" screen */
  /* minutes still missing before a stage may be finished (shown the same way as on the "Not so fast" screen) */
  function floorLeft(st){ var have = stageSecs(st), need = FLOOR[st]; if (have >= need) return 0; var k = SHOWF[st] ? SHOWF[st] / need : 1; return Math.ceil((need - have) * k / 60); }
  function floorBanner(){ try { var b = S.fbn; if (!b || O.nofloor || S.unit !== b.unit) return ""; var l = floorLeft(b.st); if (!l){ S.fbn = null; return ""; }
    return '<div class="card warn" style="margin:0 0 10px;text-align:center;border-radius:12px;padding:10px 12px">⏳ <b>' + l + ' more minute' + (l > 1 ? "s" : "") + '</b> of real ' + SNAME[b.st] + ' work before you can finish. Use the time to improve your answers.</div>'; } catch (e) { return ""; } }
  function floorOk(st, back){
    flushLog(st);
    if (O.nofloor) return true;
    if (S.skipped && S.skipped[S.unit + ":" + st]) return true;
    var have = stageSecs(st), need = FLOOR[st];
    if (have >= need) return true;
    S.fbn = {st: st, unit: S.unit};
    var k = SHOWF[st] ? SHOWF[st] / need : 1, left = Math.ceil((need - have) * k / 60), shown = Math.min(have * k, (SHOWF[st] || need) - 60);
    page(top() + '<div class="brk"><div class="bk"><div class="be">⏳</div><h1 class="bh">Not so fast!</h1><p class="sub">Your ' + SNAME[st] + ' needs at least ' + Math.round((SHOWF[st] || need) / 60) + ' minutes of real work. You have done ' + Math.floor(shown / 60) + '. Use the next ' + left + ' minute' + (left > 1 ? "s" : "") + ' to go back over your mistakes and do it better.</p></div><button class="go" id="fkb" style="margin-top:20px">Go back and keep working →</button></div>');
    el("cb").onclick = hub; el("fkb").onclick = function(){ if (back){ try { back(); return; } catch (e) {} } hub(); }; return false;
  }

  /* ---------- writing: mistake drill ---------- */
  /* the optional drill built from the AI marker's own list of mistakes (same mistakes as the red marks in the essay) */
  function drAiItems(a, seen, out){
    var text = String(a.text || ""), fx = (a.ai && a.ai.fix) || [], sents = [], re = /[^.!?\n]+[.!?]*/g, m, by = {}, used = [];
    while ((m = re.exec(text))) sents.push({s: m.index, e: m.index + m[0].length});
    fx.forEach(function(f){
      var i = f.bad ? text.indexOf(f.bad) : -1; if (i < 0 || !f.fix || drNorm(f.bad) === drNorm(String(f.fix).split(/\s*\/\s*/)[0])) return;
      var e = i + f.bad.length; if (used.some(function(u){ return i < u[1] && e > u[0]; })) return; used.push([i, e]);
      for (var j = 0; j < sents.length; j++) if (i >= sents[j].s && e <= sents[j].e){ (by[j] = by[j] || []).push({s: i, e: e, bad: f.bad.trim(), fix: String(f.fix).trim(), why: String(f.why || "")}); break; }
    });
    Object.keys(by).forEach(function(j){
      var g = by[j].sort(function(x, y){ return x.s - y.s; }), sd = sents[j], base = text.slice(sd.s, sd.e), key = base.replace(/\s+/g, " ").trim().toLowerCase(); if (seen[key]) return; seen[key] = 1;
      var o = base; g.slice().reverse().forEach(function(i){ o = o.slice(0, i.s - sd.s) + String(i.fix).split(/\s*\/\s*/)[0] + o.slice(i.e - sd.s); });
      var good = o.replace(/\s+/g, " ").trim(), TY = /^(Grammar|Vocabulary|Spelling|Punctuation)\s*:\s*/i;
      var all = g.map(function(i){ var mm = TY.exec(i.why); return {bad: i.bad, fix: i.fix, cat: mm ? mm[1] : "Mistake", why: i.why.replace(TY, ""), nd: false}; });
      out.push({ai: true, sn: base.replace(/\s+/g, " ").trim(), bad: all[0].bad, fix: all[0].fix, good: good, combos: [drNorm(good)], cat: all[0].cat, why: all[0].why, fails: 0, ok: false, all: all, nm: all.length});
    });
  }
  function drJudgeAi(it, ans){
    var a = drNorm(ans), g = drNorm(it.good); if (a === g || (it.combos || []).indexOf(a) > -1) return true;
    var extra = 0, ok = it.all.every(function(o){ var b = drNorm(o.bad), al = String(o.fix).split(/\s*\/\s*/); extra += al.length - 1; return al.some(function(x){ var f = drNorm(x); return f && a.indexOf(f) > -1 && (f.indexOf(b) > -1 || a.indexOf(b) < 0); }); });
    return ok && Math.abs(a.split(" ").length - g.split(" ").length) <= 2 + 2 * extra;
  }
  function drItems(only){
    var W = S.W, seen = {}, out = [];
    (only ? [only] : W.att).forEach(function(a){
      if (a.ai){ drAiItems(a, seen, out); return; }
      var text = String(a.text || ""), iss = (a.W && a.W.iss) || [], sents = [], re = /[^.!?\n]+[.!?]*/g, m, by = {};
      while ((m = re.exec(text))) sents.push({s: m.index, e: m.index + m[0].length});
      iss.forEach(function(i){ if (i.t !== "err") return; if (!i.alts || !i.alts.length){ var fx0 = String(i.fix || ""); if (!i.nd || !fx0 || fx0.charAt(0) === "(") return; i = {s: i.s, e: i.e, t: i.t, fix: fx0, why: i.why, nd: true, alts: fx0.split(/\s*\/\s*/).filter(Boolean)}; } else if (i.nd) return; for (var j = 0; j < sents.length; j++){ if (i.s >= sents[j].s && i.e <= sents[j].e){ (by[j] = by[j] || []).push(i); break; } } });
      Object.keys(by).forEach(function(j){
        var g = by[j].sort(function(x, y){ return x.s - y.s; }), sd = sents[j], base = text.slice(sd.s, sd.e), key = base.replace(/\s+/g, " ").trim().toLowerCase(); if (seen[key]) return; seen[key] = 1;
        function build(pick){ var o = base; g.slice().reverse().forEach(function(i, k){ var idx = g.length - 1 - k, sp = text.slice(i.s, i.e), ld = /^\s*/.exec(sp)[0], tr = /\s*$/.exec(sp)[0]; o = o.slice(0, i.s - sd.s) + ld + i.alts[pick[idx] || 0] + tr + o.slice(i.e - sd.s); }); return o.replace(/\s+/g, " ").trim(); }
        var combos = [[]]; g.forEach(function(i){ var nx = []; combos.forEach(function(c){ i.alts.forEach(function(x, xi){ if (nx.length < 24) nx.push(c.concat([xi])); }); }); combos = nx; });
        var all = g.map(function(i){ var bad = text.slice(i.s, i.e).trim(), info = null; ["gvG", "gvV"].forEach(function(gk){ var G = a.W[gk]; if (G && G.fix) G.fix.forEach(function(f){ if (!info && (f.bad && f.bad.toLowerCase() === bad.toLowerCase() || f.extra && f.extra.bad && f.extra.bad.toLowerCase() === bad.toLowerCase())) info = f; }); }); return {bad: bad, fix: i.alts.join(" / "), nd: !!i.nd, cat: info ? info.cat : "Correct form", why: info ? info.why : (i.why || "")}; });
        out.push({sn: base.replace(/\s+/g, " ").trim(), bad: all[0].bad, fix: all[0].fix, good: build([]), combos: combos.map(function(c){ return drNorm(build(c)); }), cat: all[0].cat, why: all[0].why, fails: 0, ok: false, all: all, nm: all.length});
      });
    });
    return out.slice(0, 24);
  }
  function drExp(it){ return (it.all || [it]).map(function(o){ return '<div class="drl"><b>' + esc(o.cat) + '</b>' + (o.why ? ' · ' + esc(o.why) : '') + '<br><span class="wbd">' + esc(o.bad) + '</span> → <span class="wfx">' + esc(o.fix) + '</span></div>'; }).join(""); }
  function drNorm(x){ return String(x).toLowerCase().replace(/[“”"']/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
  function drLev(x, y){ var m = x.length, n = y.length, d = [], i, j; if (Math.abs(m - n) > 2) return 9; for (i = 0; i <= m; i++){ d[i] = [i]; } for (j = 1; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x.charAt(i - 1) === y.charAt(j - 1) ? 0 : 1)); return d[m][n]; }
  /* a paraphrase is fine when the mistake is gone, the engine finds no error, and the sentence is still the student's own sentence */
  function drFree(it, ans){
    var a = drNorm(ans), F = S.FB, all = it.all || [it]; if (!F || !F.errsOf || F.errsOf(String(ans)) !== 0) return false;
    var aw = a.split(" ").filter(Boolean), ow = drNorm(it.sn).split(" ").filter(Boolean), gw = drNorm(it.good).split(" ").filter(Boolean);
    var gone = all.every(function(o){ var b = drNorm(o.bad); return b && (" " + a + " ").indexOf(" " + b + " ") < 0; }); if (!gone) return false;
    var set = {}; aw.forEach(function(w){ set[w] = 1; }); var common = ow.filter(function(w){ return set[w]; }).length;
    if (common / Math.max(ow.length, 1) < 0.55) return false;
    var near = all.every(function(o){ return String(o.fix).split(/\s*\/\s*/).some(function(x){ return drNorm(x).split(" ").some(function(fw){ return fw.length > 2 && aw.some(function(w){ return drLev(fw, w) <= 1; }); }); }); });
    if (near) return Math.abs(aw.length - gw.length) <= 3;
    return !all.some(function(o){ return o.nd; }) && aw.length === gw.length;
  }
  function drJudge(it, ans){
    if (it.ai) return drJudgeAi(it, ans);
    var a = drNorm(ans), g = drNorm(it.good);
    if (a === g || (it.combos || []).indexOf(a) > -1) return true;
    if (drFree(it, ans)) return true;
    var extra = 0, near = (it.all || [it]).every(function(o){ var b = drNorm(o.bad), al = String(o.fix).split(/\s*\/\s*/); extra += al.length - 1; return al.some(function(x){ var f = drNorm(x); return f && a.indexOf(f) > -1 && (f.indexOf(b) > -1 || a.indexOf(b) < 0); }); }) && Math.abs(a.split(" ").length - g.split(" ").length) <= 2 + 2 * extra;
    var F = S.FB; return near && (!(F && F.errsOf) || F.errsOf(String(ans)) === 0);
  }
  function startDrill(){
    var W = S.W; if (!(W.dr && W.dr.att === W.att.length && W.dr.q.length)) W.dr = {q: drItems(), t0: Date.now(), att: W.att.length};
    if (!W.dr.q.length){ return drFinish(); }
    drAsk();
  }
  function drNext(){ var q = S.W.dr.q.filter(function(x){ return !x.ok; }); if (!q.length) return null; var cur = S.W.dr.last; return q.filter(function(x){ return x !== cur; })[0] || q[0]; }
  function drAsk(){
    var D = S.W.dr, it = drNext(); if (!it) return drFinish(); D.last = it;
    var total = D.q.length, done = D.q.filter(function(x){ return x.ok; }).length;
    page(top("← Unit") + '<div class="rdh"><h2>🔧 Fix your own mistakes</h2><div class="rds"><span class="dn">✓ Write</span><span class="dn">✓ Rewrite</span><span class="cu">3 · Mistake drill ' + done + ' / ' + total + '</span></div></div>'
      + '<div class="drw"><div class="drb"><div class="drp" style="width:' + Math.round(100 * done / total) + '%"></div></div>'
      + '<div class="drc"><div class="dri">Here is a sentence you wrote. It has ' + (it.nm > 1 ? it.nm + " mistakes" : "a mistake") + '.</div><div class="drs">' + esc(it.sn) + '</div>'
      + '<div class="dri">Write the whole sentence again, correctly.</div><textarea id="dra" class="wrta drta" spellcheck="false" autocomplete="off"></textarea>'
      + (it.fails ? '<div class="drx">' + drExp(it) + '</div>' : '')
      + '<div id="drm"></div><button class="go" id="drk">Check</button> <button class="pill" id="drq" style="margin-left:8px">← Back to my feedback</button></div></div>');
    wide(false); el("cb").onclick = hub; el("drq").onclick = wrFeedback; var ta = el("dra"); ta.onpaste = function(e){ e.preventDefault(); }; ta.ondrop = ta.onpaste; noPaste(ta); ta.focus();
    el("drk").onclick = function(){
      var v = ta.value.trim(); if (v.split(/\s+/).length < 3) return;
      if (drJudge(it, v)){ it.ok = true; drOk(it); }
      else { it.fails++; drBad(it, v); }
    };
  }
  function drOk(it){
    page(top("← Unit") + '<div class="brk"><div class="bk good"><div class="be">✅</div><h1 class="bh">Correct!</h1><p class="drg">' + esc(it.good) + '</p><p class="sub">' + (it.fails ? "You fixed it after the explanation. It will stick now." : "Well done.") + '</p></div><button class="go" id="drn" style="margin-top:20px">Next →</button> <button class="pill" id="drq" style="margin-top:20px;margin-left:8px">← Back to my feedback</button></div>');
    el("cb").onclick = hub; el("drn").onclick = drAsk; el("drq").onclick = wrFeedback;
  }
  function drBad(it, v){
    page(top("← Unit") + '<div class="brk"><div class="bk"><div class="be">🤔</div><h1 class="bh">Not quite</h1><p class="sub">You wrote:</p><p class="drg bad">' + esc(v) + '</p><div class="drx" style="text-align:left">' + drExp(it) + '</div><p class="sub">The correct sentence is:</p><p class="drg">' + esc(it.good) + '</p></div><button class="go" id="drn" style="margin-top:20px">Try it again →</button> <button class="pill" id="drq" style="margin-top:20px;margin-left:8px">← Back to my feedback</button></div>');
    el("cb").onclick = hub; el("drn").onclick = drAsk; el("drq").onclick = wrFeedback;
  }
  function drFinish(){
    var D = S.W.dr, n = D ? D.q.length : 0, fails = D ? D.q.reduce(function(a, x){ return a + x.fails; }, 0) : 0;
    flushLog("write", {ok: wrCanFinish(), tries: S.W.att.length, sc: wrBest(S.W.att), drill: n, fails: fails});  /* finishing the optional drill must not mark the writing as done when the mark is still below the pass mark */
    page(top() + '<div class="brk"><div class="bk good"><div class="be">🏅</div><h1 class="bh">' + (n ? "All mistakes mastered!" : "No mistakes to drill!") + '</h1><p class="sub">' + (n ? "You corrected " + n + " of your own sentence" + (n > 1 ? "s" : "") + "." : "Your writing had no marked mistakes. Great work.") + '</p></div>' + (wrCanFinish() ? '' : '<p class="sub" style="margin-top:14px">Well done. Go back to your feedback to finish writing.</p>') + '<button class="go" id="drd" style="margin-top:20px">' + (wrCanFinish() ? "Finish writing →" : "Back to my feedback →") + '</button></div>');
    el("cb").onclick = hub; el("drd").onclick = function(){ if (!wrCanFinish()){ wrFeedback(); return; } S.W.drDone = true; writingDone(); };
  }
  /* one break screen for every stage: listening, reading, writing... */
  /* accuracy the student has reached in this listening, sent to the server with "done" */
  function lisAcc(){ try {
    if (S.dict) return lisPct();
    return Math.round(100 * l4Run());
  } catch (e) { return 0; } }
  function listeningDone(back){ if (!floorOk("lis", back)) return; clearDrafts("lis"); flushLog("lis", {done: true, acc: lisAcc(), prog: null, prog4: null, draft: null}); S.lisDone = S.lisDone || {}; S.lisDone[S.unit] = true; S.nextKind = "lis"; stageBreak("LISTENING DONE ✔", nextStage); }
  function readingDone(){ if (!floorOk("read")) return; clearDrafts("read"); flushLog("read", {done: true, acc: 100, draft: null}); S.rdDone = S.rdDone || {}; S.rdDone[S.unit] = true; S.nextKind = "read"; stageBreak("READING DONE ✔", nextStage); }
  /* ---------- automatic update: a new version is installed when the current step is finished ---------- */
  var MYV = (function(){ try { var ss = document.getElementsByTagName("script"); for (var i = 0; i < ss.length; i++){ var m = /classnv\.js\?v=(\d+)/.exec(ss[i].getAttribute("src") || ""); if (m) return +m[1]; } } catch (e) {} return 0; })();
  function updNow(){
    if (true) return false;   /* automatic update switched off */
    try { var g = sessionStorage.getItem("nvu"); if (g && g.split(":")[0] === String(S.upd) && Date.now() - +g.split(":")[1] < 600000) return false; sessionStorage.setItem("nvu", S.upd + ":" + Date.now()); } catch (e) {}
    try { if (S.cur === "lis"){ if (S.dict) saveProg(); else saveProg4(); } } catch (e) {}
    try { stopAudio(); } catch (e) {}
    var o = document.createElement("div"); o.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(16,32,74,.94);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 18px system-ui,sans-serif;text-align:center;padding:24px";
    o.innerHTML = '✨ Installing the new version…<small style="font-weight:500;opacity:.8;margin-top:8px">Your progress is saved. This takes a second.</small>'; document.body.appendChild(o);
    setTimeout(function(){ var q = location.search.replace(/([?&])_u=\d+&?/, "$1").replace(/[?&]$/, ""); location.replace(location.pathname + (q ? q + "&" : "?") + "_u=" + S.upd + location.hash); }, 1000);
    return true;
  }
  function upG(fn){ if (!updNow()) fn(); }
  function updPoll(){
    if (true) return;   /* automatic update switched off */
    fetch("ver.json?t=" + Date.now(), {cache: "no-store"}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
      if (!j || !(j.v > MYV) || S.upd) return; S.upd = j.v;
      var b = document.createElement("div"); b.id = "nvupd"; b.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9998;background:#10204a;color:#fff;padding:9px 16px;border-radius:999px;font:700 13px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:92vw;text-align:center";
      b.textContent = "✨ A new version is ready. It installs when you finish this step."; document.body.appendChild(b);
      if (el("hl")) updNow();
    }).catch(function(){});
  }
  function updStart(){ if (S.updT) return; return; }
  function stageBreak(label, onNext){ S.cur = null; S.fbn = null;
    var t0 = Date.now(), C = 2 * Math.PI * 130;
    page('<div class="brk"><small class="wu">' + label + '</small><h1 class="bh">Break time!</h1><p class="sub" id="bsub">Great focus. Recharge for ten minutes. We will keep the clock for you.</p>'
      + '<div class="bring" id="bring"><svg viewBox="0 0 300 300"><defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5df2d6"/><stop offset="1" stop-color="#c58bff"/></linearGradient></defs><circle cx="150" cy="150" r="130" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="16"/><circle id="barc" cx="150" cy="150" r="130" fill="none" stroke="url(#bg1)" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="0" transform="rotate(-90 150 150)"/></svg>'
      + '<div class="bc"><small id="blab">TIME LEFT</small><b id="btm">10:00</b><em id="bsm">☕ breathe</em></div></div>'
      + '<div class="chips"><span>💧 Drink water</span><span>🚶 Stand up</span><span>👀 Rest your eyes</span><span>🌿 Fresh air</span></div>'
      + '<div style="margin-top:22px"><button class="go" id="cbk">I am back →</button> <button class="pill" id="cign" style="margin-left:8px">Skip the break</button></div></div>');
    function tick(){ var el_ = (Date.now() - t0) / 1000, left = BRK - el_, late = el_ > BRK, r = el("bring"); if (!r) return;
      if (!late){ el("btm").textContent = mmss(left); el("barc").setAttribute("stroke-dashoffset", (C * (1 - left / BRK)).toFixed(1)); el("blab").textContent = "TIME LEFT"; el("bsm").textContent = left < 60 ? "⏳ almost time" : "☕ breathe"; }
      else { r.classList.add("late"); el("btm").textContent = "+" + mmss(el_ - BRK); el("barc").setAttribute("stroke-dashoffset", "0"); el("blab").textContent = "YOU ARE LATE"; el("bsm").textContent = "⏰ class is waiting for you"; el("bsub").textContent = "The break is over. Come back now: every second is counted."; } }
    tick(); S.bt = setInterval(tick, 250);
    el("cbk").onclick = function(){ var away = (Date.now() - t0) / 1000; backScreen(away, onNext); };
    el("cign").onclick = function(){ backScreen(-1, onNext); };
  }
  function backScreen(away, onNext){
    var late = away > BRK ? away - BRK : 0, h;
    if (away < 0) h = '<div class="bk skip"><div class="be">🔥</div><h1 class="bh">No break, full power!</h1><p class="sub">You skipped the break. Stay sharp and keep the energy.</p></div>';
    else h = '<div class="bk ' + (late ? "lt" : "good") + '"><div class="be">' + (late ? "⏰" : "🎉") + '</div><h1 class="bh">' + (late ? "Welcome back, a bit late" : "Welcome back, right on time") + '</h1><p class="sub">' + (late ? "The break was 10 minutes. Next time, be back a little sooner." : "You used your break well. Time to continue.") + '</p>'
      + '<div class="fst" style="opacity:1;animation:none"><div><b style="color:#3e63d8">10:00</b><span>break time</span></div><div><b style="color:#0c9c84">' + mmss(away) + '</b><span>you were away</span></div><div><b style="color:' + (late ? "#d6395f" : "#d98b00") + '">' + (late ? "+" + mmss(late) : "0:00") + '</b><span>' + (late ? "late" : "late. Perfect!") + '</span></div></div></div>';
    page('<div class="brk">' + h + '<button class="go" id="cbk2" style="margin-top:20px">Continue →</button></div>');
    el("cbk2").onclick = onNext;
  }
  /* shown after listening, reading and writing are all complete */
  function goldKey(){ return keySvg().replace(/#5df2d6/g, "#fff3b0").replace(/#7aa2ff/g, "#ffc21a").replace(/#c58bff/g, "#d97a00"); }
  function unitDone(){
    S.cur = null;
    var go = function(){ unitShow(); };
    try { pdFlush().then(function(){ return R("nv_class_done", {tok: O.tok, u: S.unit}); }).then(function(r){
      if (r && r.err === "notready"){
        var nm = (r.need || []).map(function(k){ return SNAME[k] || k; }).join(", ");
        page(top() + '<div class="brk"><div class="bk"><div class="be">⏳</div><h1 class="bh">Almost there</h1><p class="sub">Your class key is waiting for more work on: <b>' + esc(nm) + '</b>. Go back and spend more time on it, then finish again.</p></div><button class="go" id="nrb" style="margin-top:20px">Back to my unit →</button></div>');
        el("cb").onclick = hub; el("nrb").onclick = hub;
      } else go();
    }, go); } catch (x) { go(); }
  }
  function unitShow(){
    var g = 0, n = 0, ex = 0, secs = Math.max(1, Math.round((Date.now() - (S.t0 || Date.now())) / 1000));
    if (S.P) S.P.exercises.forEach(function(e){ var r = S.res && S.res[e.id]; if (r){ g += r.good; n += r.n; ex++; } });
    var pct = S.dict ? lisPct() : n ? Math.round(100 * g / n) : 100, fx = S.fix ? S.fix.length : 0, mins = Math.max(1, Math.round(secs / 60)), u = S.unit, nx = u + 1, sp = "";
    for (var q = 0; q < 46; q++) sp += '<i style="left:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 3.5).toFixed(2) + 's;animation-duration:' + (2.6 + Math.random() * 2.4).toFixed(2) + 's;background:' + ["#ffd23f", "#5df2d6", "#ff7ad9", "#7aa2ff", "#ff9f43"][q % 5] + ';width:' + (5 + Math.random() * 7).toFixed(1) + 'px;height:' + (8 + Math.random() * 12).toFixed(1) + 'px"></i>';
    page('<div class="fin"><div class="spk">' + sp + '</div><div class="flash"></div><div class="kdrop">' + keySvg() + '</div>'
      + '<h1 class="fh">Unit ' + u + ' conquered</h1><p class="fn">' + esc(O.name || "") + ', your class key is yours.</p>'
      + '<div class="fst"><div><b data-n="' + pct + '" data-s="%">0</b><span>accuracy</span></div><div><b data-n="' + ex + '">0</b><span>exercises</span></div><div><b data-n="' + mins + '" data-s=" min">0</b><span>on task</span></div><div><b data-n="' + fx + '">0</b><span>fixed in the fix round</span></div></div>'
      + '<button class="go" id="cfin">Show me my next stage →</button></div>');
    setTimeout(function(){ [].forEach.call(document.querySelectorAll(".fst b"), function(b){ var t = +b.getAttribute("data-n"), c = 0, sf = b.getAttribute("data-s") || "", iv = setInterval(function(){ c += Math.max(1, Math.ceil(t / 24)); if (c >= t){ c = t; clearInterval(iv); } b.textContent = c + sf; }, 40); }); }, 1700);
    el("cfin").onclick = function(){ S.pop = nx; path(); };
  }

  window.CNV = {
    open: function(o){ O = o; R = o.rpc; css(); hlWire(); trk(); updStart(); home(); teacherFlag(); },
    _unitDone: function(){ unitDone(); }
  };
})();
