import {action,banner,icon,paintSettings,searchBox,setBanner} from './settings-ui.js';
import {addSettingsFinder,pinAuthorPreviews} from './author-settings-layout.js';
import {THEMES} from './themes.js';
import {SETTINGS_CSS} from './settings-styles.js';

const groups=[
  ['页面外观',['cover','封面与标题','cover'],['colors','配色与字体','palette'],['layout','布局与卡片','grid'],['header','页眉与动效','spark']],
  ['开场与剧情',['edit','编辑开场','edit'],['order','调整顺序','sort'],['map','故事图谱','map'],['people','标题与人物识别','person']],
  ['配套内容与工具',['worldbooks','世界书预设','book'],['bgm','音乐与歌词','music'],['diagnostics','制卡检查','report'],['updates','插件更新','update']]
];

function organizeEntry(el,row){
  const dock=row.querySelector('.uos-preview-dock'),source=row.querySelector('.uos-source');
  const grid=el('div','sw-editor'),side=el('aside','sw-card-side'),form=el('div','sw-card-form');
  const tabs=el('nav','sw-segments sw-entry-tabs'),basic=el('div','sw-basic');
  const parts=[basic,...['.uos-cover-settings','.uos-poster-style-settings','.uos-entry-tags'].map(s=>row.querySelector(s))];
  const partsNames=['基本信息','封面取景','文字排版','分组标签'];
  function choose(index){
    parts.forEach((node,i)=>{
      node.hidden=i!==index;
      if(i>0)node.open=i===index;
      tabs.children[i].setAttribute('aria-pressed',String(i===index));
    });
  }
  for(const child of [...row.children]){
    if(child===dock||child.matches('summary')||parts.includes(child))continue;
    if(child.matches('.uos-help'))child.remove();
    else basic.append(child);
  }
  if(source)basic.append(source);
  partsNames.forEach((name,i)=>tabs.append(action(el,name,'',()=>choose(i))));
  const title=el('strong','sw-caption','实时预览');title.prepend(icon(el,'pin'));
  const adjust=action(el,'调整封面取景','arrow',()=>{choose(1);tabs.scrollIntoView({block:'nearest'})},'sw-link');
  side.append(title,dock,adjust);form.append(tabs,...parts);grid.append(side,form);row.append(grid);
  choose(0);
  return selector=>{const i=parts.findIndex(node=>node.matches(selector)||node.querySelector(selector));choose(Math.max(0,i))};
}

function openingMenu(el,list,picker,rows,draft,main){
  if(!rows.length)return;
  const tools=list.querySelector('.uos-opening-picker'),chooser=tools.querySelector('label');
  const menu=el('div','sw-picker'),{wrap,input}=searchBox(el,'搜索编号、标题或人物','查找开场');
  const fingerprint=({image,...fields})=>JSON.stringify(fields);
  const initial=draft.entries.map(entry=>({image:entry.image,text:fingerprint(entry)}));
  const options=el('div','sw-options');
  const pop=action(el,'','',()=>{input.value='';toggle(menu.hidden)},'sw-pop');
  pop.setAttribute('aria-label','切换开场');chooser.hidden=true;tools.prepend(pop);
  const heading=el('div','sw-caption','切换时保留草稿');
  heading.append(action(el,'返回编辑','back',()=>toggle(false),'sw-link'));
  menu.append(wrap,heading,options);tools.after(menu);
  function caption(){
    const i=picker.current,entry=draft.entries[i];
    pop.replaceChildren(el('b','',String(i+1).padStart(2,'0')),el('span','',entry.title||'未命名开场'),icon(el,'down'));
  }
  function render(){
    const term=input.value.trim().toLowerCase();
    options.replaceChildren();
    rows.forEach((row,i)=>{
      const entry=draft.entries[i],num=String(i+1).padStart(2,'0');
      if(term&&![num,entry.title,entry.names].join(' ').toLowerCase().includes(term))return;
      const b=action(el,'','',()=>{picker.pick(i);toggle(false);main.scrollTop=0},'sw-pick');
      b.setAttribute('aria-pressed',String(picker.current===i));
      const thumb=el('span','sw-thumb'),copy=el('span','sw-copy');
      const cover=row.querySelector('.uos-card-preview .uos-cover');
      thumb.style.backgroundImage=cover.style.backgroundImage||'var(--uos-default-cover-1)';
      thumb.style.backgroundPosition=cover.style.backgroundPosition||'center';
      copy.append(el('strong','',entry.title||'未命名开场'),el('small','',entry.names||'未指定人物'));
      b.append(el('small','',num),thumb,copy);
      if(initial[i].image!==entry.image||initial[i].text!==fingerprint(entry))b.append(el('small','sw-badge','已修改'));
      b.append(icon(el,picker.current===i?'check':'go'));options.append(b);
    });
    if(!options.children.length)options.append(el('p','uos-help','没有匹配的开场'));
  }
  function toggle(open){
    menu.hidden=!open;list.dataset.picking=String(open);pop.setAttribute('aria-expanded',String(open));
    if(open){render();input.focus()}else pop.focus({preventScroll:true});
  }
  input.oninput=render;
  menu.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();toggle(false)}};
  menu.hidden=true;caption();
  const refresh=picker.refresh;
  picker.refresh=()=>{refresh();caption()};
  for(const b of tools.querySelectorAll('button:not(.sw-pop)'))b.addEventListener('click',()=>{caption();if(!menu.hidden)toggle(false)});
  return ()=>{if(!menu.hidden)toggle(false)};
}

