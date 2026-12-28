import {installPlayerDesk} from './player-desk.js';
import {SETTINGS_CSS} from './settings-styles.js';
import {normalizeMap,mapEntry} from './story-map.js';
import {mountDesign} from './card-design.js';
import {createModuleHelp} from './module-help.js';
import {savePlayerCardSettings} from './player-card-settings.js';
import {createPlayerOverrideStore} from './player-override-store.js';
import {openingStamp} from './opening-generation.js';
import {createLatestRequest} from './latest-request.js';
import {readPeopleRoster,applyPeopleRoster,filterRosterNames} from './opening-people.js';
import {createOpeningPeopleEditor} from './opening-people-editor.js';
import {createOpeningBlindBox,openingBlindBoxButton,updateBlindBoxButton,openingBlindRangeButton,openingBlindBoxToggle,setBlindBoxTheme} from './opening-blind-box.js';
import {createOpeningFavorites} from './opening-favorites.js';
import {createOpeningFavoritesUI} from './opening-favorites-ui.js';
import {createPlayerPanelSession} from './player-panel-session.js';
import {createPlayerButtonDrag} from './player-button-drag.js';
import {BRAND_CSS,createMascotNote,bindBrandImages} from './brand-mark.js';
import {applyBrandVisibility} from './brand-visibility.js';
import {createPlayerSettingsLayout} from './player-settings-layout.js';
import {createPlayerBrandVisibilityPreference} from './player-brand-visibility.js';
import {createPlayerTriggerStylePreference} from './player-trigger-style.js';
import {unsavedPlayerGroups,createPlayerDraftGuard,showPlayerUnsavedPrompt} from './player-draft-guard.js';
export {unsavedPlayerGroups} from './player-draft-guard.js';
import {AUTHOR_CSS} from '../generated/author-css.js';
import {coverIcon} from './author-cover.js';
import {createPlayerCover,playerCard} from './player-page.js';
import {RUNTIME_VERSION} from './version.js';
import {THEME_BACKGROUND_IMAGES,createThemeBackgroundController} from './theme-backgrounds.js';
import {THEMES} from './themes.js';
import {clean,excludedTags,narrativeStart,greetingTitle,personAliases,detectGreetingPeople,greetingNames,detectGreetingCollection,isLegacyGeneratedEntry} from './greeting-analysis.js';
export {clean,excludedTags,narrativeStart,greetingTitle,personAliases,detectGreetingPeople,greetingNames,detectGreetingCollection,isLegacyGeneratedEntry} from './greeting-analysis.js';
import {defaultCoverStyles} from './default-covers.js';
import {OPENING_LAYOUTS,openingLayout} from './opening-presentation.js';
import {createOpeningPreview} from './opening-preview.js';
import {openingMetadata,matchesOpening} from './opening-categories.js';
import {createOpeningCategoryFilters,createOpeningGroupRenderer} from './opening-category-ui.js';
import {bindUpdateControl} from './update-control.js';
import {createWorldbookPeopleReader,renderWorldbookPeopleList,formatWorldbookPeopleStatus} from './worldbook-people.js';
import {createOpeningGenerator} from './opening-generator.js';
import {createWorldbookPresetManager} from './worldbook-presets.js';
/* Optional global Tavern Helper script for ordinary multi-greeting cards. */
const KEY='universal_opening_selector';
const WATERMARK='唯一来源Discord:♡Aliceneko♡/红豆粉丨本插件完全免费';
const VERSION=RUNTIME_VERSION;
// Use the same compiled selector rules inside the player dialog only. Native
// nesting keeps the author document's resets off the surrounding Tavern page.
const PAGE_CSS=':where(dialog.uos-user-overlay){'+AUTHOR_CSS+'}';
const CSS=`
.uos-user-trigger{display:flex;align-items:center;gap:8px;width:156px;max-width:calc(100% - 24px);min-height:54px;box-sizing:border-box;margin:10px 12px;padding:5px 9px 5px 5px;border:1px solid #b99669;border-radius:13px;background:#17242d;color:#f3e9d7;font:13px/1.3 system-ui,sans-serif;text-align:left;cursor:pointer;box-shadow:0 4px 14px #0004;overflow:hidden}
.uos-user-trigger .uos-brand-avatar{width:42px;height:42px;border-radius:9px;background-color:#ffffff12;flex:none}
.uos-user-trigger-copy{display:grid;gap:2px;flex:1;min-width:0}
.uos-user-trigger-title{font-size:12px;font-weight:700;line-height:1.35;white-space:nowrap}
.uos-user-trigger-count{font-size:10px;line-height:1.3;letter-spacing:.08em;opacity:.76;font-variant-numeric:tabular-nums;white-space:nowrap}
.uos-user-trigger-arrow{flex:none;font-size:18px;line-height:1;opacity:.68}
.uos-user-trigger[data-style=simple]{width:max-content;min-height:38px;gap:7px;padding:7px 13px;border-radius:999px}
.uos-user-trigger[data-style=simple] .uos-brand-avatar,.uos-user-trigger[data-style=simple] .uos-user-trigger-arrow{display:none}
.uos-user-trigger[data-style=simple] .uos-user-trigger-copy{display:flex;align-items:center;gap:7px;flex:0 1 auto}
.uos-user-trigger[data-style=simple] .uos-user-trigger-title{font-size:12px}
.uos-user-trigger[data-style=simple] .uos-user-trigger-count{font-size:11px;letter-spacing:0}
.uos-user-trigger[data-floating=true]{position:fixed!important;z-index:2147483645;right:auto!important;bottom:auto!important;margin:0!important;transform:none!important;transition:none!important;touch-action:none;user-select:none}

.uos-user-trigger[data-theme=neon]{background:#211839;border-color:#d279ef;color:#fff0fa;box-shadow:0 0 18px #b044c288}
.uos-user-trigger[data-theme=paper]{background:#f8eedb;border-color:#a3493b;color:#522d28}
.uos-user-trigger[data-theme=noir]{background:#1b1c1e;border-color:#e1dfda;color:#f7f5ef}
.uos-user-trigger[data-theme=meadow]{background:#1d392f;border-color:#bec889;color:#f3f1d9}
.uos-user-trigger[data-theme=deepsea]{background:#0d3444;border-color:#81d5d7;color:#e5ffff}
.uos-user-trigger[data-theme=amber]{background:#362218;border-color:#e7b870;color:#fff0d1}
.uos-user-trigger[data-theme=theatre]{background:#302034;border-color:#dfb47e;color:#fff0e7}
.uos-user-trigger[data-theme=lasttrain]{background:#202a33;border-color:#d9a86e;color:#f6e9d6}
.uos-user-trigger[data-theme=aurora]{background:#10283a;border-color:#8fe0d3;color:#e9f8ff}
.uos-user-trigger[data-theme=glasshouse]{background:#203429;border-color:#d6b88a;color:#f1f4e9}
.uos-user-trigger[data-theme=ancient]{background:#302329;border-color:#dbb77c;color:#f5ead5}
.uos-user-trigger[data-theme=japan]{background:#272139;border-color:#d8b783;color:#f4edf0;box-shadow:0 4px 14px #100d1c88}
.uos-user-trigger[data-theme=starmap]{background:#123048;border-color:#9bdbe9;color:#e5f5f9}
.uos-user-trigger[data-theme=rose]{background:#503743;border-color:#f2c5b5;color:#fff0e7}
.uos-user-trigger[data-theme=wasteland]{background:#292c2d;border-color:#f3a969;color:#f5ece2}
.uos-user-trigger[data-theme=school]{background:#eef4fb;border-color:#86afd0;color:#32659b;box-shadow:0 4px 14px #5881a822}
.uos-user-trigger:focus-visible,.uos-user-panel button:focus-visible{outline:2px solid #efc58b;outline-offset:2px}


dialog.uos-user-overlay{
 position:fixed;inset:0;z-index:2147483646;box-sizing:border-box;width:min(1060px,calc(100vw - 24px));
 max-width:calc(100vw - 16px);max-height:calc(100dvh - 20px);margin:auto;padding:0;border:0;
 border-radius:18px;background:transparent;color:inherit;overflow:hidden;box-shadow:0 20px 60px #0008
}
dialog.uos-user-overlay::backdrop{background:#0b101957}
@media(min-width:800px){dialog.uos-user-overlay:has(.uos-user-panel[data-display-mode=map]){width:min(940px,calc(100vw - 28px))}}

dialog.uos-user-overlay .uos-user-panel{
 box-sizing:border-box;min-height:0;width:100%;max-height:calc(100dvh - 20px);overflow-y:auto;
 overscroll-behavior:contain;scrollbar-width:thin;color:var(--text);text-align:left;
 font-size:15px;line-height:1.5;--uos-theme-bg-active:var(--uos-user-background)
}
.uos-user-panel [hidden]{display:none!important}
.uos-user-panel .uos-user-background{background-size:cover}
.uos-user-panel .uos-cover-bar{padding-right:calc(clamp(12px,4vw,44px) + 50px)}
.uos-user-panel .uos-actions{flex:none}
.uos-user-panel .uos-actions :is(button,label,summary){margin:0;box-shadow:none;text-shadow:none}
.uos-user-panel .uos-actions svg,.uos-user-close svg{width:20px;height:20px;flex:none}
.uos-user-panel .uos-player-theme{display:grid;place-items:center;position:relative;width:clamp(36px,9.5vw,44px);height:44px}
.uos-player-theme select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.uos-player-theme:focus-within{outline:2px solid white;border-radius:50%}
.uos-player-layout{display:grid;gap:5px;padding:10px 6px 0;font:13px/1.4 system-ui;color:white}
.uos-player-layout select{margin:0;width:100%;min-height:40px;border:1px solid var(--line);border-radius:9px;padding:5px}
.uos-player-layout select,.uos-player-theme select{font:16px system-ui}
.uos-user-panel.uos>.uos-user-rail{position:sticky;top:0;height:0;z-index:8;overflow:visible}
.uos-user-rail .uos-user-close{
 position:absolute;right:calc(clamp(12px,4vw,44px) - var(--page-inset));top:clamp(14px,4vw,30px);
 display:grid;place-items:center;width:44px;height:44px;padding:0;margin:0;color:white;
 background:color-mix(in srgb,var(--photo-base) 88%,transparent);border-radius:50%;border:1px solid #fff7;
 box-shadow:0 3px 10px #0002;cursor:pointer
}
.uos-user-panel .uos-card-shell[data-current=true]{border-color:var(--accent)}
.uos-user-panel .uos-card[aria-current=true]{opacity:1;cursor:default;filter:none}
.uos-user-panel .uos-current-caption{font:600 11px/1.2 system-ui;letter-spacing:0;margin-left:5px}
.uos-user-panel .uos-card-details.uos-user-card-actions{margin:0}
.uos-user-panel .uos-user-status{color:var(--accent);overflow-wrap:anywhere;font-size:14px}
.uos-user-panel>.uos-user-status:not(:empty){position:sticky;bottom:8px;z-index:4;padding:10px 14px;border-radius:12px;background:var(--panel);box-shadow:0 4px 16px #0003}
.uos-user-panel>.uos-user-status:empty{display:none}
.uos-user-panel .uos-user-watermark{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:11px;margin:22px 0 0;padding:15px 0 0;border-top:1px solid var(--line);color:var(--muted)}
.uos-user-panel .uos-user-version{white-space:nowrap}
@media(max-width:600px){
 dialog.uos-user-overlay{width:calc(100vw - 12px);max-width:calc(100vw - 12px);border-radius:14px}
 .uos-user-panel .uos-cover-bar{padding:12px 60px 0 12px;gap:6px;flex-wrap:wrap}
 .uos-user-panel .uos-cover-id{flex:1 1 88px}
 .uos-user-rail .uos-user-close{top:12px;right:calc(10px - var(--page-inset))}
 .uos-user-panel .uos-player-theme,.uos-user-panel.uos .uos-actions>:is(button,.uos-motion-slot),.uos-user-panel.uos .uos-actions :is(.uos-motion-toggle,summary){width:35px}
 .uos-user-panel .uos-masthead .uos-actions{max-width:100%}
 .uos-user-panel :is(input,select){font-size:16px}
}
.uos-user-update{border:1px solid var(--line);border-radius:8px;padding:8px 12px;background:var(--surface);color:var(--accent);font:inherit;white-space:nowrap;cursor:pointer}
.uos-user-update-settings .uos-user-update-auto{display:flex;grid-template-columns:none;align-items:center;gap:9px;margin:10px 0;color:var(--text);font-size:12px}.uos-user-update-settings .uos-user-update-auto input{flex:none;width:17px;height:17px;margin:0;padding:0;accent-color:var(--accent)}.uos-user-update-settings .uos-user-status{margin:4px 0 10px}.uos-update-star{margin-left:2px;color:var(--accent);font:700 8px/1 system-ui,sans-serif;vertical-align:super}
.uos-user-label-settings{flex:none;min-height:48px;max-height:min(35dvh,240px);overflow:auto;margin-bottom:12px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}.uos-user-label-settings summary{color:var(--accent);cursor:pointer}.uos-user-label-settings label{display:grid;gap:5px;margin:10px 0;color:var(--muted);font-size:12px}.uos-user-label-settings input{box-sizing:border-box;width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--text);font:14px/1.4 system-ui,sans-serif}.uos-user-label-settings button{padding:7px 12px;border:1px solid var(--line);border-radius:8px;background:var(--accent);color:var(--bg);font-weight:700}
.uos-user-label-settings textarea{box-sizing:border-box;width:100%;min-height:70px;padding:8px 10px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--text);font:14px/1.4 system-ui,sans-serif;resize:vertical}.uos-worldbook-people{max-height:240px;overflow:auto;padding-left:22px;overflow-wrap:anywhere;font-size:13px}.uos-worldbook-people li{margin:10px 0}.uos-worldbook-people p{margin:4px 0;color:var(--muted);font-size:12px;line-height:1.5}.uos-user-candidates{font-size:12px;color:var(--muted)}
/* These selects live in the Tavern document and must override host control themes. */
.uos-user-panel select,.uos-user-panel select option{background:var(--surface)!important;color:var(--text)!important;color-scheme:dark!important}
.uos-user-panel:is([data-theme=paper],[data-theme=school]) select,.uos-user-panel:is([data-theme=paper],[data-theme=school]) select option{color-scheme:light!important}

.uos-user-panel[data-theme=ancient] select,.uos-user-panel[data-theme=ancient] select option{color-scheme:light!important}
`;
const PLAYER_BRAND_SETTINGS_CSS=`
.uos-user-brand-visibility{display:grid;gap:8px;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.uos-user-brand-visibility-title{color:var(--text);font-size:13px;font-weight:600}
.uos-user-brand-option{display:flex;align-items:flex-start;gap:9px;color:var(--text);font-size:12px;line-height:1.55}
.uos-user-brand-option input{width:17px;height:17px;margin:1px 0 0;accent-color:var(--accent);flex:none}
.uos-user-brand-visibility small{color:var(--muted);font-size:11px;line-height:1.6}
`;

