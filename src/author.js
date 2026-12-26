import {mountInDocument} from './selector.js';
import {buildAuthorHtml} from './author-template.js';
import {THEME_ART} from './theme-art.js';
import {RUNTIME_VERSION} from './version.js';
import {createAuthorMenu} from './author-menu.js';

const AUTHOR_VERSION=RUNTIME_VERSION;
export const AUTHOR_MARKER='<UniversalOpeningSelector/>';
const EMPTY_OPENING_ART=THEME_ART.openings;
const DIAGNOSTICS_ART=THEME_ART.diagnostics;

export function inspectAuthorState(context,helper){
  const card=context?.characters?.[context.characterId];
  if(!card || (context.groupId!=null && context.groupId!==-1))return {state:null,reason:null};
  try{if(Number(helper?.getLastMessageId?.()??0)>0)return {state:null,reason:null}}catch{}
  const data=card.data||card,first=String(data.first_mes??card.first_mes??'');
  const greetings=data.alternate_greetings??card.alternate_greetings;
  if(!first.trimStart().startsWith(AUTHOR_MARKER))return {state:null,reason:'已加载作者脚本。请把主开场第一行改为 <UniversalOpeningSelector/>，把原主开场移到备用开场第一条，保存角色卡后新建聊天。'};
  if(greetings!=null&&!Array.isArray(greetings))return {state:null,reason:'角色卡备用开场格式异常，请检查角色卡。'};
  if(typeof helper?.getChatMessages!=='function')return {state:null,pending:true,reason:'已识别角色卡设置，但酒馆助手消息接口尚未就绪。请检查酒馆助手是否启用。'};
  let message,last;
  try{message=helper.getChatMessages(0,{include_swipes:true})?.[0];last=helper.getLastMessageId?.()}catch{return {state:null,pending:true,reason:'读取首条消息失败。请保存角色卡并新建聊天。'}}
  // Fresh single-greeting chats may omit swipe metadata until another opening
  // exists. The current message still has to be the explicit author entry.
  if(Number(last??0)>0||Number(message?.swipe_id??0)!==0)return {state:null,reason:null};
  const entryMessage=Array.isArray(message?.swipes)&&message.swipes.length
    ?message.swipes[0]:message?.message;
  if(message?.role!=='assistant'||!String(entryMessage||'').trimStart().startsWith(AUTHOR_MARKER))
    return {state:null,pending:!message||(message.role==='assistant'&&!String(entryMessage??'').trim()),reason:'角色卡标记已准备好，但当前首条消息不是选择页。请保存角色卡并新建聊天。'};
  return {state:{characterId:context.characterId,avatar:card.avatar,entries:greetings||[]},reason:null};
}

export function readAuthorState(context,helper){return inspectAuthorState(context,helper).state}

export function authorHtml(count){
  // Existing saved card settings take precedence over this initial seed.
  const seed={version:1,title:'选择故事的起点',subtitle:'选择一个开场，故事将从那里继续。',theme:'archive',entries:[],music:{enabled:false,title:'',audio:'',lyrics:''}};
  return buildAuthorHtml(seed,count);
}

