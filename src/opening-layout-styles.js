import {FINISH_CSS} from './theme-finishes.js';
// The same layout vocabulary applies to author pages and ordinary-card panels.
export const OPENING_LAYOUT_CSS = `
${FINISH_CSS}
.uos[data-layout=gallery] .uos-grid,.uos-user-panel[data-layout=gallery] .uos-user-list{grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));align-items:start}
.uos[data-layout=gallery] .uos-card-shell .uos-cover{height:auto;aspect-ratio:16/9}
.uos-user-panel[data-layout=gallery] .uos-user-default-cover{height:auto;aspect-ratio:16/9}
.uos[data-layout=gallery] .uos-card-body,.uos-user-panel[data-layout=gallery] .uos-user-card-body{min-width:0}
.uos[data-layout=catalog] .uos-grid,.uos-user-panel[data-layout=catalog] .uos-user-list{grid-template-columns:minmax(0,1fr)}
.uos[data-layout=catalog] .uos-card-shell .uos-card{display:grid;grid-template-columns:minmax(120px,26%) minmax(0,1fr);align-items:stretch}
.uos[data-layout=catalog] .uos-card-shell .uos-cover{height:auto;min-height:160px;border-bottom:0}
.uos[data-layout=catalog] .uos-card-shell .uos-card-body{min-height:0;padding:18px 22px}
.uos-user-panel[data-layout=catalog] .uos-user-card{display:grid;grid-template-columns:minmax(110px,24%) minmax(0,1fr);gap:18px}
.uos-user-panel[data-layout=catalog] .uos-user-default-cover{height:auto;min-height:145px;margin:0}
.uos-user-panel[data-layout=catalog] .uos-user-card>.uos-user-select{grid-column:1/-1}
.uos[data-layout=dossier] .uos-grid,.uos-user-panel[data-layout=dossier] .uos-user-list{grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));align-items:start}
.uos[data-layout=dossier] .uos-card-shell{border-radius:4px;border-top:3px solid var(--accent)}
.uos[data-layout=dossier] .uos-card-shell .uos-cover{height:72px;border-bottom:1px dashed var(--line)}
.uos[data-layout=dossier] .uos-card-shell .uos-number{font:600 27px/1.2 ui-monospace,monospace;letter-spacing:.08em}
.uos[data-layout=dossier] .uos-card-shell .uos-card-body{min-height:0}
.uos[data-layout=dossier] .uos-card strong,.uos-user-panel[data-layout=dossier] .uos-user-card h3{font-family:system-ui,sans-serif;font-size:18px}
.uos[data-layout=dossier] .uos-card-names,.uos-user-panel[data-layout=dossier] .uos-user-names{padding-top:12px;border-top:1px dashed var(--line)}
.uos-user-panel[data-layout=dossier] .uos-user-card{border-radius:4px;border-top:3px solid var(--accent)}
.uos-user-panel[data-layout=dossier] .uos-user-default-cover{height:72px;border-radius:2px}
.uos-user-panel[data-layout] .uos-user-card-body{min-width:0;overflow-wrap:anywhere}
.uos-user-panel[data-layout] .uos-user-card h3{padding-right:0}
.uos-layout-field{display:grid;gap:8px;color:var(--muted);font-size:12px}
.uos-layout-field select{width:100%;min-height:42px;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font:inherit}
.uos-cover-settings{margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:10px;color:var(--text)}
.uos-cover-settings summary{color:var(--accent);cursor:pointer;padding:4px 0}
.uos-cover-choices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:12px}
.uos-cover-choice{display:grid;gap:6px;align-content:center;min-height:44px;padding:7px;border:1px solid var(--line);border-radius:7px;background:var(--panel);color:var(--text);font-size:12px}
.uos-cover-choice[aria-pressed=true]{outline:2px solid var(--accent);outline-offset:1px}
.uos-cover-thumb{display:block;aspect-ratio:16/9;background-size:cover;background-position:center;border-radius:4px;background-color:var(--bg)}
.uos-cover-focus{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:14px 0}
.uos-cover-focus label{display:grid;gap:8px;color:var(--muted);font-size:12px}
.uos-cover-focus input{width:100%;min-width:0;min-height:30px;accent-color:var(--accent)}
.uos-cover-geometry{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin-top:14px}
.uos-cover-geometry input{width:100%;min-height:42px;padding:8px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font:inherit}
.uos-cover-geometry [hidden]{display:none}
.uos-layout-preview .uos-card-preview{max-width:none}
.uos-layout-preview[data-layout=gallery] .uos-cover{height:auto;aspect-ratio:16/9}
.uos-layout-preview[data-layout=catalog] .uos-card-preview{display:grid;grid-template-columns:30% minmax(0,1fr)}
.uos-layout-preview[data-layout=catalog] .uos-cover{height:auto;min-height:130px}
.uos-layout-preview[data-layout=dossier] .uos-card-preview{border-radius:4px;border-top:3px solid var(--accent)}
.uos-layout-preview[data-layout=dossier] .uos-cover{height:72px}
@media(max-width:480px){
 .uos[data-layout=gallery] .uos-grid,.uos[data-layout=dossier] .uos-grid,.uos-user-panel[data-layout=gallery] .uos-user-list,.uos-user-panel[data-layout=dossier] .uos-user-list{grid-template-columns:minmax(0,1fr)}
 .uos[data-layout=catalog] .uos-card-shell .uos-card{grid-template-columns:90px minmax(0,1fr)}
 .uos[data-layout=catalog] .uos-card-shell .uos-card-body{padding:12px}
 .uos[data-layout=catalog] .uos-card-shell .uos-cover{min-height:120px;padding:8px}
 .uos[data-layout=catalog] .uos-card-shell .uos-number{font-size:28px}
 .uos-user-panel[data-layout=catalog] .uos-user-card{grid-template-columns:80px minmax(0,1fr);gap:12px;padding:16px}
 .uos-user-panel[data-layout=catalog] .uos-user-default-cover{min-height:120px}
 .uos-cover-focus{grid-template-columns:minmax(0,1fr)}
}
.uos-poster-style-settings{margin:12px 0;padding:12px;border:1px solid var(--line);border-radius:10px;color:var(--text)}
.uos-poster-style-settings>summary{padding:4px 0;color:var(--accent);cursor:pointer}
.uos-poster-style-section{display:grid;gap:9px;margin-top:14px}
.uos-poster-style-heading{color:var(--text);font-size:12px}
.uos-poster-style-colors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:8px}
.uos-poster-color-field{display:grid;grid-template-columns:18px minmax(0,1fr) 42px;align-items:center;gap:8px;min-width:0;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--muted);font-size:12px}
.uos-poster-color-field input[type=checkbox]{width:16px;height:16px;margin:0;accent-color:var(--accent)}
.uos-poster-color-field input[type=color]{width:42px;height:36px;min-height:36px;padding:2px;border:1px solid var(--line);border-radius:7px;background:var(--panel)}
.uos-poster-color-field input[type=color]:disabled{opacity:.38}
.uos-poster-style-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:10px}
.uos-poster-range-field,.uos-poster-select-field{display:grid;gap:6px;min-width:0;color:var(--muted);font-size:12px}
.uos-poster-range-caption{color:var(--text);font-size:12px}
.uos-poster-range-field input[type=range]{width:100%;min-width:0;accent-color:var(--accent)}
.uos-poster-range-field output{color:var(--accent);font-size:11px;font-variant-numeric:tabular-nums}
.uos-poster-select-field select{width:100%;min-height:40px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font:inherit}
.uos-poster-style-reset{min-height:40px;margin-top:14px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--accent);font:inherit;cursor:pointer}
:is(.uos[data-layout] .uos-card-shell,.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster]{
  display:flex;flex-direction:column;align-items:stretch;gap:8px;position:relative;isolation:isolate;
  overflow:hidden;padding:46px 0 0;background:transparent!important;
}
.uos .uos-card-shell.uos-poster-shell{background:transparent;box-shadow:none}
.uos-user-panel[data-layout] .uos-user-card[data-cover-style=poster]{padding:54px 14px 14px}
[data-cover-style=poster] > :is(.uos-cover,.uos-user-default-cover){
  position:absolute;inset:0;width:100%;height:100%;min-height:0;margin:0;border:0;
  align-items:flex-start;border-radius:inherit;z-index:-2;
}
.uos-layout-preview [data-cover-style=poster] > .uos-cover,
.uos[data-layout] .uos-card-shell [data-cover-style=poster] > .uos-cover,
.uos-user-panel[data-layout] [data-cover-style=poster] > .uos-user-default-cover{height:100%;min-height:0;aspect-ratio:auto}
[data-cover-style=poster] > :is(.uos-card-body,.uos-user-card-body){
  display:flex;flex-direction:column;align-items:var(--uos-poster-align-items,flex-start);gap:8px;
  width:100%;box-sizing:border-box;min-width:0;min-height:0;margin-top:auto;border:0;
  padding:36px 16px 18px;

  text-align:var(--uos-poster-text-align,left);
}
.uos .uos-card-shell [data-cover-style=poster] > .uos-card-body{min-height:0}
[data-cover-style=poster] :is(.uos-label,.uos-card-body>strong,.uos-description,.uos-user-card-body>h3,.uos-user-description,.uos-user-label,.uos-name-chip,.uos-cast-label,.uos-opening-tags>span),
.uos-card-preview[data-cover-style=poster] .uos-card-names{
  max-width:100%;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:transparent;
  color:var(--uos-poster-meta-color,var(--muted,var(--text)));overflow-wrap:anywhere;
  font-family:var(--uos-poster-font-family,var(--finish-face));text-shadow:0 1px 10px #0007;
}
[data-cover-style=poster] :is(.uos-card-body>strong,.uos-user-card-body>h3){
  width:100%;color:var(--uos-poster-title-color,var(--text,#fff));
  font-size:var(--uos-poster-title-size,24px);font-weight:var(--uos-poster-title-weight,700);
  line-height:1.25;letter-spacing:var(--uos-poster-letter-spacing,0);text-align:var(--uos-poster-text-align,left);
}
[data-cover-style=poster] :is(.uos-description,.uos-user-description){
  width:100%;color:var(--uos-poster-body-color,color-mix(in srgb,var(--text,#fff) 86%,transparent));
  font-size:var(--uos-poster-body-size,13px);line-height:var(--uos-poster-line-height,1.65);
  text-align:var(--uos-poster-text-align,left);
}
[data-cover-style=poster] :is(.uos-label,.uos-user-label){
  width:auto;padding:3px 9px;border:1px solid color-mix(in srgb,var(--uos-poster-meta-color,var(--muted)) 45%,transparent);
  border-radius:999px;background:color-mix(in srgb,var(--uos-poster-meta-color,var(--muted)) 10%,transparent);
  color:var(--uos-poster-meta-color,var(--muted));font-size:var(--uos-poster-meta-size,11px);line-height:1.45;
}
[data-cover-style=poster] :is(.uos-opening-tags>span,.uos-name-chip){
  width:auto;padding:3px 9px;border:1px solid color-mix(in srgb,var(--uos-poster-accent-color,var(--accent)) 55%,transparent);
  border-radius:999px;background:color-mix(in srgb,var(--uos-poster-accent-color,var(--accent)) 12%,transparent);
  color:var(--uos-poster-accent-color,var(--accent));font-size:var(--uos-poster-meta-size,11px);line-height:1.45;
}
[data-cover-style=poster] .uos-cast-label{width:100%;font-size:var(--uos-poster-meta-size,11px);color:var(--uos-poster-meta-color,var(--muted,var(--text)))}
[data-cover-style=poster] :is(.uos-card-names,.uos-user-names,.uos-opening-tags){
  display:flex;flex-wrap:wrap;align-items:center;justify-content:var(--uos-poster-justify-content,flex-start);
  width:100%;gap:6px;margin:2px 0 0;padding:0;border:0;background:transparent;
  color:var(--uos-poster-meta-color,var(--muted,var(--text)));font-size:var(--uos-poster-meta-size,11px);
  text-align:var(--uos-poster-text-align,left);
}
[data-cover-style=poster] .uos-user-names{font-size:var(--uos-poster-meta-size,11px)}
.uos-user-panel[data-layout=catalog] [data-cover-style=poster]>.uos-user-select{grid-column:auto}

/* Keep the picture out of the reading area. Poster-specific author colors
   still win over these defaults. */
:is(.uos[data-layout] .uos-card-shell,.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster] > :is(.uos-card-body,.uos-user-card-body){
  border:0;box-shadow:none;padding:32px 16px 16px;
  background:linear-gradient(transparent,color-mix(in srgb,var(--uos-poster-overlay-color,var(--photo-base)) var(--uos-poster-overlay-opacity,90%),transparent) 28px,var(--uos-poster-overlay-color,var(--photo-base)));
}
:is(.uos[data-layout],.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster] :is(.uos-card-body strong,.uos-user-card-body h3){
  color:var(--uos-poster-title-color,#fffdf7);text-shadow:none;margin:0;min-height:0;
}
:is(.uos[data-layout],.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster] :is(.uos-description,.uos-user-description){
  color:var(--uos-poster-body-color,color-mix(in srgb,white 86%,var(--photo-base)));text-shadow:none;min-height:0;margin:0;
}
:is(.uos[data-layout],.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster] :is(.uos-label,.uos-user-label,.uos-card-names,.uos-user-names,.uos-cast-label){
  color:var(--uos-poster-meta-color,color-mix(in srgb,white 80%,var(--photo-base)));text-shadow:none;margin:0;
}
:is(.uos[data-layout],.uos-layout-preview,.uos-user-panel[data-layout]) [data-cover-style=poster] :is(.uos-opening-tags>span,.uos-name-chip){
  color:var(--uos-poster-accent-color,var(--photo-detail));background:#ffffff12;border-color:#ffffff12;text-shadow:none;padding:2px 8px;
}
.uos-phone-layout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:10px 0}
.uos-phone-layout button{
 display:grid;place-items:center;gap:8px;padding:12px 3px;min-width:0;background:var(--panel);
 color:var(--text);border-radius:12px;border:1px solid var(--line);font:600 13px/1.5 system-ui;
}
.uos-phone-layout button[aria-pressed=true]{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--panel))}
.uos-phone-layout button[aria-pressed=true] span:before{content:"✓ "}
.uos-phone-layout i{display:flex;gap:4px;width:74px;height:46px}
.uos-phone-layout b{flex:1;position:relative;border-radius:5px;background:radial-gradient(circle at 55% 30%,var(--photo-accent) 9%,transparent 24%),linear-gradient(color-mix(in srgb,var(--photo-base) 31%,var(--photo-accent)),var(--photo-base) 88%)}
.uos-phone-layout b:after{content:"";position:absolute;left:5px;bottom:9px;width:19px;height:2px;background:#fff3ef;box-shadow:0 4px #ffffff88}
.uos-phone-layout [data-phone=wide] b{background:radial-gradient(circle at 75% 36%,var(--photo-accent) 7%,transparent 22%),linear-gradient(90deg,var(--photo-base) 30%,color-mix(in srgb,var(--photo-base) 31%,var(--photo-accent)))}
@media(max-width:600px){
 .uos[data-layout][data-mobile-layout] .uos-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px;align-items:stretch}
 .uos[data-layout][data-mobile-layout=wide] .uos-grid{grid-template-columns:minmax(0,1fr)!important}
 .uos[data-layout] .uos-card-shell{
   position:relative;display:flex;flex-direction:column;border-radius:var(--finish-corner);box-shadow:none;min-width:0;overflow:hidden;
 }
 .uos[data-layout] .uos-card-shell .uos-card{
   position:relative;display:flex;flex-direction:column;flex:1 0 auto;gap:0;width:100%;height:auto;
   min-height:0!important;aspect-ratio:auto!important;padding:0;box-shadow:none;border-radius:0;
 }
 .uos[data-layout] .uos-card-shell .uos-card>.uos-cover{
   width:100%;height:clamp(96px,30vw,150px)!important;min-height:0;aspect-ratio:auto!important;
   padding:8px;align-items:flex-start;border:0;border-radius:0;
 }
 .uos[data-layout] .uos-card-shell .uos-card .uos-cover .uos-number{
   font:600 12px/1.3 var(--finish-face);padding:4px 7px;opacity:1;
 }
 .uos[data-layout] .uos-card-shell .uos-card>.uos-card-body{
   width:100%;display:flex;flex-direction:column;gap:5px;min-width:0;min-height:0;margin:0;
   padding:11px 10px;border:0;box-shadow:none;overflow-wrap:anywhere;
 }
 .uos[data-layout] .uos-card-shell .uos-card .uos-card-body>strong{
   font-size:var(--uos-poster-title-size,clamp(15px,4vw,18px));font-weight:var(--uos-poster-title-weight,700);
   line-height:1.35;margin:0;max-width:100%;-webkit-line-clamp:2;
 }
 .uos[data-layout] .uos-card-shell .uos-card .uos-description{
   font-size:var(--uos-poster-body-size,12px);line-height:var(--uos-poster-line-height,1.5);min-height:0;margin:0;max-width:100%;
 }
 .uos[data-layout] .uos-card-shell .uos-card :is(.uos-card-names,.uos-opening-tags){
   margin:2px 0 0;padding:0;border:0;gap:4px;max-width:100%;overflow-wrap:anywhere;
 }
 .uos[data-layout] .uos-card-shell .uos-cast-label,
 .uos[data-mobile-layout=two] .uos-card-shell .uos-card :is(.uos-card-names,.uos-opening-tags){display:none}
 .uos[data-layout] .uos-card-shell .uos-name-chip{max-width:100%;white-space:normal;overflow-wrap:anywhere;font-size:var(--uos-poster-meta-size,12px)}
 .uos[data-layout] .uos-card-shell .uos-card-actions{margin:0;padding:0 5px 6px;gap:4px}
 .uos[data-layout] .uos-card-shell .uos-card-actions .uos-card-preview-button{padding:5px 2px!important;justify-content:center;text-align:center;font-size:12px!important;letter-spacing:0}
 .uos[data-layout] .uos-card-shell .uos-card-actions :is(.uos-reading-icon,.uos-reading-arrow){display:none}
 .uos[data-layout] .uos-poster-shell .uos-card-actions :is(.uos-card-preview-button,.uos-opening-favorite){
   background:var(--field-bg)!important;color:var(--field-accent)!important;
   border:1px solid var(--field-line)!important;border-radius:min(12px,var(--finish-radius))!important;
 }
 .uos[data-layout] .uos-poster-shell .uos-card-actions .uos-opening-favorite[aria-pressed=true]{background:var(--field-accent)!important;color:var(--field-bg)!important}
 .uos[data-layout] .uos-card-shell.uos-poster-shell{background:var(--field-bg);border-color:var(--field-line)}
 .uos[data-layout] .uos-card-shell .uos-card[data-cover-style=poster]{
   --ink:var(--uos-poster-overlay-color,var(--photo-base));
   --fade:color-mix(in srgb,var(--ink) var(--uos-poster-overlay-opacity,82%),transparent);
   min-height:clamp(211px,63vw,330px)!important;justify-content:flex-end;isolation:isolate;
 }
 .uos[data-layout] .uos-card-shell .uos-card[data-cover-style=poster]>.uos-cover{height:100%!important;z-index:-1}
 .uos[data-layout] .uos-card-shell .uos-card[data-cover-style=poster]>.uos-card-body{
   margin-top:40px;padding:56px 10px 11px;background:linear-gradient(transparent,var(--fade) 55px,var(--ink));
 }
 .uos[data-mobile-layout=wide] .uos-card-shell .uos-card[data-cover-style=poster]{min-height:clamp(178px,51vw,248px)!important;justify-content:center}
 .uos[data-mobile-layout=wide] .uos-card-shell .uos-card[data-cover-style=poster]>.uos-cover{
   inset:0 0 0 auto;width:64%;overflow:visible;padding:0;
 }
 .uos[data-mobile-layout=wide] .uos-card-shell .uos-card[data-cover-style=poster] .uos-number{position:absolute;left:calc(-56.25% + 12px);top:10px}
 .uos[data-mobile-layout=wide] .uos-card-shell .uos-card[data-cover-style=poster]>.uos-card-body{
   flex:1;justify-content:center;margin:0;padding:42px 45% 18px 14px;
   background:linear-gradient(90deg,var(--ink) 36%,var(--fade) 47%,transparent 71%),linear-gradient(transparent 78%,var(--ink));
 }
 .uos[data-mobile-layout=wide] .uos-card-shell .uos-card .uos-card-body>strong{font-size:var(--uos-poster-title-size,18px)}
}
`;
