import {action,icon,searchBox} from './settings-ui.js';
// Keep every editor mounted so changing views never clears pending fields.
export function createSettingsViews({el,fields,views,initial}){
  function select(id){
    for(const view of views){
      const active=view.id===id;
      for(const node of view.nodes)node.hidden=!active;
      if(active)view.onShow?.();
    }
  }
  select(initial||views[0].id);return {select};
}
export function createOpeningPicker({el,container,rows,getEntries}){
  const tools=el('div','uos-opening-picker'),field=el('label'),caption=el('span','','正在编辑'),select=el('select'),previous=el('button','uos-icon','←'),next=el('button','uos-icon','→');
  select.setAttribute('aria-label','选择要编辑的开场');previous.type=next.type='button';previous.setAttribute('aria-label','编辑上一条开场');next.setAttribute('aria-label','编辑下一条开场');field.append(caption,select);tools.append(field,previous,next);
  let current=0,notify;const options=rows.map((_,i)=>{const option=el('option');option.value=String(i);select.append(option);return option});
  function refresh(){const entries=getEntries();options.forEach((option,i)=>option.textContent=`${String(i+1).padStart(2,'0')} · ${entries[i]?.title||'未命名开场'}`);select.value=String(current);previous.disabled=current===0;next.disabled=current===rows.length-1;rows.forEach((row,i)=>{row.hidden=i!==current;row.open=i===current});notify?.()}
  select.onchange=()=>{current=Number(select.value);refresh()};previous.onclick=()=>{if(current>0){current--;refresh()}};next.onclick=()=>{if(current<rows.length-1){current++;refresh()}};
  if(rows.length)container.prepend(tools);else container.append(el('p','uos-help','还没有备用开场，可返回首页生成第一条，或在酒馆角色编辑器中添加。'));
  refresh();return {refresh,onRefresh(fn){notify=fn},get current(){return current},pick(index){current=index;refresh()}};
}

// Keep the sheet as the only scroll surface. Fit each preview at its natural
// aspect ratio, including portrait covers, long titles and custom card heights.
export function pinAuthorPreviews(sheet){
  const view=sheet.ownerDocument.defaultView,head=sheet.querySelector('.uos-sheet-head');
  if(!view.ResizeObserver||!head)return ()=>{};
  const previews=sheet.querySelectorAll('.uos-preview-dock > .uos-studio-art,.uos-preview-dock > .uos-card-preview');
  function fit(node){
    if(!node.offsetHeight)return;
    const side=node.closest('.sw-card-side')&&view.innerWidth>=980;
    const max=Math.max(70,Math.min(sheet.clientHeight*(side ? .62 : .3),sheet.clientHeight-head.offsetHeight-200));
    const scale=Math.min(1,max/node.offsetHeight);
    node.style.transform='scale('+scale+')';
    node.parentElement.style.height=Math.ceil(node.offsetHeight*scale)+'px';
  }
  function resize(){
    sheet.style.setProperty('--preview-top','0px');
    previews.forEach(fit);
  }
  const observer=new view.ResizeObserver(entries=>{
    if(entries.some(({target})=>target===sheet||target===head))resize();
    else entries.forEach(({target})=>fit(target));
  });
  observer.observe(sheet);observer.observe(head);previews.forEach(node=>observer.observe(node));resize();
  return ()=>observer.disconnect();
}

// Page sections remain mounted, including file controls, previews and draft values.
export function organizePageSettings({el,page,studio,layout,header,design}){
  const group=id=>design.querySelector('[data-design-group="'+id+'"]');
  const art=group('art'),motion=group('motion'),colors=group('colors'),cards=group('cards');
  const cover=el('section'),sections={cover,colors,layout,header};
  studio.querySelector('.uos-preview-dock').after(art);
  for(const child of [...page.children])if(!child.matches('h3'))cover.append(child);
  layout.append(cards);header.append(motion);
  colors.open=cards.open=motion.open=true;
  for(const [key,panel] of Object.entries(sections)){
    panel.dataset.pageSection=key;
    panel.classList.add('uos-page-section');page.append(panel);
  }
  return key=>{for(const [id,panel] of Object.entries(sections))panel.hidden=id!==key};
}

