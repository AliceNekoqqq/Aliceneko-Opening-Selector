import {THEME_IDS} from './themes.js';

// The cover can be light while a photograph still needs a dark reading area.
// Fields: cover, heading, emphasis, poster shade, poster accent, corners, mark, type.
const finishes={
  archive:   ['#30251e','#fff2d8','#ecbd7c','#2e2119','#f4cf93',4,'№','serif'],
  neon:      ['#11132e','#f2f6ff','#82f4ff','#171437','#efadff',6,'//','sans'],
  paper:     ['#f7f2e7','#312c27','#873926','#302e2a','#efd6ae',3,'墨','serif'],
  noir:      ['#111111','#f7f4eb','#f1eee3','#101010','#f5f2ea',2,'◆','serif'],
  meadow:    ['#172e24','#f4fae9','#cde99c','#1a342a','#e0f9a6',19,'❧','serif'],
  ancient:   ['#102e2b','#fff5df','#f4ce8a','#0c302d','#f5d095',4,'序','serif'],
  starmap:   ['#0b1b33','#eef7ff','#97dbff','#10203a','#b8e5ff',8,'✧','mono'],
  rose:      ['#38141f','#fff1e7','#f4b7aa','#37101b','#ffd1a2',18,'❦','serif'],
  wasteland: ['#181b1c','#fff9e9','#ffc54d','#151817','#ffc54d',1,'///','sans'],
  deepsea:   ['#052532','#eafcff','#70efed','#022735','#88f2f6',18,'≈','sans'],
  amber:     ['#392217','#fff5db','#ffcc74','#392014','#ffdb97',10,'☼','serif'],
  theatre:   ['#24152f','#fff6f1','#f7d79d','#2a142c','#ffe1b1',12,'✦','serif'],
  lasttrain: ['#142331','#f1f5f9','#ffcf8a','#16232e','#ffc57c',5,'»','mono'],
  aurora:    ['#11243a','#effffb','#94f8d6','#13243a','#b2ffe4',20,'✴','sans'],
  glasshouse:['#16312c','#effff4','#b8ebce','#132f29','#cef6d9',14,'❀','serif'],
  japan:     ['#381d1e','#fff5e6','#ffb99c','#371c1b','#ffd6a6',6,'❖','serif'],
  school:    ['#f3f7ff','#203960','#a62b57','#172c54','#ffcedd',15,'✿','serif'],
};
const fonts={
  serif:'"Songti SC","Noto Serif CJK SC","Noto Serif SC",SimSun,serif',
  sans:'system-ui,"Noto Sans SC",sans-serif',
  mono:'ui-monospace,"SFMono-Regular","Noto Sans SC",monospace'
};

export function themeFinish(id){
  const [shade,ink,accent,poster,foil,radius,mark,type]=finishes[id]||finishes.archive;
  const light=id==='school'||id==='paper';
  return {shade,ink,accent,poster,foil,radius,mark,font:fonts[type],light,
    field:id==='ancient'?'#fffaf0':light?'#ffffff':poster,
    fieldInk:id==='ancient'?'#153b34':ink,
    fieldAccent:id==='ancient'?'#913a2d':accent};
}

// Shared by the saved selector, the draft iframe, detached settings and player.
export function applyDialogFinish(dialog,computed){
  // Dialogs live outside the selector document. Read through the source palette.
  const t=themeFinish(dialog.dataset.theme);
  dialog.style.setProperty('--finish-radius',computed.getPropertyValue('--finish-radius')||t.radius+'px');
  dialog.style.setProperty('--finish-font',computed.getPropertyValue('--finish-face')||t.font);
  if(computed.getPropertyValue('--field-scheme')==='light'&&dialog.dataset.theme==='ancient'){
    dialog.style.setProperty('color-scheme','light');
  }
}