export async function switchOpeningWithPreset(preset,presetManager,changeOpening){
  let transaction=null;
  try{
    if(preset)transaction=await presetManager.apply(preset);
    await changeOpening();
    return true;
  }catch(error){
    let rollbackMessage='';
    if(transaction)try{await transaction.rollback()}catch(rollbackError){rollbackMessage=`；世界书状态恢复失败：${rollbackError?.message||rollbackError}`}
    throw Error(`${error?.message||error}${rollbackMessage}`);
  }
}
function labelKey(snapshot){
  const identity=`${snapshot.avatar}\u0000${snapshot.entries.map(entry=>entry.body).join('\u0000')}`;
  let hash=2166136261;for(let i=0;i<identity.length;i++)hash=Math.imul(hash^identity.charCodeAt(i),16777619);
  return `uos_player_labels_${(hash>>>0).toString(16)}`;
}
function parseNames(value){return [...new Set(String(value||'').split(/[,，、/\n]+/).map(x=>x.trim()).filter(Boolean))].slice(0,8)}
export function resolveDisplayEntry(entry,author={},local={},excluded=[],peopleRoster=null){
  const title=typeof local.title==='string'&&local.title.trim()?local.title.trim():typeof author.title==='string'&&author.title.trim()?author.title.trim():greetingTitle(entry.body,entry.index,excluded);
  const nameValue=typeof local.names==='string'?local.names:typeof author.names==='string'?author.names:null;
  const names=filterRosterNames(nameValue===null?entry.names:parseNames(nameValue),peopleRoster);
  const detectedSources=[...new Set(names.map(name=>entry.nameEvidence?.[name]).filter(Boolean))];
  return {title,names,titleSource:local.title?.trim()?'玩家填写':author.title?.trim()?'作者填写':'自动提取',namesSource:nameValue===null?(names.length?`自动提取：${detectedSources.join('、')||'文本线索'}`:'未识别'):typeof local.names==='string'?'玩家填写':'作者填写'};
}