export function createAuthorDesk({el,sheet,views,selectPage,rows,list,picker,draft,preview,recognition,dirty}){
  const doc=sheet.ownerDocument,view=doc.defaultView;
  const style=el('style','',SETTINGS_CSS);doc.head.append(style);
  sheet.classList.add('sw-work','sw-author');paintSettings(sheet,sheet.dataset.theme);
  const nav=el('nav','sw-nav'),main=el('div','sw-main'),title=el('h3','sw-title');
  const head=sheet.querySelector('.uos-sheet-head'),heading=head.querySelector('h2');
  const close=head.querySelector('[data-close]'),save=sheet.querySelector('.uos-settings-savebar');
  const panels=[...sheet.querySelectorAll('[data-tab-panel]')],tabs=sheet.querySelector('.uos-tabs');
  const back=action(el,'','back',()=>go('home'),'sw-back');back.setAttribute('aria-label','返回设置目录');
  head.prepend(back);close.setAttribute('aria-label','关闭');close.replaceChildren(icon(el,'close'));
  const card=el('span','sw-doc-title',draft.title),theme=THEMES.find(([id])=>id===sheet.dataset.theme)?.[1];
  heading.after(card);
  const pages=new Map(),buttons=new Map();
  const hero=banner(el,()=>go('preview'));
  nav.append(hero);nav.setAttribute('aria-label','作者设置目录');
  const sample=sheet.querySelector('.uos-palette-sample'),mini=el('div','sw-mini');
  const art=el('div','sw-mini-art'),sampleTitle=el('strong'),description=el('span'),names=el('span','sw-cast');
  sample.replaceChildren(art,sampleTitle,description,names);
  const full=action(el,'整页预览','eye',()=>go('preview'),'sw-link');
  const sampleHead=el('div','sw-caption','实时预览');sampleHead.append(full);sample.before(mini);mini.append(sampleHead,sample);
  const colors=sheet.querySelector('[data-design-group=colors]');
  colors.append(action(el,'封面配色单独设置','cover',()=>go('cover','.uos-cover-colors'),'sw-link'));
  for(const [i,[group,...items]] of groups.entries()){
    const label=el('h4','sw-caption',group),block=el('div','sw-group sw-group-'+i);
    if(i===0)label.append(el('span','',theme));
    for(const [key,name,symbol] of items){
      pages.set(key,name);
      const b=action(el,name,symbol,()=>go(key),'sw-row');buttons.set(key,b);
      if(!i)b.dataset.pagePart=key;
      b.dataset.route=key;b.setAttribute('aria-label',name);
      if(key==='edit')b.append(el('small','',rows.length+' 条'));
      b.append(icon(el,'go'));block.append(b);
    }
    nav.append(label,block);
  }
  pages.set('preview','整页预览');
  const editTabs=rows.map(row=>organizeEntry(el,row)),dismiss=openingMenu(el,list,picker,rows,draft,main);
  const previewButton=action(el,'整页预览','eye',()=>go('preview'),'sw-preview-button');
  const state=el('span','sw-state');
  save.prepend(state,previewButton);
  const message=save.querySelector('[data-save-state]');message.textContent='';
  main.append(title,...panels);save.before(nav,main);
  const clear=addSettingsFinder({el,side:nav,go,picker,rows,design:draft.design});
  const media=view.matchMedia('(min-width:880px)');
  let current='',last=rows.length?'edit':'cover',timer;
  function refresh(){
    card.textContent=draft.title;
    setBanner(hero,sheet.dataset.theme,'整页预览   /   '+rows.length+' 个开场',draft.title||'选择故事的起点');
    const changed=dirty();state.textContent=changed?'有未保存的修改':'已同步';state.dataset.dirty=String(changed);
    const entry=draft.entries[picker.current];
    sampleTitle.textContent=entry?.title||'开场标题';description.textContent=entry?.description||'开场简介与文字效果';
    names.textContent=entry?.names?'登场人物 · '+entry.names:'页面强调色示例';
    art.style.backgroundImage=rows[picker.current]?.querySelector('.uos-card-preview .uos-cover')?.style.backgroundImage||'var(--sw-image)';
    art.style.setProperty('--sw-image',hero.style.getPropertyValue('--sw-image'));
  }
  function schedule(e){
    if(e.target.closest('.uos-settings-finder,.sw-picker'))return;
    view.clearTimeout(timer);timer=view.setTimeout(refresh,140);
  }
  const events=['input','change','click'];
  for(const name of events)sheet.addEventListener(name,schedule);
  function go(key,selector){
    clear();dismiss?.();
    if(key==='home'&&media.matches)key=last;
    if(key!=='home')last=key;
    current=key;sheet.dataset.route=key;
    const name=pages.get(key)||'作者设置';
    heading.textContent=media.matches?'作者设置':name;title.textContent=name;
    buttons.forEach((b,id)=>b.setAttribute('aria-pressed',String(key===id)));
    if(key==='home'){nav.scrollTop=0;refresh();return}
    const part=['cover','colors','layout','header'].includes(key);
    const tab=['worldbooks','bgm','diagnostics','updates'].includes(key)?key:'openings';
    tabs.querySelector('[data-tab="'+tab+'"]').click();
    if(tab==='openings')views.select(part?'page':key);
    if(part)selectPage(key);
    if(key==='people')recognition.open=true;
    if(key==='preview'){preview.open=true;refresh()}
    else if(preview.open)preview.open=false;
    if(key==='colors')refresh();
    main.scrollTop=0;
    if(!selector)return;
    if(key==='edit')editTabs[picker.current]?.(selector);
    const scope=key==='edit'?rows[picker.current]:main;
    const target=scope?.querySelector(selector);
    if(!target)return;
    for(let node=target;node&&node!==main;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
    view.requestAnimationFrame(()=>{
      if(key!==current||!sheet.isConnected||!target.offsetHeight)return;
      const pinned=target.closest('.uos-studio,.uos-settings-entry')?.querySelector('.uos-preview-dock');
      const offset=pinned&&(!pinned.closest('.sw-card-side')||view.innerWidth<980)?pinned.offsetHeight:0;
      main.scrollTop+=target.getBoundingClientRect().top-main.getBoundingClientRect().top-offset-55;
      if(!view.matchMedia('(prefers-reduced-motion:reduce)').matches)
        target.animate?.([{outline:'2px solid var(--sw-key)'},{outline:'2px solid transparent'}],{duration:1400});
    });
  }
  const resize=()=>go(current);
  media.addEventListener('change',resize);
  go(media.matches?last:'home');refresh();
  const unpin=pinAuthorPreviews(sheet);
  return ()=>{
    view.clearTimeout(timer);unpin();media.removeEventListener('change',resize);
    for(const name of events)sheet.removeEventListener(name,schedule);
    save.before(...panels);[nav,main,card,back,state,previewButton,style].forEach(n=>n.remove());
    sheet.classList.remove('sw-work','sw-author');heading.textContent='作者设置';
  };
}