export function mountAuthorSelector(startDocument=document,helperApi,{showSetupHints=false,backgroundService=null}={}){
  let doc=startDocument,win=doc.defaultView;
  try{for(let i=0;i<8&&win?.parent&&win.parent!==win;i++){void win.parent.document;win=win.parent;doc=win.document}}catch{}
  doc.__uosAuthor?.close?.();
  // Replacing a script must recover the original message from any older frame.
  for(const stale of doc.querySelectorAll('iframe[data-uos-author-frame]')){
    const container=stale.parentElement,contents=stale.previousElementSibling;
    if(container&&contents?.matches('div[hidden][data-uos-original]')){
      while(contents.firstChild)container.insertBefore(contents.firstChild,contents);
      contents.remove();
    }
    stale.remove();
  }
  const host=doc.defaultView||globalThis,helper=helperApi||host.TavernHelper||host;
  // Tavern replaces .mes_text (or just its contents) after rendering a new chat.
  // Keep the live document outside that rewrite target. The original is hidden
  // only while its sibling exists, so removal reveals the latest host text.
  const style=doc.createElement('style');
  style.textContent='#chat .mes iframe[data-uos-author-frame] + :is(.mes_text,.mes_text_container){display:none!important}';
  doc.head.append(style);
  let active=null,notice=null,updating=false,closed=false;
  function healthy(container){
    if(!active||!container||!container.isConnected)return false;
    const {frame,root}=active;
    return frame.isConnected&&frame.nextElementSibling===container&&root?.isConnected&&
      frame.contentDocument===root.ownerDocument&&root.dataset.uosMounted==='1'&&
      !!root.querySelector('.uos-masthead')&&!!root.querySelector('[data-grid]');
  }
  function hasAuthorMarker(){
    try{const context=host.SillyTavern?.getContext?.();const c=context?.characters?.[context?.characterId];const d=c?.data||c;return String(d?.first_mes??c?.first_mes??'').trimStart().startsWith(AUTHOR_MARKER)}catch{return false}
  }
  function closeNotice(){notice?.remove();notice=null}
  function showNotice(container,message){
    if(notice?.parentElement===container&&notice.dataset.message===message)return;
    closeNotice();
    notice=doc.createElement('div');notice.dataset.uosAuthorHint='';notice.setAttribute('role','status');
    notice.dataset.message=message;
    notice.style.cssText='display:flex;align-items:center;gap:12px;position:relative!important;z-index:10!important;pointer-events:auto!important;margin:12px 0;padding:10px 14px;border:1px solid #c99d67;border-radius:10px;background:#17252d;color:#f4ecda;font:13px/1.6 system-ui,sans-serif;white-space:pre-wrap';
    const art=doc.createElement('span');art.setAttribute('aria-hidden','true');art.style.cssText=`display:block;flex:none;width:52px;height:52px;background:url("${message.includes('备用开场为空')?EMPTY_OPENING_ART:DIAGNOSTICS_ART}") center/contain no-repeat;filter:drop-shadow(0 2px 5px #0007)`;
    const copy=doc.createElement('span');copy.textContent=message;notice.append(art,copy);container.prepend(notice);
  }
  function closeFrame(){
    if(!active)return;
    const {frame,root,resize}=active;active=null;
    resize?.disconnect();
    // A detached iframe no longer exposes contentDocument. Dispose the
    // original root anyway, including listeners and any open settings sheet.
    try{root?.__uosDispose?.()}catch(error){console.warn('[Aliceneko Opening Selector] 清理旧选择页失败',error)}
    frame.remove();
  }
  function scan(){
    if(closed||updating)return;updating=true;
    try{
      menu.scan();
      const context=host.SillyTavern?.getContext?.();
      const {state,reason,pending}=inspectAuthorState(context,helper);
      const first=doc.querySelector('#chat .mes[mesid="0"],#chat .mes[data-mesid="0"]');
      const container=first?.querySelector('.mes_text')||first?.querySelector('.mes_text_container');
      // A host rerender may clone the markup, but never the iframe document.
      for(const copy of first?.querySelectorAll('iframe[data-uos-author-frame]')||[]){
        if(copy!==active?.frame)copy.remove();
      }
      const sameChat=active&&active.chatId===context?.chatId&&active.characterId===context?.characterId&&
        active.avatar===context?.characters?.[context.characterId]?.avatar;
      // An incomplete helper snapshot must not discard an already validated
      // page or its draft. An explicit swipe, new message or chat change wins.
      if(pending&&sameChat&&healthy(container)&&!(context.chat?.length>1)){
        active.pendingSince??=Date.now();
        if(Date.now()-active.pendingSince<2600)return;
      }
      if(!state||!container){closeFrame();if(showSetupHints&&reason&&container&&hasAuthorMarker())showNotice(container,reason);else closeNotice();return}
      closeNotice();
      if(sameChat&&active.count===state.entries.length&&healthy(container)){
        active.pendingSince=null;
        return;
      }
      closeFrame();
      const frame=doc.createElement('iframe');frame.title='红豆粉开场白选择器';frame.dataset.uosAuthorFrame='';
      // Some chat themes disable pointer events on message iframes. Without
      // an explicit override the UI remains visible, but every button is inert.
      frame.style.cssText='display:block!important;position:relative!important;z-index:10!important;pointer-events:auto!important;width:100%;height:460px;border:0;background:transparent!important;color-scheme:only light!important;overflow:hidden';
      container.before(frame);
      active={frame,avatar:state.avatar,characterId:state.characterId,chatId:context.chatId,count:state.entries.length};
      const frameDoc=frame.contentDocument;
      if(!frameDoc)throw Error('选择页 iframe 无法访问');
      frameDoc.open();frameDoc.write(authorHtml(state.entries.length));frameDoc.close();
      const root=frameDoc.querySelector('[data-uos]');active.root=root;root.__uosHostDocument=doc;
      if(!mountInDocument(frameDoc,helper,{backgroundService}))throw Error('选择页未挂载');
      // Measure content, not document.scrollHeight: the latter is at least the
      // current iframe viewport and cannot shrink after filtering/collapsing.
      const fitFrame=()=>{
        if(!frame.isConnected)return;
        const height=Math.ceil(root.getBoundingClientRect().height);
        frame.style.height=`${Math.max(420,height)}px`;
      };
      fitFrame();
      if(host.ResizeObserver){const resize=new host.ResizeObserver(fitFrame);resize.observe(root);active.resize=resize;}
    }catch(error){closeFrame();console.warn('[Aliceneko Opening Selector] 作者选择页加载失败',error)}
    finally{updating=false}
  }
  const menu=createAuthorMenu({doc,host,helper,getContext:()=>host.SillyTavern?.getContext?.(),authorHtml,mount:mountInDocument,backgroundService,afterMigration:()=>scan(),
    getExistingRoot:()=>{
      const context=host.SillyTavern?.getContext?.();
      return active&&active.characterId===context?.characterId&&active.avatar===context?.characters?.[context.characterId]?.avatar&&
        active.chatId===context.chatId&&healthy(active.frame.nextElementSibling)?active.root:null;
    }});
  const observer=new host.MutationObserver(scan);if(doc.body)observer.observe(doc.body,{childList:true,subtree:true});
  const timer=host.setInterval(scan,1300),runnerWindow=startDocument.defaultView;
  const api={version:AUTHOR_VERSION,scan,open:menu.open,prepareForUpdate:async()=>{if(!(await active?.frame.contentDocument?.querySelector('[data-uos]')?.__uosPrepareForUpdate?.()??true))return false;return menu.prepareForUpdate()},close:()=>{if(closed)return;closed=true;observer.disconnect();style.remove();host.clearInterval(timer);runnerWindow?.removeEventListener?.('pagehide',onPageHide);menu.close();closeFrame();closeNotice();if(doc.__uosAuthor===api)delete doc.__uosAuthor}};
  const onPageHide=()=>{if(doc.__uosAuthor===api)api.close()};doc.__uosAuthor=api;
  if(runnerWindow!==host)runnerWindow?.addEventListener?.('pagehide',onPageHide,{once:true});
  scan();return api;
}
