// Keep every editor mounted so changing views never clears pending fields.
export function createSettingsViews({el,fields,views,initial}){
  const nav=el('nav','uos-settings-views');nav.setAttribute('aria-label','开场白设置分区');const buttons=new Map();
  function select(id){for(const view of views){const active=view.id===id;if(active)view.onShow?.();for(const node of view.nodes)node.hidden=!active;buttons.get(view.id).setAttribute('aria-pressed',String(active))}}
  for(const view of views){const button=el('button','uos-icon',view.label);button.type='button';button.onclick=()=>select(view.id);buttons.set(view.id,button);nav.append(button)}
  fields.prepend(nav);select(initial||views[0].id);return {select};
}
export function createOpeningPicker({el,container,rows,getEntries}){
  const tools=el('div','uos-opening-picker'),field=el('label'),caption=el('span','','正在编辑'),select=el('select'),previous=el('button','uos-icon','←'),next=el('button','uos-icon','→');
  select.setAttribute('aria-label','选择要编辑的开场');previous.type=next.type='button';previous.setAttribute('aria-label','编辑上一条开场');next.setAttribute('aria-label','编辑下一条开场');field.append(caption,select);tools.append(field,previous,next);
  let current=0;const options=rows.map((_,i)=>{const option=el('option');option.value=String(i);select.append(option);return option});
  function refresh(){const entries=getEntries();options.forEach((option,i)=>option.textContent=`${String(i+1).padStart(2,'0')} · ${entries[i]?.title||'未命名开场'}`);select.value=String(current);previous.disabled=current===0;next.disabled=current===rows.length-1;rows.forEach((row,i)=>{row.hidden=i!==current;row.open=i===current})}
  select.onchange=()=>{current=Number(select.value);refresh()};previous.onclick=()=>{if(current>0){current--;refresh()}};next.onclick=()=>{if(current<rows.length-1){current++;refresh()}};
  if(rows.length)container.prepend(tools);else container.append(el('p','uos-help','还没有备用开场，可返回首页生成第一条，或在酒馆角色编辑器中添加。'));
  refresh();return {refresh};
}

