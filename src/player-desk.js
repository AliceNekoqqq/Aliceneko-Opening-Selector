import {action,icon,banner,setBanner,paintSettings} from './settings-ui.js';
import {THEMES} from './themes.js';
import {THEME_BACKGROUND_IMAGES} from './theme-backgrounds.js';
import {OPENING_LAYOUTS,applyOpeningCover} from './opening-presentation.js';

function segments(el,select,items,caption){
  const group=el('div','sw-segments');
  group.setAttribute('role','group');group.setAttribute('aria-label',caption);
  const sync=()=>items.forEach(([id],i)=>group.children[i].setAttribute('aria-pressed',String(id===select.value)));
  for(const [id,name] of items){
    const b=action(el,name,'',()=>{select.value=id;select.onchange();sync()});
    b.dataset.value=id;group.append(b);
  }
  sync();return {group,sync};
}

// Keep the original inputs as the single source of truth for dirty checking, storage and rollback.
function entryEditor({el,settings,status:optionsStatus,editFields,labelInputs,edits,saveCardEdits,saveEdits,saveLocalDraft,changes,resolve,authorEntries}){
  const editor=el('section','sw-entry-edit'),selector=el('select'),preview=el('div','sw-list-sample');
  selector.setAttribute('aria-label','选择要修正的开场');
  const note=el('div','sw-note','默认只保存在本机，不修改开场正文。');note.prepend(icon(el,'lock'));
  const editing=el('div','sw-caption');
  editing.style.flexWrap='wrap';
  for(const [topic,text] of [['playerEdits','标题与人物'],['labels','开场标签']]){
    const help=settings.querySelector('[data-module-help-topic="'+topic+'"]');
    if(help){
      const group=el('div','',text);
      group.style.cssText='position:relative;min-height:44px;display:flex;align-items:center;padding-right:44px';
      group.append(help);editing.append(group);
    }
  }
  if(!editing.children.length)editing.textContent='正在编辑';
  editor.append(note,editing,selector,edits,el('div','sw-caption','列表效果'),preview);
  const boxes=editFields.map(({titleInput,namesInput,entry,candidates},i)=>{
    selector.append(el('option'));
    const box=titleInput.parentElement.parentElement;
    box.classList.add('sw-edit-box');
    box.querySelector('strong').hidden=true;
    const label=labelInputs[i].parentElement;label.querySelector('span').textContent='开场标签 · 仅本机';
    const title=titleInput.parentElement,names=namesInput.parentElement;
    const restore=action(el,'恢复默认','flip',()=>{titleInput.value='';refresh()},'sw-link');
    // Keep a separate undo value per opening, only for this draft.
    const field=editFields[i];
    namesInput.addEventListener('input',()=>{delete field.beforeHide});
    const hide=action(el,'隐藏人物','hide',()=>{
      if(namesInput.value.trim()==='无'){
        namesInput.value=field.beforeHide??'';
        delete field.beforeHide;
      }else{
        field.beforeHide=namesInput.value;
        namesInput.value='无';
      }
      refresh();
    },'sw-link');
    title.querySelector('span').textContent='显示标题';names.querySelector('span').textContent='登场人物';
    title.before(restore);names.before(hide);
    titleInput.placeholder=authorEntries[entry.index]?.title||entry.title;
    const chips=el('div','sw-chips');candidates.before(chips);
    box.append(label);
    return {box,hide,entry,titleInput,namesInput,chips};
  });
  function refresh(){
    const index=selector.selectedIndex;
    for(const [i,row] of boxes.entries()){
      const {box,entry,titleInput,namesInput,hide,chips}=row;
      box.hidden=i!==index;
      selector.options[i].textContent=String(i+1).padStart(2,'0')+'  ·  '+(titleInput.value.trim()||titleInput.placeholder);
      if(i!==index)continue;
      const item=resolve(entry),tag=labelInputs[i].value.trim()||entry.label;
      hide.querySelector('span').textContent=namesInput.value.trim()==='无'?'恢复人物':'隐藏人物';
      chips.replaceChildren();
      for(const name of item.names){
        const remove=action(el,name,'close',()=>{
          namesInput.value=item.names.filter(v=>v!==name).join('、')||'无';refresh();
        },'sw-chip');
        remove.setAttribute('aria-label','移除人物 '+name);chips.append(remove);
      }
      const art=el('div','sw-thumb'),copy=el('div','sw-copy');
      const author=authorEntries[entry.index];
      applyOpeningCover(art,author,entry.body,entry.index,edits.ownerDocument.defaultView,{shade:author?.coverStyle!=='poster'});
      copy.append(el('small','',tag),el('strong','',item.title),el('small','',item.names.join('、')));
      preview.replaceChildren(art,copy);
    }
  }
  selector.onchange=refresh;
  edits.addEventListener('input',refresh);edits.addEventListener('click',refresh);
  edits.classList.add('sw-edits');
  const bar=el('div','sw-local-bar'),more=el('details','sw-author-actions');
  more.append(el('summary','','•••  作者操作'),el('p','','写入全部修正的标题和人物。标签只保存在本机。'),saveCardEdits);
  saveEdits.textContent='保存到本机';saveEdits.classList.add('sw-primary');
  saveEdits.onclick=()=>{
    const groups=changes().filter(key=>key==='edits'||key==='labels');
    if(!groups.length)optionsStatus.textContent='暂无修改。';
    else if(saveLocalDraft(groups))refresh();
  };
  bar.append(more,saveEdits);editor.append(bar);
  return {editor,refresh};
}

