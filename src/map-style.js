export const canvasStyle=`
:host{display:block;min-width:0;container-type:inline-size;color:var(--text,#eef4fa);font:14px/1.5 system-ui,sans-serif;--paper:var(--panel,var(--surface,#172637));--ink:var(--text,#eef4fa);--tone:var(--accent,#f5c885);--rule:var(--line,#495969);--base:var(--bg,#101c29)}
:host([data-theme=paper]),:host([data-theme=school]){color-scheme:light}
:host([data-theme=archive]),:host([data-theme=neon]),:host([data-theme=noir]),:host([data-theme=meadow]),:host([data-theme=ancient]),:host([data-theme=starmap]),:host([data-theme=rose]),:host([data-theme=wasteland]),:host([data-theme=deepsea]),:host([data-theme=amber]),:host([data-theme=theatre]),:host([data-theme=lasttrain]),:host([data-theme=aurora]),:host([data-theme=glasshouse]),:host([data-theme=japan]){color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
.frame{position:relative;isolation:isolate;background:var(--base);border:1px solid var(--rule);border-radius:15px;overflow:hidden;display:flex;flex-direction:column;height:clamp(400px,66dvh,780px);margin:8px 0;color:var(--ink)}
.frame::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;opacity:.7;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--tone) 9%,transparent),transparent 65%)}
.frame::after{content:"";position:absolute;inset:5px;z-index:2;pointer-events:none;border:1px solid color-mix(in srgb,var(--tone) 17%,transparent);border-radius:inherit}
.bar,.stage,.foot{position:relative;z-index:1}
.drawer{z-index:5}
.frame.embedded:not(.full){height:clamp(240px,42dvh,520px);margin:0;border-radius:12px}
.frame.full{position:fixed;inset:0;width:100%;height:100vh;height:100dvh;max-width:none;max-height:none;z-index:2147483646;border-radius:0;margin:0;padding:0}
.bar,.tools,.row,.foot{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.bar{padding:8px;background:var(--paper);border-bottom:1px solid var(--rule);gap:6px}
.bar .tools{flex:1}
button,input,select{font:inherit;color:inherit;min-width:0}
button{background:transparent;border:1px solid transparent;border-radius:8px;min-height:34px;padding:5px 9px;cursor:pointer;white-space:nowrap}
button:disabled{opacity:.36;cursor:default}
button:enabled:hover,button[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 15%,transparent);border-color:var(--tone)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--tone);outline-offset:1px}
.primary{background:var(--tone);color:var(--base);font-weight:650}
button.primary:enabled:hover{background:var(--tone);filter:brightness(1.12)}
.outline{border-color:var(--rule)}
.stage{position:relative;overflow:hidden;flex:1;touch-action:none;user-select:none;cursor:grab;background-size:cover;background-position:center}
.stage.edit{background-image:radial-gradient(circle,var(--rule) .85px,transparent 1px);background-size:20px 20px}
.stage:active{cursor:grabbing}
.map-backdrop{position:absolute;inset:0;pointer-events:none}
.map-backdrop img{display:block;width:100%;height:100%;object-fit:cover;object-position:center 36%;opacity:.77;mask-image:radial-gradient(ellipse at 48% 26%,#000 12%,#000c 56%,#0006 100%)}
:host([data-theme=paper]) .map-backdrop img,:host([data-theme=school]) .map-backdrop img{opacity:.59}
.world{position:absolute;transform-origin:0 0;top:0;left:0;width:0;height:0}
svg{position:absolute;inset:0;width:1px;height:1px;overflow:visible}
.edge{fill:none;stroke-width:1.9;pointer-events:none}
.hit{stroke:transparent;stroke-width:20;fill:none;cursor:pointer;pointer-events:stroke}
.node,.caption{position:absolute;transform:translate(-50%,-50%)}
.node{width:160px;height:88px;border:1.5px solid var(--paint);border-radius:14px;display:flex;align-items:center;gap:9px;padding:10px;background:var(--paper);box-shadow:0 4px 15px #050b161c;text-align:left;white-space:normal;cursor:default;line-height:1.3}
.node[data-shape=note]{border-radius:5px}
.node.info{border-style:dashed}
.node .portrait{flex:0 0 42px;height:54px;border-radius:6px;display:grid;place-items:center;background:color-mix(in srgb,var(--paint) 16%,var(--paper));color:var(--paint);font:bold 22px serif;object-fit:cover;width:42px}
.node[data-shape=person] .portrait{height:42px;border-radius:50%}
.copy{min-width:0;display:grid;gap:4px;flex:1}
.copy>*{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.copy strong{font-size:15px}
.copy small{font-size:12px;color:var(--muted,var(--ink))}
.copy .jump{color:var(--paint);font-weight:600}
.node:enabled:hover{background:var(--paper)}
.edit .node{cursor:move}
.node.action{cursor:pointer}
.node.selected,.node:focus-visible,.node.action:hover{outline:2px solid var(--paint);outline-offset:3px}
.port{position:absolute;width:26px;height:32px;right:-15px;top:27px;display:grid;place-items:center;cursor:crosshair}
.port:after{content:"";width:10px;height:10px;border:2px solid var(--paper);border-radius:50%;background:var(--paint)}
.caption{font-size:13px;font-weight:500;max-width:112px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:3px 8px;min-height:25px;line-height:18px;border-radius:7px;background:var(--base);color:var(--paint);border:1px solid var(--rule)}
.caption.selected{border-color:var(--paint)}
.dim{opacity:.22}
.foot{border-top:1px solid var(--rule);padding:6px 10px;background:var(--paper);font-size:13px}.foot button{min-width:40px;min-height:40px}
.hint{flex:1;color:var(--muted,var(--ink));min-width:90px;overflow-wrap:anywhere}
.zoom{font-variant-numeric:tabular-nums;min-width:44px;text-align:center}
.drawer{position:absolute;right:10px;top:64px;width:min(266px,calc(100% - 20px));max-height:calc(100% - 122px);overflow:auto;overscroll-behavior:contain;padding:14px;border-radius:12px;border:1px solid var(--rule);background:var(--paper);box-shadow:0 10px 30px #0004;display:grid;gap:10px;z-index:4}
.drawer .row{justify-content:space-between}
.drawer strong{font-size:15px}
.drawer label{display:grid;gap:4px;font-size:13px;min-width:0}
input,select{width:100%;font-size:14px;border-radius:7px;border:1px solid var(--rule);background:var(--base);padding:6px 8px;min-height:36px}
input[type=color]{padding:3px;width:56px}
input[type=checkbox]{min-height:18px;width:18px;accent-color:var(--tone)}
.drawer .pick{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;min-height:60px;padding:9px 10px;border:1px solid var(--rule);border-radius:9px;background:color-mix(in srgb,var(--paper) 86%,var(--base));cursor:pointer;overflow-wrap:anywhere}
.drawer .pick:has(input:checked){border-color:var(--tone);background:color-mix(in srgb,var(--tone) 9%,var(--paper))}
.drawer .pick input[type=checkbox]{display:block;flex:none;align-self:start;width:18px;height:18px;min-width:18px;min-height:18px;margin:2px 0 0;padding:0;accent-color:var(--tone)}
.pick-copy{display:grid;gap:4px;min-width:0}
.pick-heading{display:flex;align-items:baseline;gap:8px;min-width:0}
.pick-heading strong{font-size:14px;line-height:1.4;white-space:normal;overflow-wrap:anywhere}
.pick-number{flex:none;color:var(--tone);font:600 12px/1.4 ui-monospace,monospace;letter-spacing:.04em}
.pick-description,.pick-people{font-size:12px;line-height:1.5;color:var(--muted,var(--ink));white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.danger{color:var(--ink);border-color:#ce706b}
.body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:15px;line-height:1.8;max-height:35dvh;overflow:auto}
.empty{position:absolute;inset:40% 0 auto;text-align:center;pointer-events:none;color:var(--muted)}
@container(min-width:581px){
.frame.embedded:not(.full){height:clamp(420px,50cqw,570px)}
}
@container(max-width:580px){
.map-backdrop img{object-position:center 30%}
.bar{gap:3px;padding:5px}.bar .tools{flex-basis:100%;gap:3px}
button{padding:6px 8px;min-height:40px;font-size:14px}
.foot{padding:4px}.foot button{min-width:44px;min-height:44px;padding:0 8px}.zoom{min-width:50px}
.drawer{top:auto;bottom:6px;left:6px;right:6px;width:auto;max-height:53%;padding:10px}
input,select{font-size:16px;min-height:42px}
.frame{height:clamp(440px,72dvh,720px)}
.hint{font-size:12px}
}

/* Theme-linked story map skins. The graph data and layout remain theme-agnostic. */
:host([data-theme=archive]) .frame{border:3px double color-mix(in srgb,var(--tone) 76%,var(--rule));border-radius:8px;box-shadow:inset 0 0 0 4px color-mix(in srgb,var(--tone) 8%,transparent),0 12px 32px #0005}
:host([data-theme=archive]) .bar{background:linear-gradient(90deg,color-mix(in srgb,var(--paper) 94%,var(--tone)),var(--paper));border-bottom:3px double var(--rule)}
:host([data-theme=archive]) .stage{background-image:repeating-linear-gradient(0deg,transparent 0 27px,color-mix(in srgb,var(--tone) 7%,transparent) 28px 29px),radial-gradient(ellipse at 80% 10%,color-mix(in srgb,var(--tone) 12%,transparent),transparent 48%)}
:host([data-theme=archive]) .node{border-radius:3px 12px 3px 12px;border-style:double;box-shadow:3px 5px 0 color-mix(in srgb,var(--tone) 14%,transparent),0 8px 18px #0003}
:host([data-theme=archive]) .node::before{content:"";position:absolute;inset:5px;border:1px dashed color-mix(in srgb,var(--paint) 38%,transparent);border-radius:inherit;pointer-events:none}
:host([data-theme=archive]) .node .copy strong,:host([data-theme=archive]) .caption{font-family:Georgia,"Noto Serif SC",serif}
:host([data-theme=archive]) .caption{border-radius:2px;font-style:italic}
:host([data-theme=neon]) .frame{border-color:color-mix(in srgb,var(--tone) 72%,#a56cf0);box-shadow:inset 0 0 0 1px #ffffff0b,0 0 28px color-mix(in srgb,var(--tone) 16%,transparent)}
:host([data-theme=neon]) .bar{background:linear-gradient(100deg,#1d1740,var(--paper) 58%,#29163a);border-bottom-color:color-mix(in srgb,var(--tone) 55%,var(--rule))}
:host([data-theme=neon]) .stage{background-image:linear-gradient(color-mix(in srgb,var(--tone) 7%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--tone) 7%,transparent) 1px,transparent 1px),radial-gradient(ellipse at 50% 50%,#7c45a42b,transparent 65%);background-size:28px 28px,28px 28px,auto}
:host([data-theme=neon]) .node{border-radius:6px;background:linear-gradient(135deg,color-mix(in srgb,var(--paper) 88%,#6d3db3),var(--paper));box-shadow:0 0 18px color-mix(in srgb,var(--paint) 24%,transparent),inset 0 1px #ffffff22}
:host([data-theme=neon]) .node::before{content:"";position:absolute;inset:2px;border:1px solid color-mix(in srgb,var(--paint) 38%,transparent);border-radius:4px;pointer-events:none}
:host([data-theme=neon]) .edge{stroke-width:2.4;filter:drop-shadow(0 0 4px color-mix(in srgb,var(--tone) 60%,transparent))}
:host([data-theme=neon]) .caption{border-radius:999px;box-shadow:0 0 12px color-mix(in srgb,var(--tone) 25%,transparent)}
:host([data-theme=paper]) .frame{border-radius:4px;border-color:color-mix(in srgb,var(--tone) 65%,var(--rule));box-shadow:5px 7px 0 #80654a22,0 14px 30px #5b453022}
:host([data-theme=paper]) .bar{background:repeating-linear-gradient(0deg,transparent 0 25px,#8b6e5810 26px 27px),var(--paper);border-bottom:2px solid color-mix(in srgb,var(--tone) 45%,var(--rule))}
:host([data-theme=paper]) .stage{background-image:repeating-linear-gradient(0deg,transparent 0 30px,#9d7d641b 31px 32px),linear-gradient(90deg,transparent 0 36px,#b45c4d22 37px 38px,transparent 39px),radial-gradient(circle at 80% 18%,#d8b48a22,transparent 45%)}
:host([data-theme=paper]) .node{border-radius:2px 12px 2px 12px;background:linear-gradient(135deg,#fffdf6,var(--paper));box-shadow:3px 5px 0 #92775a35,0 8px 14px #6b4b3020}
:host([data-theme=paper]) .node::before{content:"";position:absolute;inset:5px;border:1px dashed color-mix(in srgb,var(--tone) 42%,transparent);pointer-events:none}
:host([data-theme=paper]) .caption{border-radius:2px;background:#fffaf0;color:#754b3b}
:host([data-theme=noir]) .frame{border:3px double var(--rule);border-radius:3px;box-shadow:inset 0 0 0 5px #ffffff08,0 15px 36px #0009}
:host([data-theme=noir]) .bar{background:linear-gradient(90deg,#171819,#303133 50%,#171819);border-bottom:2px solid #a3a3a655}
:host([data-theme=noir]) .stage{background-image:repeating-linear-gradient(90deg,transparent 0 4px,#ffffff07 5px 6px),linear-gradient(180deg,#ffffff09,transparent 35%,#0003)}
:host([data-theme=noir]) .node{border-radius:2px;border-width:2px;background:linear-gradient(145deg,#333537,var(--paper) 75%);box-shadow:0 0 0 3px #08090a,0 7px 18px #0009}
:host([data-theme=noir]) .node::before{content:"";position:absolute;inset:4px;border:1px solid #ffffff22;pointer-events:none}
:host([data-theme=noir]) .edge{stroke-dasharray:7 3;stroke-width:2}
:host([data-theme=noir]) .caption{border-radius:2px;text-transform:uppercase;letter-spacing:.06em}
:host([data-theme=meadow]) .frame{border-radius:22px 7px 22px 7px;border-color:color-mix(in srgb,var(--tone) 55%,var(--rule));box-shadow:inset 0 0 0 4px #ffffff08,0 14px 32px #0005}
:host([data-theme=meadow]) .bar{background:radial-gradient(ellipse at 100% 0%,color-mix(in srgb,var(--tone) 15%,transparent),transparent 48%),var(--paper)}
:host([data-theme=meadow]) .stage{background-image:radial-gradient(ellipse at 15% 25%,color-mix(in srgb,var(--tone) 11%,transparent) 0 2px,transparent 3px),radial-gradient(ellipse at 80% 72%,color-mix(in srgb,var(--tone) 10%,transparent) 0 3px,transparent 4px),repeating-radial-gradient(ellipse at 90% 10%,transparent 0 22px,color-mix(in srgb,var(--tone) 5%,transparent) 23px 24px,transparent 25px 48px)}
:host([data-theme=meadow]) .node{border-radius:20px 6px 20px 6px;box-shadow:0 7px 18px #071a1238,inset 0 1px #ffffff15}
:host([data-theme=meadow]) .node .portrait{border-radius:14px 5px 14px 5px}
:host([data-theme=meadow]) .caption{border-radius:12px 4px 12px 4px}
:host([data-theme=ancient]) .frame{border:3px double var(--tone);border-radius:3px;box-shadow:inset 0 0 0 5px color-mix(in srgb,var(--tone) 8%,transparent),0 16px 35px #0007}
:host([data-theme=ancient]) .bar{background:repeating-linear-gradient(135deg,transparent 0 15px,#dbb77c0c 16px 17px),linear-gradient(90deg,#34242a,var(--paper) 45%,#34242a);border-bottom:2px solid color-mix(in srgb,var(--tone) 55%,var(--rule))}
:host([data-theme=ancient]) .stage{background-image:repeating-linear-gradient(45deg,transparent 0 24px,#dbb77c0b 25px 26px),repeating-linear-gradient(-45deg,transparent 0 24px,#dbb77c0b 25px 26px),radial-gradient(ellipse at 50% 0%,#b98d6c22,transparent 55%)}
:host([data-theme=ancient]) .node{border-radius:2px;border:3px double var(--paint);background:linear-gradient(135deg,#3c2a30,var(--paper));box-shadow:0 8px 20px #100a1088}
:host([data-theme=ancient]) .node::before{content:"";position:absolute;inset:5px;border:1px solid color-mix(in srgb,var(--tone) 30%,transparent);pointer-events:none}
:host([data-theme=ancient]) .node .copy strong,:host([data-theme=ancient]) .caption{font-family:"Noto Serif SC","Songti SC",serif}
:host([data-theme=ancient]) .caption{border-radius:2px}
:host([data-theme=starmap]) .frame{border-color:#64a9c2a8;border-radius:18px 4px 18px 4px;box-shadow:inset 0 0 0 1px #9bdbe91a,0 0 25px #2b759333}
:host([data-theme=starmap]) .bar{background:radial-gradient(circle at 88% 30%,#e5f5f9 0 1px,transparent 2px),linear-gradient(110deg,#102b43,var(--paper));border-bottom-color:#64a9c277}
:host([data-theme=starmap]) .stage{background-image:radial-gradient(circle at 12% 18%,#e5f5f9aa 0 1px,transparent 2px),radial-gradient(circle at 78% 26%,#9bdbe9aa 0 1px,transparent 2px),radial-gradient(circle at 45% 75%,#e5f5f966 0 1px,transparent 2px),radial-gradient(circle at 75% 35%,transparent 0 48px,#9bdbe91a 49px 50px,transparent 51px 78px,#9bdbe912 79px 80px,transparent 81px),linear-gradient(145deg,#0b2038,#102b43)}
:host([data-theme=starmap]) .node{border-radius:18px 4px 18px 4px;box-shadow:0 0 0 1px #9bdbe922,0 0 18px #4ca9c233,0 8px 18px #0005}
:host([data-theme=starmap]) .node .portrait{border:1px solid #9bdbe9;border-radius:50%;box-shadow:0 0 10px #9bdbe955}
:host([data-theme=starmap]) .edge{stroke-width:2.1;filter:drop-shadow(0 0 4px #70c8db77)}
:host([data-theme=starmap]) .caption{border-radius:999px;background:#0b2038}
:host([data-theme=rose]) .frame{border-radius:24px 24px 7px 7px;border-color:#dea5acaa;box-shadow:inset 0 0 0 4px #f2c5b511,0 16px 36px #0006}
:host([data-theme=rose]) .bar{background:radial-gradient(ellipse at 80% 0%,#eaa6a344,transparent 45%),linear-gradient(100deg,#4a3040,var(--paper))}
:host([data-theme=rose]) .stage{background-image:radial-gradient(ellipse at 14% 18%,#f2c5b522 0 8px,transparent 9px),radial-gradient(ellipse at 82% 76%,#eaa6a522 0 12px,transparent 13px),radial-gradient(ellipse at 55% 42%,#f2c5b511 0 4px,transparent 5px),linear-gradient(145deg,#3b2936,#4a3040)}
:host([data-theme=rose]) .node{border-radius:22px 22px 6px 6px;box-shadow:0 9px 22px #1b0d174d,0 0 15px #d3829620}
:host([data-theme=rose]) .node::after{content:"✦";position:absolute;right:9px;top:5px;color:color-mix(in srgb,var(--tone) 70%,transparent);font-size:13px;pointer-events:none}
:host([data-theme=rose]) .caption{border-radius:999px;background:#3d2936}
:host([data-theme=wasteland]) .frame{border-radius:4px;border-width:2px;border-color:#c9805488;box-shadow:inset 0 0 0 4px #0003,0 14px 30px #0008}
:host([data-theme=wasteland]) .bar{background:repeating-linear-gradient(135deg,#f3a96916 0 7px,transparent 8px 18px),#252b2d;border-bottom:3px solid var(--tone)}
:host([data-theme=wasteland]) .stage{background-image:repeating-linear-gradient(0deg,transparent 0 30px,#f3a9690c 31px 32px),repeating-linear-gradient(90deg,transparent 0 30px,#f3a96908 31px 32px),radial-gradient(ellipse at 50% 0%,#a75b3c33,transparent 55%)}
:host([data-theme=wasteland]) .node{border-radius:2px;border-left:5px solid var(--paint);background:linear-gradient(100deg,#171d1f55,var(--paper));box-shadow:4px 5px 0 #080c0d88}
:host([data-theme=wasteland]) .node.info{border-style:dashed}
:host([data-theme=wasteland]) .caption{border-radius:2px;text-transform:uppercase;font:700 11px/1.4 ui-monospace,monospace;letter-spacing:.06em}
:host([data-theme=deepsea]) .frame{border-radius:18px 5px 18px 5px;border-color:#72b8c599;box-shadow:inset 0 0 0 4px #84dadd0b,0 14px 34px #0008}
:host([data-theme=deepsea]) .bar{background:radial-gradient(ellipse at 88% 0%,#84dadd25,transparent 50%),linear-gradient(100deg,#0c2b39,var(--paper))}
:host([data-theme=deepsea]) .stage{background-image:radial-gradient(circle at 20% 25%,#84dadd66 0 1px,transparent 3px),radial-gradient(circle at 72% 68%,#84dadd44 0 2px,transparent 4px),radial-gradient(ellipse at 50% 100%,#1e718044,transparent 55%),repeating-radial-gradient(ellipse at 50% 120%,transparent 0 24px,#84dadd0c 25px 26px,transparent 27px 48px)}
:host([data-theme=deepsea]) .node{border-radius:17px 5px 17px 5px;box-shadow:0 0 17px #3eb5c322,0 8px 18px #0005}
:host([data-theme=deepsea]) .node .portrait{border-radius:50%;box-shadow:0 0 0 2px #84dadd55}
:host([data-theme=deepsea]) .edge{stroke-width:2.2;filter:drop-shadow(0 0 3px #3eb5c355)}
:host([data-theme=deepsea]) .caption{border-radius:10px 3px 10px 3px}
:host([data-theme=amber]) .frame{border-radius:10px 3px 10px 3px;border-color:#d3a466aa;box-shadow:inset 0 0 0 4px #e9bd750c,0 14px 32px #0008}
:host([data-theme=amber]) .bar{background:linear-gradient(100deg,#3d291b,var(--paper) 52%,#3d291b);border-bottom:2px solid #d3a46666}
:host([data-theme=amber]) .stage{background-image:repeating-linear-gradient(165deg,transparent 0 42px,#e9bd750d 43px 44px),radial-gradient(ellipse at 20% 100%,#a3603133,transparent 55%),radial-gradient(ellipse at 85% 0%,#f2c46f22,transparent 48%)}
:host([data-theme=amber]) .node{border-radius:16px 3px 16px 3px;border-color:color-mix(in srgb,var(--paint) 75%,#8b562e);box-shadow:0 7px 18px #130b0788,inset 0 1px #ffffff12}
:host([data-theme=amber]) .node::before{content:"";position:absolute;inset:4px;border:1px solid #e9bd7530;pointer-events:none}
:host([data-theme=amber]) .caption{border-radius:3px 9px 3px 9px}
:host([data-theme=theatre]) .frame{border-radius:5px 5px 18px 18px;border:2px solid #c18ba588;box-shadow:inset 0 0 0 5px #e1b7830c,0 18px 38px #0009}
:host([data-theme=theatre]) .bar{background:radial-gradient(ellipse at 50% 0%,#e1b7832b,transparent 55%),linear-gradient(90deg,#241629,var(--paper) 50%,#241629);border-bottom:2px double var(--tone)}
:host([data-theme=theatre]) .stage{background-image:linear-gradient(90deg,#120b1880,transparent 16% 84%,#120b1880),radial-gradient(ellipse at 50% -10%,#e1b78330,transparent 55%),linear-gradient(180deg,#342137,#211625)}
:host([data-theme=theatre]) .node{border:3px double var(--paint);border-radius:3px 13px;background:linear-gradient(145deg,#463047,var(--paper));box-shadow:0 8px 24px #08050a99}
:host([data-theme=theatre]) .node .copy strong,:host([data-theme=theatre]) .caption{font-family:"Noto Serif SC","Songti SC",serif}
:host([data-theme=theatre]) .caption{border-radius:2px}
:host([data-theme=lasttrain]) .frame{border-radius:6px 6px 18px 6px;border-color:#b38b6188;box-shadow:inset 0 0 0 4px #d9a86e0b,0 14px 32px #0008}
:host([data-theme=lasttrain]) .bar{background:linear-gradient(90deg,#182633,var(--paper) 50%,#182633);border-bottom:2px solid #d9a86e66}
:host([data-theme=lasttrain]) .stage{background-image:linear-gradient(90deg,transparent 0 19px,#d9a86e12 20px 21px,transparent 22px 42px),linear-gradient(0deg,transparent 0 19px,#d9a86e12 20px 21px,transparent 22px 42px),radial-gradient(ellipse at 20% 0%,#b7793d2b,transparent 48%)}
:host([data-theme=lasttrain]) .node{border-radius:4px 15px 4px 15px;border-style:dashed;box-shadow:0 7px 16px #050c1388}
:host([data-theme=lasttrain]) .node::before{content:"";position:absolute;inset:5px;border:1px solid #d9a86e33;pointer-events:none}
:host([data-theme=lasttrain]) .edge{stroke-dasharray:9 4;stroke-width:2.3}
:host([data-theme=lasttrain]) .caption{border-radius:3px 9px 3px 9px}
:host([data-theme=aurora]) .frame{border-radius:18px 5px 18px 5px;border-color:#77bfc58a;box-shadow:inset 0 0 0 1px #90e5d71a,0 0 26px #48c9cf1f}
:host([data-theme=aurora]) .bar{background:linear-gradient(105deg,#102d45,#174253,var(--paper));border-bottom-color:#90e5d766}
:host([data-theme=aurora]) .stage{background-image:radial-gradient(ellipse at 18% 8%,#40c9b733,transparent 35%),radial-gradient(ellipse at 80% 22%,#4a9de033,transparent 38%),radial-gradient(ellipse at 55% 90%,#9b73c222,transparent 45%),linear-gradient(150deg,#102c42,#0a1b2a)}
:host([data-theme=aurora]) .node{border-radius:15px 5px 15px 5px;background:linear-gradient(135deg,color-mix(in srgb,var(--paper) 90%,#3aa99c),var(--paper));box-shadow:0 0 18px #48c9cf25,0 8px 18px #0005}
:host([data-theme=aurora]) .node::before{content:"";position:absolute;inset:3px;border:1px solid #90e5d733;border-radius:12px 3px 12px 3px;pointer-events:none}
:host([data-theme=aurora]) .edge{stroke-width:2.3;filter:drop-shadow(0 0 4px #48c9cf44)}
:host([data-theme=aurora]) .caption{border-radius:999px}
:host([data-theme=glasshouse]) .frame{border-radius:18px 5px 18px 5px;border-color:#9db79d99;box-shadow:inset 0 0 0 4px #dab4870b,0 14px 30px #0007}
:host([data-theme=glasshouse]) .bar{background:linear-gradient(90deg,#21392d,var(--paper) 50%,#21392d);border-bottom-color:#dab48766}
:host([data-theme=glasshouse]) .stage{background-image:linear-gradient(90deg,#b7d5b20d 1px,transparent 1px),linear-gradient(#b7d5b20d 1px,transparent 1px),radial-gradient(ellipse at 75% 25%,#dab48722,transparent 45%);background-size:34px 34px,34px 34px,auto}
:host([data-theme=glasshouse]) .node{border-radius:17px 5px 17px 5px;background:linear-gradient(135deg,color-mix(in srgb,var(--paper) 94%,#7e9d78),var(--paper));box-shadow:0 8px 20px #0c151055,inset 0 1px #ffffff18}
:host([data-theme=glasshouse]) .node::before{content:"";position:absolute;inset:4px;border:1px solid #dab4873b;border-radius:13px 3px 13px 3px;pointer-events:none}
:host([data-theme=glasshouse]) .caption{border-radius:12px 3px 12px 3px}
:host([data-theme=japan]) .frame{border-radius:12px 12px 18px 18px;border:2px solid #c889a688;box-shadow:inset 0 0 0 5px #dfbd9a0c,0 16px 34px #080a1688}
:host([data-theme=japan]) .bar{background:repeating-linear-gradient(90deg,transparent 0 20px,#d6b57b0a 21px 22px),linear-gradient(100deg,#292139,var(--paper) 55%,#292139);border-bottom:2px solid #d8b78366}
:host([data-theme=japan]) .stage{background-image:radial-gradient(circle at 18% 20%,#e8b9c955 0 4px,transparent 5px),radial-gradient(circle at 80% 68%,#e8b9c933 0 6px,transparent 7px),repeating-linear-gradient(90deg,transparent 0 38px,#d8b7830b 39px 40px),linear-gradient(155deg,#292139,#151827)}
:host([data-theme=japan]) .node{border-radius:12px 12px 18px 18px;border-top:3px solid var(--paint);box-shadow:0 8px 20px #080a1688}
:host([data-theme=japan]) .node::before{content:"";position:absolute;inset:5px;border:1px solid #dfbd9a33;border-radius:8px 8px 13px 13px;pointer-events:none}
:host([data-theme=japan]) .node .copy strong,:host([data-theme=japan]) .caption{font-family:"Noto Serif SC","Songti SC",serif}
:host([data-theme=japan]) .caption{border-radius:10px 3px 10px 3px}
:host([data-theme=school]) .frame{border-radius:15px;border-color:#b8cbdf;box-shadow:0 12px 28px #5881a822,inset 0 0 0 4px #ffffff88}
:host([data-theme=school]) .bar{background:linear-gradient(90deg,#f7faff,#fff 50%,#f7faff);border-bottom:2px solid #d5deee}
:host([data-theme=school]) .stage{background-image:repeating-linear-gradient(0deg,transparent 0 27px,#9bb8d51c 28px 29px),linear-gradient(90deg,transparent 0 34px,#e9a7b522 35px 36px,transparent 37px),radial-gradient(circle at 88% 18%,#f3bdd144 0 20px,transparent 21px)}
:host([data-theme=school]) .node{border-radius:13px;background:linear-gradient(145deg,#fff,#f5f8fe);border-color:#b8cbdf;box-shadow:0 7px 18px #5881a82a}
:host([data-theme=school]) .node::before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:linear-gradient(#f0b6c8,#b8d5ec);pointer-events:none}
:host([data-theme=school]) .node .portrait{border-radius:10px}
:host([data-theme=school]) .caption{border-radius:999px;background:#fff;color:#32659b;border-color:#b8cbdf}
@media(prefers-reduced-motion:reduce){.node,.edge,.caption{transition:none}}

`;
