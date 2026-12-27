// The same controls are used in the isolated author frame and in the host's player dialog.
export const SETTINGS_CSS=`
.sw-work.sw-work{
 --sw-muted:color-mix(in srgb,var(--sw-ink) 74%,var(--sw-paper));
 --sw-line:color-mix(in srgb,var(--sw-ink) 15%,var(--sw-paper));
 --sw-soft:color-mix(in srgb,var(--sw-key) 6%,var(--sw-paper));
 --sw-tint:color-mix(in srgb,var(--sw-key) 12%,var(--sw-paper));
 --sw-pad:clamp(12px,4.3vw,24px);
 --bg:var(--sw-paper)!important;--panel:var(--sw-paper)!important;--surface:var(--sw-paper)!important;
 --accent:var(--sw-key)!important;--text:var(--sw-ink)!important;--muted:var(--sw-muted)!important;--line:var(--sw-line)!important;
 display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;
 color:var(--sw-ink);background:var(--sw-paper);padding:0!important;overflow:hidden!important;
 text-align:left;box-sizing:border-box;letter-spacing:normal;font:14px/1.55 system-ui,"Noto Sans SC",sans-serif;text-shadow:none
}
.sw-work *{box-sizing:border-box}
.sw-work [hidden],.sw-work>.uos-tabs,.sw-work>.uos-mascot-note,.sw-author [data-tab-panel=openings]>.uos-help{display:none!important}
.sw-work .sw-icon{
 display:inline-block;flex:none;width:20px;height:20px;vertical-align:middle;background-color:currentColor;
 -webkit-mask:var(--symbol) center / contain no-repeat;mask:var(--symbol) center / contain no-repeat
}
.sw-work.sw-work .sw-action,.sw-work.sw-work .sw-primary,.sw-work.sw-work .uos-save{
 display:flex;align-items:center;justify-content:center;gap:9px;min-height:44px;min-width:0;
 padding:7px 11px;border:1px solid transparent;border-radius:var(--sw-round);box-shadow:none;text-shadow:none;
 font:500 14px/1.45 system-ui,sans-serif;color:var(--sw-ink);background:transparent;letter-spacing:normal;cursor:pointer;margin:0;
}
.sw-work.sw-work button.sw-action:hover:not(:disabled){background-color:var(--sw-soft);transform:none}
.sw-work.sw-work :is(.sw-primary,.uos-save),.sw-work.sw-work button.sw-primary:hover:not(:disabled){
 color:var(--sw-paper)!important;background:var(--sw-key)!important;padding:9px 18px;box-shadow:none;position:static;font-weight:650
}
.sw-work :is(button,input,select,textarea,summary):focus-visible{outline:2px solid var(--sw-key);outline-offset:2px}
.sw-work.sw-work :is(.sw-head,.uos-sheet-head){
 grid-area:1/1/2/-1;display:flex;align-items:center;gap:0;min-width:0;position:relative;top:auto;
 padding:6px max(4px,calc(var(--sw-pad) - 9px)) 6px var(--sw-pad);margin:0;background:var(--sw-paper);border-bottom:1px solid var(--sw-line)
}
.sw-work.sw-work :is(.sw-head,.uos-sheet-head) :is(h2,h3){font:700 20px/1.3 system-ui,sans-serif!important;color:var(--sw-ink);margin:0;white-space:nowrap;text-align:left;letter-spacing:normal}
.sw-work .sw-head button.sw-back,.sw-work .uos-sheet-head button.sw-back{margin-left:-13px;padding:7px;width:44px}
.sw-work.sw-work :is([data-close],.sw-exit){border:none;background:transparent;color:var(--sw-ink);width:44px;height:44px;min-width:44px;margin:0;padding:0;display:grid;place-items:center}
.sw-work .sw-doc-title{margin:0 12px;padding-left:16px;border-left:1px solid var(--sw-line);min-width:0;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;color:var(--sw-muted)}
.sw-work .sw-nav,.sw-work .sw-main{
 grid-area:2/1;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;
 padding:16px var(--sw-pad) 20px;scroll-padding:15px;overflow-wrap:anywhere
}
.sw-work.sw-work .sw-title{font-size:22px;font-weight:700;color:var(--sw-ink);margin:0 0 18px}
.sw-work.sw-work .sw-caption{display:flex;align-items:center;gap:6px;margin:18px 0 9px;font:600 14px/1.5 system-ui;color:var(--sw-muted)}
.sw-work .sw-caption :is(small,span,button){margin-left:auto;font-size:13px;color:var(--sw-key)}
.sw-work.sw-work .sw-action.sw-link{color:var(--sw-key);padding:0 4px;font-size:13px}
.sw-work .sw-search{display:flex;align-items:center;background:var(--sw-soft);border:1px solid var(--sw-line);border-radius:var(--sw-round);padding-left:12px;color:var(--sw-muted);width:100%}
.sw-work.sw-work .sw-search input{border:none;background:none;box-shadow:none;font:14px system-ui;width:100%;min-width:0;height:44px;color:var(--sw-ink);padding:0 9px;margin:0}
.sw-work .sw-search input::placeholder{color:var(--sw-muted)}
.sw-work.sw-work .sw-banner,.sw-work .sw-theme-sample,.sw-work.sw-work .sw-theme{
 position:relative;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;gap:4px;
 padding:14px 46px 14px 17px;min-height:86px;width:100%;text-align:left;overflow:hidden;border:0;border-radius:var(--sw-round);
 background:linear-gradient(95deg,#0c202bef,#14273391 56%,#14233119),var(--sw-image) center/cover,var(--sw-key);
 color:white;text-shadow:0 1px 4px #0009
}
.sw-work.sw-work .sw-banner{margin-top:14px}
.sw-work .sw-banner .sw-icon,.sw-work .sw-theme .sw-icon{position:absolute;right:14px;top:calc(50% - 10px)}
.sw-work :is(.sw-theme-sample,.sw-banner) strong{max-width:100%;font:700 22px/1.5 var(--sw-face);color:white;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sw-work :is(.sw-theme-sample,.sw-banner) small{font:600 12px/1.4 system-ui;letter-spacing:1px;color:#ffe6cf}
.sw-work .sw-group{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sw-work .sw-group-1{grid-template-columns:1fr;gap:0}
.sw-work.sw-work button.sw-row{width:100%;justify-content:flex-start;text-align:left;gap:9px;padding:9px 3px;min-height:46px;font-size:15px;font-weight:550}
.sw-work .sw-group-1 button+button,.sw-work .sw-jumps button+button{border-top:1px solid var(--sw-line);border-radius:0}
.sw-work .sw-row .sw-icon:first-child{color:var(--sw-key)}
.sw-work .sw-row .sw-icon:last-child{width:15px;color:var(--sw-muted);margin-left:auto}
.sw-work .sw-row small,.sw-work .sw-result small{margin-left:auto;color:var(--sw-muted);font-size:13px}
.sw-work .sw-row small+.sw-icon{margin-left:0}
.sw-work .sw-group-0 button.sw-row,.sw-work .sw-group-2 button.sw-row{padding:8px 10px;font-size:14px}
.sw-work .sw-group-0 button.sw-row{background:var(--sw-soft)}
.sw-work .sw-group-2 button.sw-row{border-color:var(--sw-line)}
.sw-work .sw-segments{display:flex;align-items:stretch;min-width:0;background:var(--sw-soft);border:1px solid var(--sw-line);padding:3px;border-radius:var(--sw-round)}
.sw-work .sw-segments button.sw-action{flex:1;padding:4px 1px;min-height:42px;white-space:normal;border-radius:calc(var(--sw-round) - 3px);font-size:14px}
.sw-work .sw-segments button.sw-action[aria-pressed=true]{background:var(--sw-paper);color:var(--sw-key);font-weight:700;border:1px solid var(--sw-line);box-shadow:0 2px 3px #00000009}
.sw-work .sw-caption>.sw-action{margin-left:auto}
.sw-work .sw-nav[data-searching]>:not(.uos-settings-finder){display:none}
.sw-work.sw-work .sw-result{width:100%;flex-wrap:wrap;text-align:left;justify-content:start;gap:7px;border-color:var(--sw-line);padding:13px 10px;margin-top:10px}
.sw-work .sw-result .sw-icon{width:15px}
.sw-work .sw-dots{display:flex;align-items:center;width:100%;gap:5px;font-weight:400;font-size:12px}
.sw-work .sw-dots i{width:16px;height:16px;border:1px solid var(--sw-line);border-radius:50%}
.sw-work .sw-copy{display:grid;flex:1;min-width:0;text-align:left;gap:4px}
.sw-work .sw-copy>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px}
.sw-work .sw-copy small{font-size:13px;color:var(--sw-muted)}
.sw-work .sw-thumb{display:block;flex:none;width:52px;height:52px;background:var(--sw-soft) center/cover;border-radius:9px}
.sw-work .sw-pick[aria-pressed=true]{background:var(--sw-tint)}
.sw-work .sw-badge{color:var(--sw-key);white-space:nowrap}
.sw-work.sw-work .sw-pick{width:100%;min-height:70px;border-bottom:1px solid var(--sw-line);padding-inline:7px}
.sw-author .uos-settings-entries[data-picking=true]>.uos-settings-entry,.sw-author .uos-settings-entries[data-picking=true]>.uos-help{display:none}
.sw-author .uos-opening-picker{padding-bottom:0;border:0;align-items:center;background:var(--sw-soft);border-radius:12px;gap:1px;padding:3px}
.sw-author .uos-opening-picker button{background:transparent;border:0;color:var(--sw-ink);min-width:0}
.sw-author .uos-opening-picker button:disabled{opacity:.35}
.sw-author .uos-opening-picker .sw-pop{justify-content:start;padding:0 8px!important}
.sw-author .sw-pop b{background:var(--sw-ink);color:var(--sw-paper);border-radius:6px;padding:2px 7px;font-size:13px}
.sw-author .sw-pop span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sw-author .sw-pop i{margin-left:auto}
.sw-author .sw-editor{display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:12px;min-width:0}
.sw-author .sw-card-side,.sw-author .sw-mini{position:sticky;top:0;background:var(--sw-paper);z-index:3;min-width:0;padding-bottom:8px}
.sw-author .sw-card-side .uos-preview-dock{position:relative;top:auto;margin:0;background:var(--sw-soft);box-shadow:none;border-radius:12px}
.sw-author .sw-card-side .sw-link,.sw-author .sw-card-side .sw-caption{display:none}
.sw-author .sw-card-side .uos-card-preview{width:min(100%,320px);max-width:100%}
.sw-author .sw-card-form,.sw-author .sw-basic{min-width:0}
.sw-author .sw-card-form>.sw-entry-tabs{border:0;background:none;border-bottom:1px solid var(--sw-line);border-radius:0;padding:0;margin-bottom:14px}
.sw-author .sw-card-form .sw-entry-tabs button[aria-pressed=true]{box-shadow:none;border:0;border-bottom:3px solid var(--sw-key);border-radius:0}
.sw-author .sw-card-form>:is(.uos-entry-tags,.uos-poster-style-settings,.uos-cover-settings),.sw-author [data-design-group=colors]{border:0;background:transparent;padding:0}
.sw-author .sw-card-form>details>summary,.sw-author [data-design-group=colors]>summary{display:none}
.sw-author .sw-mini .sw-caption{margin:0}
.sw-author .sw-mini .uos-palette-sample{border-left-width:1px;gap:4px;overflow:hidden;margin:0;padding:0 14px 12px;border-radius:var(--sw-round)}
.sw-author .sw-mini .uos-palette-sample>*{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
.sw-author .sw-mini .sw-mini-art{height:clamp(42px,11vh,96px);margin:0 -14px 6px;background:var(--sw-soft) center 35%/cover}
.sw-author .sw-mini .uos-palette-sample strong{color:var(--sample-text);font-size:18px}
.sw-author .sw-mini .sw-cast{color:var(--sample-accent);font-weight:600}
.sw-author .uos-settings-savebar{
 grid-area:3/1/4/-1;position:static;margin:0;background:var(--sw-paper);display:flex;align-items:center;
 flex-wrap:wrap;gap:6px;padding:10px var(--sw-pad);border-top:1px solid var(--sw-line)
}
.sw-author .uos-settings-savebar .uos-save{width:auto;margin-left:auto}
.sw-author .uos-settings-savebar .sw-preview-button{border-color:var(--sw-line);margin-left:auto}
.sw-author .sw-state{font-size:13px;color:var(--sw-muted)}
.sw-author .sw-state[data-dirty=true]:before{content:"";display:inline-block;background:var(--sw-key);width:7px;height:7px;border-radius:50%;margin-right:6px}
.sw-author .uos-settings-savebar [data-save-state]:not(:empty){flex-basis:100%;margin:0;max-height:11vh;overflow:auto;font-size:12px}
.sw-author .sw-main .uos-openings-settings>.uos-settings-group{margin:0}
.sw-author .sw-main .uos-entry-info{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
.sw-author .sw-main .uos-field :is(input,select,textarea),.sw-player.sw-player :is(input:not([type=checkbox]),textarea,select){
 width:100%;min-width:0;border:1px solid var(--sw-line);min-height:44px;line-height:1.5;background:var(--sw-paper);color:var(--sw-ink);
 padding:9px 12px;font-size:15px;border-radius:var(--sw-round);margin:4px 0;box-shadow:none
}
.sw-author .sw-main .uos-field textarea{min-height:92px}
.sw-author .sw-main .uos-field{min-width:0;color:var(--sw-muted)}
.sw-author .sw-main .uos-source{margin-top:14px}
.sw-author .sw-main .uos-settings-entries:has(.sw-editor)>p.uos-help{display:none}
.sw-author .sw-main .uos-settings-entries>h3,.sw-author .sw-main .uos-openings-settings>.uos-settings-group>h3{font-size:15px;margin:0}
.sw-author[data-route=edit] .sw-main>.sw-title,.sw-author[data-route=people] .sw-main>.sw-title{display:none}

dialog.uos-user-overlay:has(.sw-player:not([hidden])){width:min(1060px,calc(100vw - 18px));max-width:calc(100vw - 18px);max-height:calc(100dvh - 18px)}
.uos-user-panel:has(>.sw-player:not([hidden])){height:min(820px,calc(100dvh - 22px));max-height:none;padding:0;border:0;overflow:hidden}
.uos-user-panel:has(>.sw-player:not([hidden]))>:not(.sw-player),.uos-user-panel:has(>.sw-player:not([hidden])):before,.uos-user-panel:has(>.sw-player:not([hidden])):after{display:none!important}
.uos-user-panel .sw-player.sw-work{height:100%;width:100%;flex:1;min-height:0;border-radius:16px;margin:0;color-scheme:inherit}
.uos-user-panel .sw-player[hidden]{display:none!important}
.sw-work.sw-player .sw-head button.sw-back{margin:0 0 0 -12px!important}
.sw-player .sw-main{position:relative}
.sw-player .sw-home .sw-banner{margin-top:0}
.sw-player .sw-home>.sw-caption,.sw-player .sw-jumps>.sw-caption{font-weight:700;font-size:17px;color:var(--sw-ink);margin:12px 0 6px}
.sw-player .sw-home>.sw-caption small{margin-left:auto;font-weight:400}
.sw-player .sw-appearance .sw-caption{margin-top:12px}
.sw-player .sw-theme-sample{min-height:150px}
.sw-player .sw-theme-sample strong{font-size:26px}
.sw-player .sw-themes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.sw-player.sw-work button.sw-theme{padding:10px 12px;justify-content:end;min-height:90px;aspect-ratio:1.75;font-size:14px;font-weight:650;background:linear-gradient(transparent 15%,#10242dd9),var(--sw-image) center/cover,var(--sw-key)}
.sw-player .sw-theme[aria-pressed=true]{outline:2px solid var(--sw-key);outline-offset:2px}
.sw-player .sw-theme .sw-icon{top:10px;right:10px;color:white;filter:drop-shadow(0 0 2px black)}
.sw-player .sw-theme[aria-pressed=false] i{display:none}
.sw-player .sw-switches .uos-user-brand-visibility,.sw-player .uos-blind-preference{border:0;background:none;padding:0;gap:0;margin:6px 0 0}
.sw-player .sw-main :is(.uos-user-brand-option,.uos-blind-toggle){
 display:flex;align-items:center;justify-content:space-between;flex-direction:row-reverse;
 color:var(--sw-ink);font:500 15px/1.45 system-ui;cursor:pointer;background:none;min-height:50px;
 border:0;border-bottom:1px solid var(--sw-line);border-radius:0;padding:6px 0;gap:12px;margin:0
}
.sw-player .sw-main :is(.uos-user-brand-option,.uos-blind-toggle) input{
 appearance:none;-webkit-appearance:none;box-sizing:border-box;cursor:pointer;flex:none;margin:0;padding:0;
 width:44px;height:26px;border:0;box-shadow:none;border-radius:18px;background:var(--sw-line)
}
.sw-player .sw-main :is(.uos-user-brand-option,.uos-blind-toggle) input:checked{background:var(--sw-key)}
.sw-player .sw-main input[type=checkbox]:not(.uos-user-update-auto input)::before{display:none}
.sw-player .sw-main :is(.uos-user-brand-option,.uos-blind-toggle) input::after{
 content:'';display:block;margin:3px;width:20px;height:20px;border-radius:50%;background:var(--sw-paper);box-shadow:0 1px 3px #0003;transform:none
}
.sw-player .sw-main :is(.uos-user-brand-option,.uos-blind-toggle) input:checked::after{transform:translateX(18px)}
.sw-player .uos-user-brand-visibility-title,.sw-player .uos-user-brand-visibility>small,.sw-player .sw-home .uos-blind-toggle-hint{display:none}
.sw-player .sw-jumps{margin-top:14px}
.sw-player .sw-jumps .sw-row{min-height:50px}
.sw-player .sw-main .uos-user-label-settings{
 border:1px solid var(--sw-line);max-height:none;overflow:visible;min-height:0;background:var(--sw-paper);
 box-shadow:none;padding:8px 12px;margin:12px 0;color:var(--sw-ink)
}
.sw-player .sw-edits>summary{display:none}
.sw-player .sw-main .sw-edits.uos-user-label-settings{border:0;margin:0;padding:0}
.sw-player .sw-edit-box label{display:block;margin:0 0 8px;line-height:44px;font:500 14px/44px system-ui;color:var(--sw-ink)}
.sw-player .sw-edit-box label span{font:inherit;line-height:44px}
.sw-player .sw-edit-box .sw-link{float:right;min-height:44px}
.sw-player .sw-edit-box .sw-link .sw-icon{width:16px}
.sw-player .sw-main .sw-edit-box input{display:block;line-height:1.5}
.sw-player .sw-edit-box .sw-chips{display:flex;flex-wrap:wrap;gap:6px}
.sw-player.sw-work .sw-chips .sw-chip{background:var(--sw-tint);min-height:36px;color:var(--sw-key);padding:6px 9px;flex-direction:row-reverse}
.sw-player .sw-chip .sw-icon{width:15px}
.sw-player .sw-entry-edit,.sw-player .sw-rules{max-width:660px;margin:0 auto}
.sw-player .sw-list-sample,.sw-player .sw-note{display:flex;align-items:center;gap:12px;border-radius:var(--sw-round);padding:13px;background:var(--sw-soft);color:var(--sw-ink)}
.sw-player .sw-list-sample .sw-thumb{width:72px;height:74px}
.sw-player .sw-list-sample strong{font:700 18px/1.35 var(--sw-face)}
.sw-player .sw-note{background:var(--sw-tint);color:var(--sw-key)}
.sw-player .sw-local-bar{position:sticky;bottom:-20px;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:18px;z-index:2;padding:12px 0;border-top:1px solid var(--sw-line);background:var(--sw-paper)}
.sw-player .sw-main .sw-local-bar button{min-height:44px;flex:none}
.sw-player .sw-author-actions summary{cursor:pointer;color:var(--sw-muted);min-height:44px;padding:11px 0}
.sw-player .sw-author-actions[open]{background:var(--sw-soft);padding:8px;border-radius:10px}
.sw-player .sw-author-actions[open]+button{display:none}
.sw-player .sw-feedback:not(:empty){grid-area:3/1/4/-1;padding:9px 16px;font-size:13px;max-height:15vh;overflow:auto;border-top:1px solid var(--sw-line);background:var(--sw-tint)}
@media(max-width:879px){
 .sw-author:not([data-route=home])>.sw-nav,.sw-author[data-route=home]>.sw-main,
 .sw-author .sw-preview-button,.sw-author[data-route=home] .sw-back,.sw-work .sw-doc-title,
 .sw-player>.sw-nav,.sw-work .sw-main>.sw-title{display:none!important}
 .sw-author .uos-sheet-head:has(.sw-back) h2{font-size:18px!important}
 .sw-work .sw-main :is(select,input:not([type=checkbox]):not([type=color]),textarea){font-size:16px}
 .sw-work .sw-main .sw-entry-tabs{position:relative}
}
@media(min-width:880px){
 .sw-work.sw-work{grid-template-columns:224px minmax(0,1fr)}
 .sw-work.sw-work>.sw-nav{grid-area:2/1/4/2;border-right:1px solid var(--sw-line);padding:14px 15px}
 .sw-work.sw-work>.sw-main{grid-area:2/2;padding:22px 26px}
 .sw-work.sw-work>.sw-main .sw-local-bar{bottom:-22px}
 .sw-author .uos-sheet-head .sw-back,.sw-author .sw-nav .sw-banner,.sw-work .sw-nav .sw-row .sw-icon:last-child{display:none!important}
 .sw-work .sw-nav .sw-group{display:block}
 .sw-work .sw-nav button.sw-row{min-height:44px;border:0;padding:7px 10px;font-size:14px;background:none;border-radius:var(--sw-round)}
 .sw-work .sw-nav button.sw-row[aria-pressed=true]{background:var(--sw-tint);color:var(--sw-key);font-weight:700;box-shadow:inset 3px 0 var(--sw-key)}
 .sw-work .sw-nav .sw-caption{font-size:13px;margin:15px 8px 6px}
 .sw-work .sw-nav .sw-result{font-size:13px}
 .sw-work .sw-nav .sw-group button.sw-row{border:0;background:none}
 .sw-work .sw-nav .sw-group button.sw-row[aria-pressed=true]{background:var(--sw-tint)}
 .sw-work .sw-nav .sw-result .sw-icon{display:none}
 .sw-work .sw-nav .sw-search input{font-size:13px}
 .sw-work .sw-nav .sw-search input::placeholder{color:var(--sw-muted)}
 .sw-author .uos-settings-savebar,.sw-player .sw-feedback:not(:empty){grid-area:3/2}
 .sw-author .uos-settings-savebar .uos-save{margin-left:5px}
 .sw-author .sw-main .uos-settings-entries>h3{font-size:21px}
 .sw-author .sw-main .uos-entry-info{grid-template-columns:1.6fr 1fr}
 .sw-author .uos-entry-info>.uos-field:nth-child(n+3){grid-column:1/-1}
 .sw-player .sw-themes{grid-template-columns:repeat(4,minmax(0,1fr))}
 .sw-player .sw-theme-sample{min-height:182px}
 .sw-player .sw-layout .sw-segments{gap:12px;background:transparent;border:0;padding:0}
 .sw-player .sw-layout button.sw-action{min-height:106px;flex-direction:column;border:1px solid var(--sw-line);border-radius:var(--sw-round)}
 .sw-player .sw-layout button.sw-action[aria-pressed=true]{background:var(--sw-tint);border-color:var(--sw-key)}
 .sw-player .sw-layout button:before{content:"";width:80px;height:38px;opacity:.8;background:repeating-linear-gradient(90deg,currentColor 0 37px,transparent 37px 43px) 0 0/100% 67% no-repeat,repeating-linear-gradient(90deg,currentColor 0 28px,transparent 28px 43px) 0 100%/100% 3px no-repeat}
 .sw-player .sw-layout button[data-value=gallery]:before{background:repeating-linear-gradient(90deg,currentColor 0 24px,transparent 24px 28px)}
 .sw-player .sw-layout button[data-value=catalog]:before{background:repeating-linear-gradient(180deg,currentColor 0 9px,transparent 9px 14px)}
 .sw-player .sw-layout button[data-value=dossier]:before{background:linear-gradient(currentColor,currentColor) 0 0/32% 100% no-repeat,repeating-linear-gradient(180deg,currentColor 0 4px,transparent 4px 12px) right top/60% 100% no-repeat}
}
@media(min-width:980px){
 .sw-author .sw-editor{grid-template-columns:minmax(0,1fr) minmax(270px,40%);gap:24px}
 .sw-author .sw-card-side{grid-area:1/2;padding:14px;background:var(--sw-soft);border-radius:var(--sw-round)}
 .sw-author .sw-card-side .sw-caption,.sw-author .sw-card-side .sw-link{display:flex;margin:0 0 8px}
 .sw-author .sw-card-side .sw-link{margin:12px 0 0}
 .sw-author .sw-card-form{grid-area:1/1}
 .sw-author .sw-main .uos-opening-picker{width:57%}
 .sw-author [data-design-group=colors][open]{display:flow-root}
 .sw-author .sw-mini{float:right;width:38%;margin-left:4%;padding:12px;background:var(--sw-soft);border-radius:12px}
 .sw-author .sw-main [data-design-group=colors]>:not(.sw-mini):not(summary){width:58%}
}
@media(max-width:380px){
 .sw-work .sw-group button.sw-row{padding:6px;font-size:13px;gap:6px}
 .sw-work .sw-group-0 .sw-icon:last-child,.sw-work .sw-group-2 .sw-icon:last-child,.sw-player .sw-jumps small{display:none}
 .sw-work .sw-segments button.sw-action{font-size:12px}
 .sw-author .uos-settings-savebar .uos-save{padding-inline:9px}
 .sw-work .sw-pick .sw-thumb{width:38px;height:40px}
}
@media(max-height:525px){
 .sw-work .sw-card-side,.sw-work .sw-mini,.sw-work .uos-preview-dock{position:relative}
 .sw-work .sw-local-bar{position:static}
}
`;