export function readPlayerState(context,helper){
  const c=context?.characters?.[context.characterId];
  if(!c || (context.groupId!=null && context.groupId!==-1) || context.characterId==null)return null;
  const data=c.data||c,first=String(data.first_mes??c.first_mes??'');
  const alternates=data.alternate_greetings??c.alternate_greetings;
  if(!first || first.trimStart().startsWith('<UniversalOpeningSelector/>') || (alternates!=null&&!Array.isArray(alternates)))return null;
  if(typeof helper?.getChatMessages!=='function' || typeof helper?.setChatMessages!=='function')return null;
  let message,last;
  try{message=helper.getChatMessages(0,{include_swipes:true})?.[0];last=helper.getLastMessageId?.()}catch{return null}
  if(last!=null && Number(last)>0)return null;
  if(message?.role!=='assistant' || !Array.isArray(message.swipes) || !message.swipes.length)return null;
  const all=[first,...(alternates||[])],count=Math.min(all.length,message.swipes.length);
  if(count<1)return null;
  const settings=data.extensions?.[KEY]||{};
  const metadata=settings.entries||[],excluded=excludedTags(settings.excludedTags);
  const bodies=all.slice(0,count);
  const people=detectGreetingCollection(bodies,{characterName:data.name||c.name,knownNames:metadata.flatMap(entry=>typeof entry?.names==='string'?parseNames(entry.names):[]),aliases:settings.personAliases||''});
  return {theme:settings.theme,characterId:context.characterId,avatar:c.avatar||data.name||'',swipeId:Number(message.swipe_id)||0,entries:bodies.map((body,i)=>({index:i,body,title:!isLegacyGeneratedEntry(body,metadata[i],i)&&metadata[i]?.title||greetingTitle(body,i,excluded),description:isLegacyGeneratedEntry(body,metadata[i],i)?'':metadata[i]?.description||'',names:people[i].names,nameEvidence:people[i].evidence,nameSuggestions:people[i].suggestions,label:metadata[i]?.label||`OPENING ${String(i+1).padStart(2,'0')}`}))};
}