// Keep the sheet as the only scroll surface. Fit each preview at its natural
// aspect ratio, including portrait covers, long titles and custom card heights.
export function pinAuthorPreviews(sheet){
  const view=sheet.ownerDocument.defaultView,head=sheet.querySelector('.uos-sheet-head');
  if(!view.ResizeObserver||!head)return ()=>{};
  const previews=sheet.querySelectorAll('.uos-preview-dock > .uos-studio-art,.uos-preview-dock > .uos-card-preview');
  function fit(node){
    if(!node.offsetHeight)return;
    const max=Math.max(70,Math.min(sheet.clientHeight*.34,sheet.clientHeight-head.offsetHeight-180));
    const scale=Math.min(1,max/node.offsetHeight);
    node.style.transform='scale('+scale+')';
    node.parentElement.style.height=Math.ceil(node.offsetHeight*scale)+'px';
  }
  function resize(){
    sheet.style.setProperty('--preview-top',head.offsetHeight+parseFloat(view.getComputedStyle(head).top)+'px');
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
  const cover=el('section'),sections=[
    ['cover','封面与标题','标题特效、背景图',cover],
    ['colors','配色与字体','页面颜色、字体',colors],
    ['layout','布局与卡片','手机布局、尺寸',layout],
    ['header','页眉与动效','标识、抽卡、动效',header],
  ];
  const menu=el('nav','uos-page-menu');
  menu.setAttribute('aria-label','页面与外观分区');
  function select(key){
    for(const [id,,,panel] of sections){
      panel.hidden=id!==key;
      menu.querySelector('[data-page-part="'+id+'"]').setAttribute('aria-pressed',String(id===key));
    }
  }
  // Group the image controls with the fixed cover preview.
  studio.querySelector('.uos-preview-dock').after(art);
  for(const child of [...page.children])if(!child.matches('h3'))cover.append(child);
  layout.append(cards);header.append(motion);
  colors.open=cards.open=motion.open=true;
  for(const [id,name,caption,panel] of sections){
    const button=el('button');button.type='button';button.dataset.pagePart=id;
    button.append(el('strong','',name),el('small','',caption));
    button.onclick=()=>select(id);menu.append(button);
    panel.dataset.pageSection=id;
    panel.classList.add('uos-page-section');
    page.append(panel);
  }
  page.querySelector('h3').after(menu);
  select('cover');
  return select;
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
  ['整页预览','手机 电脑 实时预览','page','cover','.uos-page-preview'],
  ['标题、简介与登场人物','卡片标注 人物 开场白','edit','','.uos-entry-info'],
  ['封面尺寸、图片与取景','图片 上传封面 裁切 整图卡片 自定义高度','edit','','.uos-cover-settings'],
  ['整图文字与排版','配色 颜色 字体 字号 字重 衬底 透明度','edit','','.uos-poster-style-settings'],
  ['分组与筛选标签','分类 过滤 标签','edit','','.uos-entry-tags'],
  ['人物识别','高级 世界书 识别 别名 排除','edit','','details.uos-settings-group'],
  ['调整顺序','排序 拖动 开场顺序','order'],
  ['故事图谱','关系图 节点 连线','map'],
  ['世界书预设','关联 条目','worldbooks'],
  ['背景音乐与歌词','音乐 bgm lrc 歌词','bgm'],
  ['制卡检查','检查 诊断','diagnostics'],
  ['检查更新','版本 自动更新','updates'],
];
export function addSettingsFinder({el,sheet,views,selectPage,hasEntries}){
  const area=el('div','uos-settings-finder'),input=el('input'),results=el('div','uos-find-results');
  input.type='search';input.placeholder='查找设置，如字号、透明度、抽卡';
  input.setAttribute('aria-label','查找设置');input.autocomplete='off';
  area.append(input,results);results.hidden=true;
  const welcome=sheet.querySelector(':scope > .uos-mascot-note .uos-mascot-note-copy');
  if(welcome)welcome.replaceChildren(area);
  else sheet.querySelector('.uos-tabs').before(area);
  function clear(){input.value='';results.replaceChildren();results.hidden=true}
  function jump(view,part,selector){
    clear();input.blur();
    const tab=['page','edit','map','order'].includes(view)?'openings':view;
    sheet.querySelector('[data-tab="'+tab+'"]').click();
    if(tab==='openings')views.select(view);
    if(part)selectPage(part);
    const panel=sheet.querySelector('[data-tab-panel="'+tab+'"]');
    const scope=view==='edit'&&selector!=='details.uos-settings-group'?panel.querySelector('.uos-settings-entry:not([hidden])'):panel;
    const target=selector?scope?.querySelector(selector):view==='order'||view==='map'?panel.querySelector('.uos-openings-settings > :not(nav):not([hidden])'):null;
    const node=target||panel;
    for(let p=node;p&&p!==panel;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
    const focus=node.tagName==='DETAILS'?node.querySelector('summary'):node;
    if(!focus.hasAttribute('tabindex')&&!focus.matches('button,input,summary,select'))focus.tabIndex=-1;
    focus.focus({preventScroll:true});
    const sticky=node.closest('.uos-settings-entry,.uos-studio')?.querySelector('.uos-preview-dock');
    const top=sheet.querySelector('.uos-sheet-head').offsetHeight+(sticky?.offsetHeight||0)+16;
    sheet.scrollTop+=focus.getBoundingClientRect().top-sheet.getBoundingClientRect().top-top;
    if(!sheet.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches)
      focus.animate?.([{outline:'2px solid var(--accent)'},{outline:'2px solid transparent'}],{duration:1400});
  }
  input.oninput=()=>{
    const words=input.value.toLowerCase().trim().split(/\s+/);
    results.replaceChildren();results.hidden=!words[0];if(results.hidden)return;
    for(const [title,tags,view,part,selector] of destinations){
      if(view==='edit'&&!hasEntries&&selector!=='details.uos-settings-group')continue;
      const scope=view==='page'?'页面与外观':view==='edit'?'编辑开场':'作者设置';
      if(!words.every(word=>(scope+title+' '+tags).toLowerCase().includes(word)))continue;
      const button=el('button');button.type='button';
      button.append(el('span','',title),el('small','',scope));
      button.onclick=()=>jump(view,part,selector);results.append(button);
    }
    if(!results.children.length)results.append(el('p','uos-help','没有找到，试试「配色」「封面」或「人物」。'));
  };
  input.onkeydown=event=>{
    if(event.isComposing)return;
    if(event.key==='Escape'&&input.value){event.stopPropagation();event.preventDefault();clear()}
    if(event.key==='Enter'){event.preventDefault();results.querySelector('button')?.click()}
  };
}