export const FINISH_CSS=THEME_IDS.map(id=>{
  const t=themeFinish(id);
  return `:is(.uos,.uos-sheet,.uos-user-panel)[data-theme="${id}"]{
    --shade:${t.shade};--cover-ink:${t.ink};--cover-base:${t.accent};
    --photo-base:${t.poster};--photo-accent:${t.foil};
    --finish-radius:${t.radius}px;--finish-mark:"${t.mark}";--finish-font:${t.font};
    --field-bg:${t.field};--field-ink:${t.fieldInk};--field-accent:${t.fieldAccent};
    --field-scheme:${t.light||id==='ancient'?'light':'dark'};
    --focus-fill:${id==='school'?'#396ab0':t.accent};
    --focus-ink:${id==='school'?'#ffffff':t.shade};
    --cover-shadow:${t.light?'#ffffffb8':'#0009'};
  }`;
}).join('\n')+`
:is(.uos,.uos-sheet,.uos-user-panel)[data-theme]{
  --finish-emphasis:var(--uos-cover-custom,var(--cover-base));
  --finish-face:var(--uos-font-custom,var(--finish-font));
  --finish-corner:var(--uos-radius-custom,var(--finish-radius));
  --photo-detail:var(--uos-cover-custom,var(--photo-accent));
  --field-line:color-mix(in srgb,var(--field-ink) 23%,var(--field-bg));
}
/* Number plates work on both uploaded art and default covers. */
:is(.uos,.uos-sheet)[data-theme] :is(.uos-card-shell,.uos-card-preview) .uos-cover.has-image .uos-number{
  background:var(--plate-bg,var(--photo-base));color:var(--plate-ink,var(--photo-accent));
  font-family:var(--finish-face);border-radius:min(9px,var(--finish-radius));
  border:1px solid color-mix(in srgb,currentColor 32%,transparent);
}
.uos[data-theme] .uos-card-shell.uos-poster-shell{border-radius:var(--finish-corner)}
.uos[data-theme] .uos-cover-id{color:white;text-shadow:0 1px 4px #000,0 0 12px #000a}
.uos[data-theme] .uos-cover-bar{background:linear-gradient(#0004,transparent)}
.uos[data-theme] .uos-opening-count b{font-family:var(--finish-face)}
.uos[data-theme] .uos-results{display:flex;align-items:center;gap:12px}
.uos[data-theme] .uos-results:not(:empty)::after{
  content:"";height:1px;flex:1;background:var(--line);pointer-events:none;
}
.uos[data-theme] .uos-blind-trigger .uos-blind-trigger-title{font-family:var(--finish-face)!important}
:is(.uos,.uos-sheet)[data-theme] [data-auto-title=true] .uos-title-run[data-fx~=spark]::after{content:var(--auto-mark,"✦")}
/* Only automatic accents change shape. Explicit arcs and stars stay literal. */
:is(.uos,.uos-sheet):is([data-theme=noir],[data-theme=wasteland],[data-theme=neon],[data-theme=lasttrain],[data-theme=archive]) [data-auto-title=true] .uos-title-run[data-fx~=arc]{
 background:linear-gradient(currentColor,currentColor) left bottom/100% .035em no-repeat;
}
[data-theme=archive]:is(.uos,.uos-sheet){--auto-mark:"";--plate-bg:#e2c58e;--plate-ink:#392311}
.uos[data-theme=archive] .uos-card-shell{border-style:dashed}
.uos[data-theme=archive] .uos-kicker{border-left:3px double currentColor;padding-left:10px}
.uos[data-theme=neon] .uos-kicker,.uos[data-theme=neon] .uos-opening-count b{filter:drop-shadow(0 0 5px #34d8ff80)}
.uos[data-theme=neon] .uos-poster-shell{border-color:#766bb8;box-shadow:0 0 12px #756df32b}
:is(.uos,.uos-sheet)[data-theme=paper]{--auto-mark:"";--plate-bg:#f6ecd7;--plate-ink:#792f22}
.uos[data-theme=paper] .uos-masthead .uos-kicker:before,.uos[data-theme=ancient] .uos-masthead .uos-kicker:before{
 width:23px;line-height:23px;text-align:center;font:600 15px/23px var(--finish-font);background:#963325;color:#ffedce;border-radius:2px;
}
:is(.uos,.uos-sheet)[data-theme=noir]{--auto-mark:"";--sprockets:repeating-linear-gradient(90deg,#eae7de 0 7px,transparent 7px 14px)}
.uos[data-theme=noir] .uos-masthead-copy{text-align:center}
.uos[data-theme=noir] .uos-intro{margin-inline:auto}
.uos[data-theme=noir] .uos-masthead .uos-kicker{justify-content:center}
.uos[data-theme=noir] .uos-masthead .uos-kicker:before,.uos[data-theme=noir] .uos-masthead .uos-kicker:after{
 content:"";display:block;flex:1;height:1px;background:linear-gradient(currentColor,currentColor);opacity:.6;
}
.uos[data-theme=noir] .uos-results:not(:empty)::after{height:4px;background:var(--sprockets);opacity:.64}
:is(.uos,.uos-sheet)[data-theme=noir] [data-cover-style=poster]>.uos-cover:after{
 content:"";position:absolute;inset:0 0 auto;height:11px;background:#111 var(--sprockets) 3px center/100% 4px no-repeat;pointer-events:none;
}
:is(.uos,.uos-sheet)[data-theme=noir] .uos-cover.has-image .uos-number{margin-top:7px}
:is(.uos,.uos-sheet)[data-theme=meadow]{--auto-mark:"❧"}
.uos[data-theme=meadow] .uos-card-shell.uos-poster-shell{border-radius:var(--uos-radius-custom,24px 5px 24px 5px)}
:is(.uos,.uos-sheet)[data-theme=ancient]{--auto-mark:"";--plate-bg:#903323;--plate-ink:#fff0cc}
.uos[data-theme=ancient]{--bg:#f4efdf;--panel:#fffaf0;--surface:#fff9ed;--line:#c5b791;--text:#183932;--muted:#495d51;--accent:#913a2d;color-scheme:light}
.uos[data-theme=ancient] .uos-masthead::after{background:linear-gradient(var(--shade),var(--bg) 78%,transparent)}
.uos[data-theme=ancient] .uos-masthead{border-bottom:2px solid #cbab70}
:is(.uos,.uos-sheet)[data-theme=ancient] .uos-cover.has-image .uos-number{
 align-self:flex-start;padding-bottom:12px;clip-path:polygon(0 0,100% 0,100% 100%,50% 83%,0 100%);
}
.uos[data-theme=ancient] .uos-poster-shell .uos-card-actions{background:var(--photo-base);padding-top:5px}
.uos[data-theme=ancient] .uos-poster-shell .uos-card-actions :is(.uos-card-preview-button,.uos-opening-favorite:not([aria-pressed=true])){
 border-color:#bda466!important;background:#1b413e!important;color:#f5d095!important;
}
:is(.uos,.uos-sheet)[data-theme=starmap]{--auto-mark:"✧"}
.uos[data-theme=starmap] .uos-masthead .uos-kicker:before{background:radial-gradient(circle,currentColor 1px,transparent 2px) right center/7px 6px repeat-x}
.uos[data-theme=starmap] .uos-poster-shell{outline:1px solid #7dd7ff55;outline-offset:-4px}
:is(.uos,.uos-sheet)[data-theme=rose]{--auto-mark:"❦";--plate-bg:#581927;--plate-ink:#f7d5bf}
.uos[data-theme=rose] .uos-card-shell.uos-poster-shell{border-radius:var(--uos-radius-custom,28px 28px 6px 6px)}
.uos[data-theme=rose] .uos-top{border-top:3px double #ffd9ca5c}
:is(.uos,.uos-sheet)[data-theme=wasteland]{--auto-mark:"";--plate-bg:#ffc54d;--plate-ink:#171818;--hazard:repeating-linear-gradient(115deg,currentColor 0 5px,transparent 5px 9px)}
.uos[data-theme=wasteland] .uos-masthead .uos-kicker:before{content:"";background:var(--hazard);height:10px;width:36px}
.uos[data-theme=wasteland] .uos-masthead .uos-kicker:after{display:block;content:"";margin-left:auto;width:58px;height:14px;background:repeating-linear-gradient(90deg,currentColor 0 1px,transparent 1px 3px,currentColor 3px 6px,transparent 6px 8px)}
.uos[data-theme=wasteland] .uos-results:not(:empty)::after{flex:0 0 44px;height:8px;margin-left:auto;background:var(--hazard);color:var(--cover-base)}
.uos[data-theme=wasteland] .uos-card-shell.uos-poster-shell{clip-path:polygon(0 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%)}
:is(.uos,.uos-sheet)[data-theme=wasteland] .uos-cover.has-image .uos-number{font-weight:900;padding-right:16px;clip-path:polygon(0 0,100% 0,75% 100%,0 100%)}
:is(.uos,.uos-sheet)[data-theme=deepsea]{--auto-mark:"∘"}
.uos[data-theme=deepsea] .uos-masthead .uos-top{border-top:2px dotted #64e2e590}
.uos[data-theme=deepsea] .uos-poster-shell{box-shadow:0 3px 14px #65f4fc29}
:is(.uos,.uos-sheet)[data-theme=amber]{--auto-mark:"☼";--plate-bg:#f6cd85;--plate-ink:#4a2719}
.uos[data-theme=amber] .uos-display-mode{border-radius:30px}
.uos[data-theme=amber] .uos-masthead .uos-kicker{letter-spacing:.33em}
.uos[data-theme=theatre] .uos-card-shell.uos-poster-shell{border-radius:var(--uos-radius-custom,42px 42px 5px 5px);outline:1px solid #c4985c;outline-offset:-5px}
.uos[data-theme=theatre] .uos-masthead .uos-top{border-top:3px double #f7d79d73}
:is(.uos,.uos-sheet)[data-theme=lasttrain]{--auto-mark:"";--plate-bg:#ffcf8a;--plate-ink:#142331}
.uos[data-theme=lasttrain] .uos-poster-shell .uos-card-actions{border-top:1px dashed #ffcf8a85;padding-top:6px}
.uos[data-theme=lasttrain] .uos-masthead .uos-kicker{font-family:ui-monospace,monospace}
:is(.uos,.uos-sheet)[data-theme=aurora]{--auto-mark:"✧"}
.uos[data-theme=aurora] .uos-masthead .uos-kicker:before{background:linear-gradient(100deg,#78dbff,#7ff1c1,#d7afff) right center/29px 3px no-repeat}
.uos[data-theme=aurora] .uos-poster-shell{border-color:#96f2dd88;box-shadow:0 0 14px #8bfde51a}
:is(.uos,.uos-sheet)[data-theme=glasshouse]{--auto-mark:"❀"}
.uos[data-theme=glasshouse] .uos-card-shell.uos-poster-shell{border-radius:var(--uos-radius-custom,55px 55px 10px 10px);outline:1px solid #98e5c850;outline-offset:-5px}
:is(.uos,.uos-sheet)[data-theme=japan]{--auto-mark:"❖";--plate-bg:#8e2a21;--plate-ink:#ffefdb}
.uos[data-theme=japan] .uos-masthead .uos-kicker{border-bottom:1px solid #efaa8c66;width:fit-content;padding-bottom:5px}
:is(.uos,.uos-sheet)[data-theme=school]{--auto-mark:"✿";--plate-bg:white;--plate-ink:#305788}
.uos[data-theme=school] .uos-masthead .uos-kicker:before{font-size:21px}
.uos[data-theme=school] .uos-poster-shell .uos-card-actions .uos-card-preview-button{background:#eaf2ff!important;color:#365c91!important}
.uos[data-theme=school] .uos-poster-shell .uos-card-actions .uos-opening-favorite[aria-pressed=false]{background:#ffeff4!important;color:#ac3159!important}
`;