export function mountPlayerSelector(startDocument=document,helperApi,{backgroundService=null}={}){
  let doc=startDocument,win=doc.defaultView;
  try{for(let i=0;i<8 && win?.parent && win.parent!==win;i++){void win.parent.document;win=win.parent;doc=win.document}}catch{}
  // Script replacement rebinds the helper API even if the same version runs again.
  doc.__uosPlayer?.close?.();
  const host=doc.defaultView||globalThis;
  const overrideStore=createPlayerOverrideStore(host);
  const triggerStylePreference=createPlayerTriggerStylePreference(host);
  const helper=helperApi||host.TavernHelper||host;
  const readWorldbookPeople=createWorldbookPeopleReader(()=>[helperApi,startDocument?.defaultView?.TavernHelper,startDocument?.defaultView,host.TavernHelper,host]);
  const worldbookPresetManager=createWorldbookPresetManager(()=>[helperApi,startDocument?.defaultView?.TavernHelper,startDocument?.defaultView,host.TavernHelper,host],()=>{const context=host.SillyTavern?.getContext?.();return context?.characters?.[context.characterId]});
  const style=doc.createElement('style');style.dataset.uosUserStyle='';
  style.textContent=BRAND_CSS+PAGE_CSS+CSS+PLAYER_BRAND_SETTINGS_CSS+defaultCoverStyles('.uos-user-panel')+SETTINGS_CSS;
  (doc.head||doc.documentElement).append(style);
  let trigger=null,triggerDrag=null,stopTriggerBrand=()=>{},triggerCount=null,panelSession=null,updating=false;
  const el=(tag,className='',text)=>{const node=doc.createElement(tag);node.className=className;if(text!=null)node.textContent=String(text);return node};
  function displayTheme(fallback){
    let value;
    try{value=host.localStorage.getItem('uos_player_theme')}catch{}
    const known=id=>THEMES.some(([key])=>key===id);
    return known(value)?value:known(fallback)?fallback:'archive';
  }
  const state=()=>readPlayerState(host.SillyTavern?.getContext?.(),helper);
  const removeTrigger=()=>{triggerDrag?.dispose();triggerDrag=null;stopTriggerBrand();stopTriggerBrand=()=>{};trigger?.remove();trigger=null;triggerCount=null};
  function scan(){
    if(updating)return;updating=true;
    try{
      const snapshot=state(),first=doc.querySelector('#chat .mes[mesid="0"],#chat .mes[data-mesid="0"]');
      if(!snapshot||!first){removeTrigger();closePanel();return}
      if(!trigger){trigger=el('button','uos-user-trigger');trigger.type='button';trigger.style.touchAction='none';
        const avatar=el('span','uos-brand-avatar');avatar.setAttribute('aria-hidden','true');
        const copy=el('span','uos-user-trigger-copy');copy.append(el('span','uos-user-trigger-title','预览开场'),triggerCount=el('span','uos-user-trigger-count'));
        const arrow=el('span','uos-user-trigger-arrow','›');arrow.setAttribute('aria-hidden','true');trigger.append(avatar,copy,arrow);
        stopTriggerBrand=bindBrandImages(trigger);
        triggerDrag=createPlayerButtonDrag(trigger);trigger.onclick=event=>{if(!triggerDrag?.suppressClick(event))openPanel()};
      }
      trigger.dataset.style=triggerStylePreference.get();
      trigger.dataset.theme=displayTheme(snapshot.theme);
      const position=`${snapshot.swipeId+1} / ${snapshot.entries.length}`;
      if(triggerCount&&triggerCount.textContent!==position)triggerCount.textContent=position;
      trigger.setAttribute('aria-label',`预览开场，第 ${snapshot.swipeId+1} 个，共 ${snapshot.entries.length} 个`);
      if(trigger.dataset.floating!=='true'&&(trigger.nextElementSibling!==first||trigger.parentNode!==first.parentNode)){first.before(trigger);triggerDrag.restore()}
    }finally{updating=false}
  }
  function closePanel(force=false){
    if(force)panelSession?.close();else void panelSession?.requestClose();
  }
  function openPanel(){
    const snapshot=state();if(!snapshot)return;
    const settingsOpeningStamp=openingStamp(host.SillyTavern?.getContext?.()?.characters?.[snapshot.characterId]);
    const storageKey=labelKey(snapshot);let customLabels={};
    try{const saved=JSON.parse(host.localStorage.getItem(storageKey));if(saved && typeof saved==='object' && !Array.isArray(saved))customLabels=saved}catch{}
    closePanel(true);
    const overlay=el('dialog','uos-user-overlay');
    const session=createPlayerPanelSession(overlay,{
      onDispose:closed=>{if(panelSession===closed)panelSession=null},
      onError:error=>console.warn('[Aliceneko Opening Selector] 弹窗清理失败',error),
    });
    panelSession=session;
    const panel=el('section','uos-user-panel uos');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','预览和选择开场');
    const cardCharacter=host.SillyTavern?.getContext?.()?.characters?.[snapshot.characterId];
    const authorConfig=(cardCharacter?.data||cardCharacter)?.extensions?.[KEY]||{};
    const brandVisibilityPreference=createPlayerBrandVisibilityPreference(host,snapshot.avatar,authorConfig.branding);
    applyBrandVisibility(panel,brandVisibilityPreference.get());
    panel.dataset.theme=displayTheme(snapshot.theme);
    if(trigger)trigger.dataset.theme=panel.dataset.theme;
    panel.style.setProperty('--uos-user-background',THEME_BACKGROUND_IMAGES[panel.dataset.theme]?`url("${THEME_BACKGROUND_IMAGES[panel.dataset.theme]}")`:'none');
    const backgroundControl=createThemeBackgroundController(panel,'--uos-user-background',doc.defaultView,{service:backgroundService});
    session.own(()=>backgroundControl.close());
    const close=el('button','uos-user-close');close.type='button';close.onclick=()=>{void session.requestClose()};
    const versionBadge=el('small','uos-user-version-badge',`v${VERSION}`);
    const moduleHelp=createModuleHelp({doc});session.own(()=>moduleHelp.dispose());
    const generator=createOpeningGenerator({doc,host,helper,getContext:()=>host.SillyTavern?.getContext?.(),mode:'player',
      sources:()=>[helperApi,startDocument?.defaultView?.TavernHelper,startDocument?.defaultView,host.TavernHelper,host],readWorldbook:readWorldbookPeople,getPalette:()=>panel,
      getKnownNames:()=>[...authorEntries.flatMap(entry=>parseNames(entry?.names)),...Object.values(localEdits).flatMap(entry=>parseNames(entry?.names)),...detectGreetingCollection(snapshot.entries.map(entry=>entry.body),{worldbookPeople,aliases:aliasInput.value}).flatMap(result=>result.names),...personAliases(aliasInput.value).values()],
      beforeOpen:()=>confirmPlayerChanges(),onSaved:result=>{session.close();scan();if(state()?.avatar===snapshot.avatar){openPanel();const note=doc.querySelector('.uos-user-status');if(note)note.textContent=result.message}}});
    session.own(()=>generator.dispose());
    const generateOpening=el('button','uos-user-settings-button','＋ 创建新开场白');generateOpening.type='button';generateOpening.onclick=()=>{void generator.open()};
    const peopleEditor=createOpeningPeopleEditor({doc,host,getContext:()=>host.SillyTavern?.getContext?.(),readWorldbook:readWorldbookPeople,getPalette:()=>panel,
      getKnownNames:()=>[...authorEntries.flatMap(entry=>parseNames(entry?.names)),...Object.values(localEdits).flatMap(entry=>parseNames(entry?.names)),...detectGreetingCollection(snapshot.entries.map(entry=>entry.body),{worldbookPeople,aliases:aliasInput.value}).flatMap(result=>result.names),...personAliases(aliasInput.value).values()],
      getSuggestedNames:()=>detectGreetingCollection(snapshot.entries.map(entry=>entry.body),{worldbookPeople,aliases:aliasInput.value}).flatMap(result=>result.suggestions),
      beforeOpen:async()=>await generator.prepareForUpdate()&&confirmPlayerChanges(),onSaved:()=>{updatePeople();renderCards();void refreshWorldbook()}});
    session.own(()=>peopleEditor.dispose());
    const peopleButton=el('button','uos-user-settings-button','人物列表');peopleButton.type='button';peopleButton.dataset.peopleList='';peopleButton.onclick=()=>{void peopleEditor.open()};
    const select=el('select');select.setAttribute('aria-label','选择主题');
    for(const [id,name] of THEMES){const option=el('option','',name);option.value=id;select.append(option)}
    select.value=panel.dataset.theme;
    select.onchange=()=>{
      panel.dataset.theme=select.value;mapView?.setTheme?.(select.value);
      setBlindBoxTheme(blindTrigger,select.value);void backgroundControl.setTheme(select.value);
      if(trigger)trigger.dataset.theme=select.value;
      try{host.localStorage.setItem('uos_player_theme',select.value)}catch{}
    };
    const list=el('div','uos-user-list uos-grid'),status=el('p','uos-user-status');
    list.dataset.grid='';status.setAttribute('role','status');
    const settingsLayout=createPlayerSettingsLayout(el);
    const {settings,button:settingsButton}=settingsLayout;
    session.own(()=>settingsLayout.close());
    const floatingStyle=el('label','uos-user-floating-style');
    const floatingStyleSelect=el('select');floatingStyleSelect.setAttribute('aria-label','悬浮窗样式');
    for(const [value,label] of [['simple','简洁版'],['mascot','看板娘版']]){const option=el('option','',label);option.value=value;floatingStyleSelect.append(option)}
    floatingStyleSelect.value=triggerStylePreference.get();
    const floatingStyleHint=el('small','','简洁版显示标题和编号；看板娘版会随主题更换造型。');
    floatingStyle.append(el('span','uos-user-floating-style-title','悬浮窗样式'),floatingStyleSelect,floatingStyleHint);
    floatingStyleSelect.onchange=()=>{const result=triggerStylePreference.set(floatingStyleSelect.value);if(trigger)trigger.dataset.style=result.value;floatingStyleHint.textContent=result.saved?'简洁版显示标题和编号；看板娘版会随主题更换造型。':'浏览器未能保存偏好，本次运行仍会立即切换。'};
    const brandVisibility=el('div','uos-user-brand-visibility');brandVisibility.append(el('strong','uos-user-brand-visibility-title','页面标识'));
    const brandVisibilityHint=el('small','','只保存在本机；初始值沿用角色卡设置。');
    const addBrandVisibilityToggle=(key,label)=>{const row=el('label','uos-user-brand-option'),input=el('input');input.type='checkbox';input.checked=brandVisibilityPreference.get()[key];input.setAttribute('aria-label',label);row.append(input,el('span','',label));input.onchange=()=>{const result=brandVisibilityPreference.set({...brandVisibilityPreference.get(),[key]:input.checked});applyBrandVisibility(panel,result.value);brandVisibilityHint.textContent=result.saved?'已保存在本机。':'本机保存不可用，本次页面内仍会切换。'};brandVisibility.append(row)};
    addBrandVisibilityToggle('mascot','显示看板娘 Logo');addBrandVisibilityToggle('title','显示「红豆粉开场白选择器」大标题');brandVisibility.append(brandVisibilityHint);
    const layoutKey=`uos_player_layout_${snapshot.avatar}`;let layout=authorConfig.layout;
    try{layout=host.localStorage.getItem(layoutKey)||layout}catch{}
    panel.dataset.layout=openingLayout(layout);
    const layoutSelect=el('select');layoutSelect.setAttribute('aria-label','选择版式');
    for(const [id,name] of OPENING_LAYOUTS){const option=el('option','',name);option.value=id;layoutSelect.append(option)}layoutSelect.value=panel.dataset.layout;
    layoutSelect.onchange=()=>{panel.dataset.layout=openingLayout(layoutSelect.value);try{host.localStorage.setItem(layoutKey,panel.dataset.layout)}catch{}};
    const {motion,modes}=createPlayerCover({el,panel,session,config:authorConfig,
      cardName:cardCharacter?.data?.name||cardCharacter?.name||'',count:snapshot.entries.length,
      themeSelect:select,layoutSelect,settingsButton,peopleButton,generateOpening,versionBadge,moduleHelp,close});
    void backgroundControl.setTheme(panel.dataset.theme);
    const authorEntries=Array.isArray(authorConfig.entries)?authorConfig.entries.map((entry,i)=>isLegacyGeneratedEntry(snapshot.entries[i]?.body,entry,i)?{...entry,title:'',description:''}:entry):[];
    let previewItems=[],allDrawItems=[];
    const openingPreview=createOpeningPreview({doc,host,getItems:()=>previewItems,getPalette:()=>panel,getCharacterName:()=>cardCharacter?.data?.name||cardCharacter?.name||host.SillyTavern?.getContext?.()?.name2||'',onChoose:item=>chooseOpening(item)});session.own(()=>openingPreview.dispose());
    const blindBox=createOpeningBlindBox({doc,host,getItems:()=>previewItems,getAllItems:()=>allDrawItems,avatar:snapshot.avatar,getPalette:()=>panel,
      onRangeChange:result=>{renderCards();if(!result.persisted)status.textContent='浏览器未能保存，抽卡设置暂时只在当前窗口有效。'},
      isActive:()=>{const current=state();return !session.disposed&&panelSession===session&&current?.avatar===snapshot.avatar&&current?.characterId===snapshot.characterId},
      onPreview:(item,trigger,pool)=>{if(!openingPreview.open(item.id,trigger,pool))status.textContent='筛选结果已变化，请重新抽取。'},
      onChoose:item=>chooseOpening(item),
      onUnavailable:()=>{status.textContent='角色或聊天已变化，请重新打开选择器。'},onError:error=>{status.textContent=`进入开场失败：${error?.message||error}`}});
    session.own(()=>blindBox.dispose());
    const blindTrigger=openingBlindBoxButton(el,button=>blindBox.open(button),panel.dataset.theme);
    const blindRangeTrigger=openingBlindRangeButton(el,button=>blindBox.openRange(button));
    const authorExcluded=excludedTags(authorConfig.excludedTags);
    const editKey=labelKey(snapshot).replace('_labels_','_edits_');
    let localEdits={};try{const saved=JSON.parse(overrideStore.read(editKey));if(saved&&typeof saved==='object'&&!Array.isArray(saved))localEdits=saved}catch{}
    const exclusionKey=`uos_player_excluded_${snapshot.avatar}`;
    let localExcluded=excludedTags(overrideStore.read(exclusionKey));
    let playerBaseline=null,markPlayerSaved=()=>{},persistPlayerGroup=()=>false;
    const exclusion=el('details','uos-user-label-settings');exclusion.append(el('summary','','排除标题中的 <字段>'));
    const hint=el('p','','填写标签名，用逗号隔开，例如：状态, 时间, 角色档案。只影响标题提取，不影响人物识别和完整原文。');exclusion.append(hint);
    if(authorExcluded.length)exclusion.append(el('p','',`作者预设：${authorExcluded.join('、')}`));
    const exclusionInput=el('input');exclusionInput.type='text';exclusionInput.value=localExcluded.join(', ');exclusionInput.placeholder='例如：状态, 时间';exclusionInput.setAttribute('aria-label','要排除的尖括号字段');exclusion.append(exclusionInput);
    const saveExclusion=el('button','','保存排除字段');saveExclusion.type='button';saveExclusion.onclick=()=>persistPlayerGroup('exclusion');exclusion.append(saveExclusion);
    const saveAuthor=el('button','','保存到角色卡（作者）');saveAuthor.type='button';saveAuthor.onclick=()=>saveCardDraft(['exclusion']);exclusion.append(saveAuthor);status.setAttribute('role','status');
    const personKey=`uos_player_person_rules_${snapshot.avatar}`;
    let localPersonRules={};try{const saved=JSON.parse(overrideStore.read(personKey));if(saved&&typeof saved==='object'&&!Array.isArray(saved))localPersonRules=saved}catch{}
    const personSettings=el('details','uos-user-label-settings');personSettings.append(el('summary','','人物识别规则'));
    let worldbookPeople=[];
    const worldbookList=el('ul');
    const worldbookStatus=el('p','','正在读取角色世界书人物名单…'),reloadWorldbook=el('button','','重新读取世界书');reloadWorldbook.type='button';personSettings.append(worldbookStatus,worldbookList,reloadWorldbook);
    personSettings.append(el('p','','每行填写一人及其别名，例如：沈挽昼=挽昼,小沈。仅读取角色绑定的世界书；明确姓名参与全文匹配（包含所有标签），普通触发关键词需手动确认，缺少明确姓名证据的标题、台词署名和人物标签先列为候选。'));
    const aliasLabel=el('label');aliasLabel.append(el('span','','人物与别名'));
    const conflictNote=el('p');personSettings.append(conflictNote);
    const aliasInput=el('textarea');aliasInput.maxLength=1500;aliasInput.value=localPersonRules.personAliases??authorConfig.personAliases??'';aliasInput.placeholder='沈挽昼=挽昼,小沈';aliasLabel.append(aliasInput);personSettings.append(aliasLabel);
    if(authorConfig.personAliases)personSettings.append(el('p','',`作者预设：${authorConfig.personAliases}`));
    function updatePeople(){
      const conflicts=personAliases([authorConfig.personAliases,localPersonRules.personAliases].filter(Boolean).join(';')).conflicts;conflictNote.textContent=conflicts.length?`重复别名未参与匹配：${conflicts.join('、')}。请只保留一个归属。`:'';
      const known=[...authorEntries.flatMap(entry=>typeof entry?.names==='string'?parseNames(entry.names):[]),...Object.values(localEdits).flatMap(entry=>typeof entry?.names==='string'?parseNames(entry.names):[])];
      const detected=detectGreetingCollection(snapshot.entries.map(entry=>entry.body),{characterName:cardCharacter?.data?.name||cardCharacter?.name,knownNames:known,aliases:[authorConfig.personAliases,localPersonRules.personAliases].filter(Boolean).join(';'),worldbookPeople,peopleRoster:readPeopleRoster(host,snapshot.avatar)});
      snapshot.entries.forEach((entry,i)=>{entry.names=detected[i].names;entry.nameEvidence=detected[i].evidence;entry.nameSuggestions=detected[i].suggestions});
      for(const {entry,namesInput,candidates} of editFields){namesInput.placeholder=entry.names.join('、')||'未识别，可填写姓名';candidates.replaceChildren();if(entry.nameSuggestions.length){candidates.append(el('span','','待确认：'));for(const name of entry.nameSuggestions){const button=el('button','',name);button.type='button';button.onclick=()=>{namesInput.value=[...new Set([...parseNames(namesInput.value),name])].join('、');status.textContent='已填入候选人物，请保存修正。'};candidates.append(button)}}}
    }
    const saveLocalPeople=el('button','','仅保存到本机');saveLocalPeople.type='button';saveLocalPeople.onclick=()=>persistPlayerGroup('people');personSettings.append(saveLocalPeople);
    const saveCardPeople=el('button','','保存到角色卡（作者）');saveCardPeople.type='button';saveCardPeople.onclick=()=>saveCardDraft(['people']);personSettings.append(saveCardPeople);
    const edits=el('details','uos-user-label-settings');edits.append(el('summary','','修正标题和登场人物'));
    const editFields=[];
    for(const entry of snapshot.entries){
      const box=el('div','');box.append(el('strong','',`开场 ${entry.index+1}`));
      const effective=resolveDisplayEntry(entry,authorEntries[entry.index],localEdits[entry.index],[...authorExcluded,...localExcluded],readPeopleRoster(host,snapshot.avatar));
      const titleInput=el('input');titleInput.type='text';titleInput.maxLength=100;titleInput.value=localEdits[entry.index]?.title??authorEntries[entry.index]?.title??'';titleInput.placeholder=effective.title;
      const namesInput=el('input');namesInput.type='text';namesInput.maxLength=200;const savedNames=localEdits[entry.index]?.names??authorEntries[entry.index]?.names;namesInput.value=savedNames===''?'无':savedNames??'';namesInput.placeholder=entry.names.join('、')||'未识别，可填写姓名';
      const titleField=el('label');titleField.append(el('span','','标题（留空使用自动提取）'),titleInput);
      const namesField=el('label');namesField.append(el('span','','人物（逗号分隔；输入“无”可隐藏误判）'),namesInput);
      const candidates=el('div','uos-user-candidates');box.append(titleField,namesField,candidates);edits.append(box);editFields.push({entry,titleInput,namesInput,candidates});
    }
    const collectEdits=()=>Object.fromEntries(editFields.map(({entry,titleInput,namesInput})=>{
      const names=namesInput.value.trim();return [entry.index,{title:titleInput.value.trim().slice(0,100),...(names?{names:names==='无'?'':names.slice(0,200)}:{})}];
    }));
    const saveEdits=el('button','','仅保存到本机');saveEdits.type='button';saveEdits.onclick=()=>persistPlayerGroup('edits');edits.append(saveEdits);
    const saveCardEdits=el('button','','保存到角色卡（作者）');saveCardEdits.type='button';saveCardEdits.onclick=()=>saveCardDraft(['edits']);edits.append(saveCardEdits);
    const labelSettings=el('details','uos-user-label-settings');labelSettings.append(el('summary','','自定义开场标签（仅保存在本机）'));
    const labelInputs=[];
    for(const entry of snapshot.entries){const field=el('label');field.append(el('span','',`第 ${entry.index+1} 条开场`));
      const input=el('input');input.type='text';input.maxLength=60;input.value=typeof customLabels[entry.index]==='string'?customLabels[entry.index]:entry.label;
      input.setAttribute('aria-label',`第 ${entry.index+1} 条开场标签`);field.append(input);labelInputs.push(input);labelSettings.append(field)}
    const saveLabels=el('button','','保存标签');saveLabels.type='button';saveLabels.onclick=()=>persistPlayerGroup('labels');labelSettings.append(saveLabels);
    const updateSettings=el('details','uos-user-label-settings uos-user-update-settings');updateSettings.append(el('summary','','版本与更新'));
    const updateVersion=el('p','uos-user-status',`当前版本 v${VERSION}`);
    const autoCheckRow=el('label','uos-user-update-auto'),autoCheckInput=el('input');autoCheckInput.type='checkbox';autoCheckRow.append(autoCheckInput,el('span','','启动时自动检查更新'));
    const updateHint=el('p','uos-user-status','启动时检查新版本；也可以随时手动检查。');
    const updateButton=el('button','uos-user-update','检查更新');updateButton.type='button';updateSettings.append(updateVersion,autoCheckRow,updateHint,updateButton);
    const readPlayerDraft=()=>({exclusion:exclusionInput.value,people:aliasInput.value,edits:editFields.map(({titleInput,namesInput})=>[titleInput.value,namesInput.value]),labels:labelInputs.map(input=>input.value)});
    playerBaseline=readPlayerDraft();
    markPlayerSaved=group=>{if(playerBaseline)playerBaseline[group]=readPlayerDraft()[group]};
    persistPlayerGroup=group=>{
      try{
        if(group==='exclusion'){const next=excludedTags(exclusionInput.value);overrideStore.write(exclusionKey,next.join(','));localExcluded=next;renderCards();status.textContent='排除字段已保存在本机。'}
        else if(group==='people'){const next={personAliases:aliasInput.value.slice(0,1500)};overrideStore.write(personKey,JSON.stringify(next));localPersonRules=next;updatePeople();renderCards();status.textContent='人物识别规则已保存在本机。'}
        else if(group==='edits'){const next=collectEdits();overrideStore.write(editKey,JSON.stringify(next));localEdits=next;updatePeople();renderCards();status.textContent='修正已保存在本机。'}
        else if(group==='labels'){const next={};for(const entry of snapshot.entries){const value=labelInputs[entry.index].value.trim().slice(0,60);if(value&&value!==entry.label)next[entry.index]=value}if(Object.keys(next).length)host.localStorage.setItem(storageKey,JSON.stringify(next));else host.localStorage.removeItem(storageKey);customLabels=next;renderCards();status.textContent='标签已保存在本机。'}
        else return false;
        markPlayerSaved(group);return true;
      }catch(error){status.textContent=`本机保存失败：${error?.message||error}`;return false}
    };
    const saveLocalDraft=groups=>{for(const group of groups)if(!persistPlayerGroup(group))return false;return true};
    let cardSaving=false;
    const saveCardDraft=async groups=>{
      if(cardSaving)return false;
      cardSaving=true;
      const controls=[...panel.querySelectorAll('input,textarea,select,button')],disabled=controls.map(control=>control.disabled);
      controls.forEach(control=>control.disabled=true);
      try{
        const cardGroups=groups.filter(group=>['exclusion','people','edits'].includes(group));
        if(cardGroups.length){
          try{
            const changes={};
            if(cardGroups.includes('exclusion'))changes.excludedTags=excludedTags(exclusionInput.value).join(',');
            if(cardGroups.includes('people'))changes.personAliases=aliasInput.value.slice(0,1500);
            if(cardGroups.includes('edits'))changes.edits=collectEdits();
            const next=await savePlayerCardSettings({
              host,getContext:()=>host.SillyTavern?.getContext?.(),identity:snapshot,
              expectedStamp:settingsOpeningStamp,isActive:()=>panelSession===session&&!session.disposed,changes,
            });
            if(cardGroups.includes('exclusion')){
              authorExcluded.splice(0,authorExcluded.length,...excludedTags(next.excludedTags));
              localExcluded=[];overrideStore.clear(exclusionKey);
              authorConfig.excludedTags=next.excludedTags;markPlayerSaved('exclusion');
            }
            if(cardGroups.includes('people')){
              authorConfig.personAliases=next.personAliases;authorConfig.excludedPersonTags='';localPersonRules={};
              overrideStore.clear(personKey);
              markPlayerSaved('people');
            }
            if(cardGroups.includes('edits')){
              authorEntries.splice(0,authorEntries.length,...next.entries);localEdits={};
              overrideStore.clear(editKey);
              markPlayerSaved('edits');
            }
            updatePeople();renderCards();
            status.textContent='已写入并复核角色卡，请从酒馆重新导出后分享。'+overrideCleanupWarning();
          }catch(error){status.textContent=`保存到角色卡失败：${error?.message||error}`;return false}
        }
        if(groups.includes('labels')&&!persistPlayerGroup('labels'))return false;
        return true;
      }finally{
        cardSaving=false;
        controls.forEach((control,index)=>{control.disabled=disabled[index]});
      }
    };
    const search=el('div','uos-user-search uos-search'),query=el('input'),person=el('select');query.type='search';query.placeholder='搜索标题、人物或开场正文';query.setAttribute('aria-label','搜索开场');person.setAttribute('aria-label','按人物筛选');search.append(query,person);
    const results=el('p','uos-user-results uos-results');results.setAttribute('role','status');
    const map=normalizeMap(authorConfig.storyMap);
    const displayModeKey='uos_player_display_mode_'+snapshot.avatar;
    let displayMode='cards',mapView=null;
    if(map.nodes.length)try{const saved=host.localStorage.getItem(displayModeKey);if(saved==='cards'||saved==='map')displayMode=saved}catch{}
    panel.dataset.displayMode=map.nodes.length?displayMode:'cards';
    modes.hidden=!map.nodes.length;
    const modeSwitch=map.nodes.length?modes:null;
    let cardModeButton=null,graphModeButton=null;
    if(modeSwitch){
      modeSwitch.dataset.mode=displayMode;
      modeSwitch.setAttribute('role','group');
      modeSwitch.setAttribute('aria-label','开场展示模式');
      const makeModeButton=(mode,label)=>{
        const button=el('button','uos-display-mode-option');
        button.type='button';button.dataset.mode=mode;
        button.innerHTML=coverIcon(mode);button.append(el('span','',label));
        button.onclick=()=>setDisplayMode(mode);
        return button;
      };
      cardModeButton=makeModeButton('cards','卡片模式');
      graphModeButton=makeModeButton('map','图谱模式');
      modeSwitch.append(cardModeButton,graphModeButton);
    }
    function setDisplayMode(mode,persist=true){
      if(!modeSwitch)return;
      displayMode=mode==='map'?'map':'cards';
      const graph=displayMode==='map';
      panel.dataset.displayMode=displayMode;modeSwitch.dataset.mode=displayMode;
      cardModeButton.setAttribute('aria-pressed',String(!graph));
      graphModeButton.setAttribute('aria-pressed',String(graph));
      search.hidden=graph;results.hidden=graph;list.hidden=graph;
      if(mapView)mapView.hidden=!graph;
      if(persist)try{host.localStorage.setItem(displayModeKey,displayMode)}catch{}
    }
    if(modeSwitch)setDisplayMode(displayMode,false);
    const categories=createOpeningCategoryFilters({el,onChange:()=>renderCards()});
    const favoritesStore=createOpeningFavorites(host,snapshot.avatar);
    const favoriteUI=createOpeningFavoritesUI({el,store:favoritesStore,onChange:()=>renderCards(),
      isActive:()=>{const current=state();return !session.disposed&&panelSession===session&&current?.avatar===snapshot.avatar&&current?.characterId===snapshot.characterId},
      onUnavailable:()=>{status.textContent='浏览器未能保存，收藏暂时只在当前窗口有效。'}});
    search.append(favoriteUI.element,categories.element,blindTrigger,blindRangeTrigger);session.own(()=>favoriteUI.dispose());
    const openingGroups=createOpeningGroupRenderer({el,gridClass:'uos-grid uos-user-list'});
    query.oninput=()=>renderCards();person.onchange=()=>renderCards();
    async function chooseOpening(entry,button){
      const index=entry.index??entry.id,choose=button||{disabled:false};
        let current=state();
        if(!current||current.characterId!==snapshot.characterId||current.avatar!==snapshot.avatar||index>=current.entries.length){status.textContent='角色或聊天已变化，请重新打开选择器。';return}
        choose.disabled=true;
        if(!await confirmPlayerChanges()||session.disposed){choose.disabled=false;return}
        current=state();
        if(!current||current.characterId!==snapshot.characterId||current.avatar!==snapshot.avatar||index>=current.entries.length){status.textContent='角色或聊天已变化，请重新打开选择器。';choose.disabled=false;return}
        status.textContent='正在切换开场…';
        try{
          const presetId=authorEntries[index]?.worldbookPresetId;
          const preset=Array.isArray(authorConfig.worldbookPresets)?authorConfig.worldbookPresets.find(value=>value.id===presetId):null;
          if(preset)status.textContent='正在应用此开场的世界书条目预设…';
          await switchOpeningWithPreset(preset,worldbookPresetManager,async()=>{
            const current=state();if(session.disposed||!current||current.characterId!==snapshot.characterId||current.avatar!==snapshot.avatar)throw Error('角色或聊天已变化，请重新打开选择器');
            await helper.setChatMessages([{message_id:0,swipe_id:index}],{refresh:'all'});
            const after=state();if(after?.swipeId!==index)throw Error('消息页未切换');
          });
          session.close();scan();
        }catch(error){status.textContent=`切换失败：${error?.message||error}`;choose.disabled=false}
    }
    function renderCards(){updatePeople();list.replaceChildren();previewItems=[];const resolved=snapshot.entries.map(entry=>resolveDisplayEntry(entry,authorEntries[entry.index],localEdits[entry.index],[...authorExcluded,...localExcluded],readPeopleRoster(host,snapshot.avatar)));
      const selected=person.value;person.replaceChildren();const any=el('option','','全部人物');any.value='';person.append(any);
      for(const name of new Set(resolved.flatMap(x=>x.names))){const option=el('option','',name);option.value=name;person.append(option)}person.value=selected;
      const rows=favoriteUI.update(snapshot.entries.map(entry=>({...entry,...resolved[entry.index],...openingMetadata(authorEntries[entry.index]),label:typeof customLabels[entry.index]==='string'&&customLabels[entry.index]?customLabels[entry.index]:entry.label})));categories.update(rows);
      allDrawItems=rows.map(entry=>({...authorEntries[entry.index],...openingMetadata(entry),id:entry.index,index:entry.index,number:entry.index+1,coverIndex:entry.index,title:entry.title,description:entry.description,label:entry.label,names:entry.names,body:entry.body,titleSource:entry.titleSource,suggestions:entry.nameSuggestions,isCurrent:entry.index===snapshot.swipeId}));
      const categoryValues=categories.values(),filtered=rows.filter(row=>(!favoriteUI.onlyFavorites()||row.favorite)&&matchesOpening(row,{query:query.value,person:person.value,...categoryValues})),visible=filtered.length;
      openingGroups.render(filtered,list,(entry,target)=>{
        previewItems.push(allDrawItems[entry.index]);
        target.append(playerCard({el,entry,author:authorEntries[entry.index],host,current:entry.index===snapshot.swipeId,
          choose:chooseOpening,preview:(index,button)=>openingPreview.open(index,button),favoriteButton:favoriteUI.button(entry)}));
      },rows);
      updateBlindBoxButton(blindTrigger,blindBox.poolItems(),{theme:panel.dataset.theme,manual:blindBox.rangeMode()==='manual',enabled:blindBox.enabled()});blindRangeTrigger.hidden=!blindBox.enabled();blindRangeTrigger.textContent=blindBox.rangeSummary();results.textContent=favoriteUI.onlyFavorites()||query.value.trim()||person.value||categoryValues.group!==null||categoryValues.tag?`找到 ${visible} / ${snapshot.entries.length} 个开场`:`${snapshot.entries.length} 个开场 · 点击卡片进入`;if(!visible)list.append(createMascotNote(el,'search',favoriteUI.onlyFavorites()?'没有匹配的收藏开场；关闭「只看收藏」，点击卡片旁的 ☆ 添加收藏。':'没有匹配的开场，请调整关键词或筛选条件。','uos-user-empty').element)}
    updatePeople();
    renderCards();
    const mark=el('p','uos-user-watermark',WATERMARK),footerVersion=el('span','uos-user-version',`v${VERSION}`);mark.append(footerVersion);
    const stopUpdateControl=bindUpdateControl(updateButton,doc,{versionElements:[versionBadge,footerVersion],autoCheckInput,autoCheckHint:updateHint});session.own(stopUpdateControl);
    settingsLayout.assemble({exclusion,people:personSettings,edits,labels:labelSettings,updates:updateSettings,floatingStyle,brandVisibility,blindBoxToggle:openingBlindBoxToggle(el,blindBox)});
    moduleHelp.heading(settings,'playerSettings','玩家设置');
    for(const [block,topic] of [[exclusion,'titleRules'],[personSettings,'recognition'],[edits,'playerEdits'],[labelSettings,'labels'],[updateSettings,'updates']])moduleHelp.attach(block.querySelector('summary'),topic);
    const appearanceHeading=[...settings.querySelectorAll('h3')].find(node=>node.textContent==='界面外观');moduleHelp.attach(appearanceHeading,'appearance');
    const welcome=createMascotNote(el,'welcome','按需要展开一项设置，修改后使用该项的保存按钮。');
    settings.querySelector('.uos-user-settings-intro').replaceWith(welcome.element);session.own(welcome.dispose);
    if(map.nodes.length){
      mapView=mapEntry({el,className:'uos-user-preview-button',map,items:()=>allDrawItems,
        preview:(id,button,pool)=>openingPreview.open(id,button,pool),presentation:'embedded',compact:true,theme:panel.dataset.theme});
      mapView.hidden=displayMode!=='map';
      mapView.setAttribute('role','region');mapView.setAttribute('aria-label','故事图谱');
      session.own(()=>mapView?.dispose?.());
    }
    panel.append(settings,search,results);
    if(mapView)panel.append(mapView);
    panel.append(list,status,mark);
    session.own(mountDesign(panel,authorConfig.design||{},host,snapshot.avatar,motion,el,'uos-motion-toggle'));
    overlay.append(panel);(doc.body||doc.documentElement).append(overlay);
    const stopBrandImages=bindBrandImages(panel);session.own(stopBrandImages);
    function overrideCleanupWarning(){
      const failed=[['排除字段',exclusionKey],['人物规则',personKey],['开场修正',editKey]]
        .filter(([,key])=>overrideStore.hasPending(key)).map(([label])=>label);
      return failed.length?` 本机旧覆盖尚未清除：${failed.join('、')}。本次运行已忽略旧值；重新载入脚本后可能恢复，请允许本机存储后再打开选择器。`:'';
    }
    if(overrideCleanupWarning())status.textContent=overrideCleanupWarning().trim();
    const active=overlay;
    const restorePlayerDraft=()=>{
      if(!playerBaseline)return;
      exclusionInput.value=playerBaseline.exclusion;aliasInput.value=playerBaseline.people;
      editFields.forEach(({titleInput,namesInput},i)=>{delete editFields[i].beforeHide;titleInput.value=playerBaseline.edits[i]?.[0]||'';namesInput.value=playerBaseline.edits[i]?.[1]||''});
      labelInputs.forEach((input,i)=>{input.value=playerBaseline.labels[i]??''});
      updatePeople();renderCards();
    };
    const playerDraftGuard=createPlayerDraftGuard({
      getGroups:()=>unsavedPlayerGroups(playerBaseline,readPlayerDraft()),
      prompt:(groups,canSave,signal)=>showPlayerUnsavedPrompt(doc,active,panel,groups,canSave,{signal}),
      restore:restorePlayerDraft,saveCard:saveCardDraft,saveLocal:saveLocalDraft,
      isActive:()=>panelSession===session&&!session.disposed,status:message=>{status.textContent=message},
    });
    session.setGuard({confirm:async()=>{if(cardSaving){status.textContent='正在保存角色卡，请等待完成。';return false}moduleHelp.close();peopleEditor.close();return await generator.prepareForUpdate()&&playerDraftGuard.confirm()},close:()=>playerDraftGuard.close()});
    const confirmPlayerChanges=()=>playerDraftGuard.confirm();
    installPlayerDesk({el,panel,session,settings,button:settingsButton,themeSelect:select,layoutSelect,floatingStyleSelect,
      blindBox,blindToggle:settings.querySelector('.uos-blind-preference'),brandVisibility,exclusion,personSettings,edits,updateSettings,status,
      editFields,labelInputs,saveCardEdits,saveEdits,saveLocalDraft,authorEntries,version:VERSION,cardTitle:authorConfig.title||cardCharacter?.data?.name||'选择故事的起点',
      changes:()=>unsavedPlayerGroups(playerBaseline,readPlayerDraft()),
      confirmClose:()=>!cardSaving&&confirmPlayerChanges(),
      resolve:entry=>resolveDisplayEntry(entry,authorEntries[entry.index],collectEdits()[entry.index],[...authorExcluded,...localExcluded],readPeopleRoster(host,snapshot.avatar)),
    });
    const worldbookRequests=createLatestRequest();session.own(()=>worldbookRequests.invalidate());
    async function refreshWorldbook(refresh=false){
      const isCurrent=worldbookRequests.begin(()=>{
        const current=host.SillyTavern?.getContext?.();
        return panelSession===session&&!session.disposed&&current?.characterId===snapshot.characterId
          &&current?.characters?.[snapshot.characterId]?.avatar===snapshot.avatar;
      });
      if(!isCurrent())return;
      reloadWorldbook.disabled=true;worldbookStatus.textContent='正在读取角色世界书人物名单…';
      try{const result=await readWorldbookPeople(cardCharacter,{refresh});
        if(!isCurrent())return;
        worldbookPeople=result.people;renderWorldbookPeopleList(doc,worldbookList,applyPeopleRoster(worldbookPeople,readPeopleRoster(host,snapshot.avatar)),result.diagnostics);worldbookStatus.textContent=formatWorldbookPeopleStatus(result);updatePeople();renderCards();
      }catch{if(isCurrent())worldbookStatus.textContent='世界书读取失败，继续识别正文中的明确姓名；可重新读取。'}
      finally{if(isCurrent())reloadWorldbook.disabled=false}
    }
    reloadWorldbook.onclick=()=>refreshWorldbook(true);void refreshWorldbook();
    try{session.show(close)}catch(error){console.warn('[Aliceneko Opening Selector] 弹窗无法打开',error)}
  }
  const observer=new host.MutationObserver(scan);
  if(doc.body)observer.observe(doc.body,{childList:true,subtree:true});
  const timer=host.setInterval(scan,1500);scan();
  const runnerWindow=startDocument.defaultView;
  const onPageHide=()=>{if(doc.__uosPlayer===api)api.close()};
  const api={version:VERSION,scan,prepareForUpdate:async()=>panelSession?panelSession.prepareForUpdate():true,close:()=>{observer.disconnect();host.clearInterval(timer);runnerWindow?.removeEventListener?.('pagehide',onPageHide);closePanel(true);removeTrigger();style.remove();if(doc.__uosPlayer===api)delete doc.__uosPlayer}};
  doc.__uosPlayer=api;
  // Tavern Helper runs this script in its own iframe; saving/replacing it closes that frame.
  if(runnerWindow!==host)runnerWindow?.addEventListener?.('pagehide',onPageHide,{once:true});
  return api;
}