export function installPlayerDesk(options){
  const {el,panel,settings,button,themeSelect,layoutSelect,floatingStyleSelect,brandVisibility,
    blindBox,blindToggle,exclusion,personSettings,edits,updateSettings,status,confirmClose,cardTitle}=options;
  const original=button.onclick;
  let show;
  button.onclick=()=>{
    if(!show)show=build();
    original();show();
  };
  function build(){
    const head= settings.querySelector('[data-module-help-heading="playerSettings"]');
    const view=panel.ownerDocument.defaultView,wide=view.matchMedia('(min-width:880px)');
    const nav=el('nav','sw-nav'),main=el('div','sw-main'),home=el('section','sw-home');
    const notice=el('div','sw-feedback');notice.setAttribute('role','status');
    const appearance=el('section','sw-appearance'),identity=el('section','sw-identity');
    const pool=el('section','sw-pool'),rules=el('section','sw-rules');
    const jump=el('div','sw-jumps');
    for(const group of [exclusion,personSettings]){
      const author=Array.from(group.children).find(n=>n.tagName==='BUTTON'&&n.textContent.includes('保存到角色卡'));
      if(author){
        const advanced=el('details','sw-author-actions');
        advanced.append(el('summary','','•••  作者操作'),el('p','','将本组识别规则写入角色卡。'),author);group.append(advanced);
      }
    }
    const hero=banner(el,()=>go('theme')),rail=banner(el,()=>go('theme'));
    const title=el('h3','sw-title'),heading=head.querySelector('h3');
    const back=action(el,'','back',()=>go('home'),'sw-back');back.setAttribute('aria-label','返回玩家设置');
    const exit=action(el,'','close',async()=>{
      if(!await confirmClose())return;
      settings.hidden=true;button.setAttribute('aria-expanded','false');button.focus();
    },'sw-exit');exit.setAttribute('aria-label','关闭玩家设置');
    head.classList.add('sw-head');head.prepend(back);head.append(exit);
    const editor=entryEditor(options);
    const pages={home,theme:appearance,identity,pool,edits:editor.editor,rules,updates:updateSettings};
    const links=[['theme','界面外观','palette'],['identity','悬浮窗与标识','tune'],['pool','卡池与抽卡','box'],['edits','修正开场显示','edit'],['rules','识别规则','person'],['updates','版本与更新','update']];
    const row=(id,name,key,detail='')=>{
      const b=action(el,name,key,()=>go(id),'sw-row');b.dataset.section=id;
      if(detail)b.append(el('small','',detail));
      b.append(icon(el,'go'));return b;
    };
    nav.append(rail);
    links.forEach(([id,name,key],i)=>{
      if(i===0||i===3||i===5)nav.append(el('h4','sw-caption',i===0?'显示与操作':i===3?'开场内容':'插件'));
      nav.append(row(id,name,key));
    });
    const layout=segments(el,layoutSelect,OPENING_LAYOUTS,'开场版式');
    const floating=segments(el,floatingStyleSelect,[['simple','简洁版'],['mascot','看板娘版']],'悬浮窗样式');
    const layoutBox=el('section','sw-layout'),themeGrid=el('div','sw-themes'),sample=el('div','sw-theme-sample');
    sample.append(el('small','','效果预览'),el('strong','',cardTitle));
    const themeHead=el('div','sw-caption','选择主题');
    let expanded=false;
    const all=action(el,'','',()=>{expanded=!expanded;syncTheme()},'sw-link');
    themeHead.append(all);layoutBox.append(el('div','sw-caption','开场版式'),layout.group);
    const switches=el('div','sw-switches');
    switches.append(el('div','sw-caption','悬浮窗样式'),floating.group,brandVisibility,blindToggle);
    const appearanceTitle=el('div','sw-caption','界面外观');
    appearanceTitle.append(el('small','','本机偏好'));
    const help=settings.querySelector('[data-module-help-topic="appearance"]');
    if(help){
      const holder=switches.querySelector('.sw-caption');
      holder.style.cssText='position:relative;min-height:44px;padding-right:44px';
      holder.append(help);
    }
    const poolButton=action(el,'设置卡池与抽卡范围','box',()=>blindBox.openRange(poolButton),'sw-primary');
    pool.append(el('p','','卡池与抽卡设置按角色保存在本机。'),poolButton);
    const poolLink=row('pool','卡池与抽卡','box','设置抽取范围');
    function syncPool(){poolLink.hidden=!blindBox.enabled();poolButton.hidden=!blindBox.enabled()}
    blindToggle.addEventListener('change',syncPool);
    jump.append(el('h4','sw-caption','开场与偏好'),row('edits','修正开场显示','edit','标题、人物、标签'),
      row('rules','识别规则','person','字段与别名'),poolLink,row('updates','版本与更新','update',options.version));
    home.append(hero,appearanceTitle,jump);appearance.append(sample,themeHead,themeGrid);
    rules.append(exclusion,personSettings);
    main.append(title,...Object.values(pages));
    settings.classList.add('sw-work','sw-player');
    settings.replaceChildren(head,nav,main,notice);
    const themeButtons=THEMES.map(([id,name])=>{
      const b=action(el,name,'',()=>{
        themeSelect.value=id;themeSelect.onchange();syncTheme();
      },'sw-theme');
      b.dataset.swatch=id;
      b.style.setProperty('--sw-image','url("'+THEME_BACKGROUND_IMAGES[id]+'")');
      b.append(icon(el,'check'));themeGrid.append(b);return b;
    });
    function syncTheme(){
      const id=themeSelect.value,name=THEMES.find(item=>item[0]===id)?.[1];
      paintSettings(settings,id);
      setBanner(hero,id,'切换主题  /  '+THEMES.length+' 套',name);
      setBanner(rail,id,'当前主题',name);
      sample.style.setProperty('--sw-image','url("'+THEME_BACKGROUND_IMAGES[id]+'")');
      all.textContent=expanded?'收起':'查看全部 '+THEMES.length+' 套';
      all.setAttribute('aria-expanded',String(expanded));
      const front=[...new Set([id,'school','ancient','noir','wasteland'])].slice(0,4);
      for(const b of themeButtons){
        const theme=b.dataset.swatch;
        b.setAttribute('aria-pressed',String(theme===id));b.hidden=!expanded&&!front.includes(theme);
        b.style.order=expanded?'':front.indexOf(theme);
      }
    }
    let active;
    function go(key){
      const desktop=wide.matches;
      if(desktop&&key==='home')key='theme';
      if(!desktop&&key==='identity')key='home';
      active=key;settings.dataset.section=key;
      const name=links.find(item=>item[0]===key)?.[1]||'玩家设置';
      for(const [id,node] of Object.entries(pages))node.hidden=id!==key;
      for(const b of nav.querySelectorAll('button[data-section]'))b.setAttribute('aria-pressed',String(key===b.dataset.section));
      heading.textContent=desktop?'玩家设置':name;title.textContent=name;
      back.hidden=desktop||key==='home';title.hidden=!desktop;
      if(desktop){appearance.append(layoutBox);identity.append(switches);pool.prepend(blindToggle)}
      else {jump.before(layoutBox,switches);switches.append(blindToggle)}
      if(key==='edits'){edits.open=true;editor.refresh()}
      if(key==='updates')updateSettings.open=true;
      if(key==='theme')syncTheme();
      main.scrollTop=0;notice.textContent='';
    }
    const resize=()=>go(active);
    wide.addEventListener('change',resize);
    const observer=new view.MutationObserver(()=>{if(!settings.hidden)notice.textContent=status.textContent});
    observer.observe(status,{childList:true,subtree:true,characterData:true});
    options.session.own(()=>{observer.disconnect();wide.removeEventListener('change',resize)});
    return ()=>{layout.sync();floating.sync();syncTheme();syncPool();go('home');exit.focus({preventScroll:true})};
  }
}