// Each search result names its scope. Index settings only, never the author's
// typed text, file names, or the bodies of openings.
const destinations=[
  ['页面标题与导语','封面 标题 文案 简介','page','cover','.uos-field'],
  ['封面配色','文字色 底衬色 强调色 颜色 色值 随主题','page','cover','.uos-cover-colors'],
  ['封面文字位置','靠上 靠下 偏下 标准 露出','page','cover','.uos-studio-range'],
  ['标题逐字特效','选字 星芒 描边 柔光 弧线 渐变','page','cover','.uos-studio-letters'],
  ['背景图片与底衬强度','上传横幅 垂直取景 页眉 透明度 渐变','page','cover','[data-design-group=art]'],
  ['页面配色与字体','配色、字体和卡片 主题 随主题 颜色 强调色 文字色 卡片底色 字体','page','colors','[data-design-group=colors]'],
  ['手机卡片布局','双列 海报 单列 宽幅 版式','page','layout','.uos-phone-layout'],
  ['桌面页面版式','画廊 目录 档案 列表','page','layout','.uos-layout-field'],
  ['卡片外观','卡片样式 圆角 列表卡片宽度 尺寸 不透明度 透明度 毛玻璃','page','layout','[data-design-group=cards]'],
  ['页眉显示','看板娘 logo 红豆粉 大标题','page','header','.uos-branding-options'],
  ['卡池与抽卡','盲盒 抽卡','page','header','.uos-blind-toggle'],
  ['前景动效','花瓣 萤火虫 密度 速度','page','header','[data-design-group=motion]'],
  ['整页预览','手机 电脑 实时预览','preview'],
  ['标题、简介与登场人物','卡片标注 人物 开场白','edit','','.uos-entry-info'],
  ['封面尺寸、图片与取景','图片 上传封面 裁切 整图卡片 自定义高度','edit','','.uos-cover-settings'],
  ['整图文字与排版','配色 颜色 字体 字号 字重 衬底 透明度','edit','','.uos-poster-style-settings'],
  ['分组与筛选标签','分类 过滤 标签','edit','','.uos-entry-tags'],
  ['标题与人物识别','高级 世界书 识别 别名 排除','people'],
  ['调整顺序','排序 拖动 开场顺序','order'],
  ['故事图谱','关系图 节点 连线 颜色 配色','map'],
  ['世界书预设','关联 条目','worldbooks'],
  ['背景音乐与歌词','音乐 bgm lrc 歌词','bgm'],
  ['制卡检查','检查 诊断','diagnostics'],
  ['检查更新','版本 自动更新','updates'],
];

export function addSettingsFinder({el,side,go,picker,rows,design}){
  const area=el('div','uos-settings-finder'),{wrap,input}=searchBox(el,'查找设置，如字号、颜色','查找设置');
  const results=el('div','uos-find-results');
  area.append(wrap,results);side.prepend(area);results.hidden=true;
  function clear(){input.value='';results.replaceChildren();results.hidden=true;side.removeAttribute('data-searching')}
  function find(){
    const words=input.value.toLowerCase().trim().split(/\s+/);
    if(!words[0])return clear();
    results.replaceChildren();results.hidden=false;side.dataset.searching='';
    for(const [title,tags,view,part,selector] of destinations){
      if(view==='edit'&&!rows.length)continue;
      const scope=view==='edit'?'开场 '+String(picker.current+1).padStart(2,'0'):
        part==='colors'?'页面':part==='cover'?'页首':view==='map'?'图谱':view==='page'?'页面与外观':'作者设置';
      if(!words.every(word=>(scope+' '+title+' '+tags).toLowerCase().includes(word)))continue;
      const name=view==='map'&&/颜色|配色/.test(input.value)?'节点与连线颜色':title;
      const b=action(el,name,'',()=>{clear();go(part||view,selector)},'sw-result');
      b.append(el('small','',scope),icon(el,'go'));
      if(part==='colors'||selector==='.uos-cover-colors'||selector==='.uos-poster-style-settings'){
        const dots=el('div','sw-dots');
        const keys=part==='colors'?['accent','text','surface']:selector==='.uos-cover-colors'?['coverShade','coverInk','coverAccent']:[];
        const swatches=part==='colors'?side.closest('.uos-sheet').querySelectorAll('.uos-color-line input'):
          keys.length?side.closest('.uos-sheet').querySelectorAll('.uos-cover-color input[type=color]'):
          rows[picker.current].querySelectorAll('.uos-poster-color-field input[type=color]:enabled');
        for(const sw of swatches){const dot=el('i');dot.style.backgroundColor=sw.value;dots.append(dot)}
        const n=keys.length?keys.filter(k=>design[k]).length:swatches.length;
        dots.append(el('span','',n?n+' 项自定义':'随主题'));b.append(dots);
      }
      results.append(b);
    }
    if(!results.children.length)results.append(el('p','uos-help','没有找到，试试「配色」「封面」或「人物」。'));
  }
  input.oninput=find;
  input.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'&&input.value){e.preventDefault();e.stopPropagation();clear()}
    if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
  };
  return clear;
}
