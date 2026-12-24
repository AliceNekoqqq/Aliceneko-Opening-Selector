import {arrange,bounds,routes} from './map-layout.js';
import {canvasStyle} from './map-style.js';
import {THEME_IDS} from './themes.js';
import {themeBackgroundCandidates} from './theme-backgrounds.js';

export function createCanvas({doc,map,openings,editable=false,changed=()=>{},preview,compact=false,theme='archive'}) {
  const host=doc.createElement('div');
  host.dataset.theme=THEME_IDS.includes(theme)?theme:'archive';
  host.setTheme=next=>{
    host.dataset.theme=THEME_IDS.includes(next)?next:'archive';
    syncThemeBackground();
  };
  const shadow=host.attachShadow({mode:'open'});
  const view=doc.defaultView;
  function element(tag,cls='',text='') {
    const el=doc.createElement(tag);
    el.className=cls;
    el.textContent=text;
    return el;
  }
  function button(title,action,cls='',description=title) {
    const el=element('button',cls,title);
    el.type='button';
    el.title=description;
    el.setAttribute('aria-label',description);
    el.onclick=action;
    return el;
  }
  function svg(tag,attrs,parent) {
    const el=doc.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    parent.append(el);
    return el;
  }
  const frame=element('div','frame'),bar=element('div','bar'),tools=element('div','tools');
  frame.classList.toggle('embedded',compact);
  const stage=element('div','stage'),world=element('div','world'),drawer=element('div','drawer');
  const backdrop=element('div','map-backdrop');
  backdrop.setAttribute('aria-hidden','true');
  let backdropTheme;
  function syncThemeBackground(){
    const theme=map.background?'':host.dataset.theme;
    if(theme===backdropTheme)return;
    backdropTheme=theme;
    backdrop.replaceChildren();
    const candidates=themeBackgroundCandidates(theme);
    if(!candidates.length)return;
    const image=element('img');
    image.alt='';
    image.loading='lazy';
    image.decoding='async';
    let source=0;
    image.onerror=()=>{
      if(image.parentNode!==backdrop)return;
      source+=1;
      if(source<candidates.length)image.src=candidates[source];
      else image.remove();
    };
    backdrop.append(image);
    image.src=candidates[source];
  }
  const footer=element('div','foot'),hint=element('span','hint'),zoom=element('span','zoom');
  const empty=element('div','empty','从「＋ 开场」或「＋ 节点」开始');
  const undo=[],redo=[];
  let editing=editable,selection=null,source=null,linking=false;
  let x=0,y=0,scale=1,fitted=true,gesture=null,firstFit=true;
  const pointers=new Map();
  const title=node=>node.title.trim()||openings.get(node.key)?.title||(node.key?'开场已变更':'未命名');
  const position=(el,p)=>{el.style.left=p.x+'px';el.style.top=p.y+'px'};
  function transform(){
    world.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    zoom.textContent=Math.round(scale*100)+'%';
  }
  function fit(){
    if(!stage.clientWidth||!stage.clientHeight)return;
    const b=bounds(map.nodes);
    scale=Math.min(1.18,stage.clientWidth/b.width,stage.clientHeight/b.height);
    x=stage.clientWidth/2-b.x*scale;
    y=stage.clientHeight/2-b.y*scale;
    fitted=true;firstFit=false;transform();
  }
  function local(e) {
    const rect=stage.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  const center=()=>({x:stage.clientWidth/2,y:stage.clientHeight/2});
  const point=p=>({x:(p.x-x)/scale,y:(p.y-y)/scale});
  function magnify(factor,at=center(),anchor=point(at)) {
    scale=Math.min(3,Math.max(Math.min(scale,0.12),scale*factor));
    x=at.x-anchor.x*scale;y=at.y-anchor.y*scale;
    fitted=false;transform();
  }
  function snapshot() {
    return {title:map.title,background:map.background,nodes:map.nodes.map(n=>({...n})),links:map.links.map(l=>({...l}))};
  }
  function remember(){
    undo.push(snapshot());
    if(undo.length>40)undo.shift();
    redo.length=0;
    historyState();
  }
  function historyState(){
    back.disabled=!undo.length;forward.disabled=!redo.length;
  }
  function restore(stack,other){
    if(!stack.length)return;
    other.push(snapshot());
    Object.assign(map,stack.pop());
    reset();fit();changed();historyState();
  }
  function close(){
    drawer.hidden=true;
    drawer.replaceChildren();
    selection=null;
  }
  function reset(){
    linking=false;source=null;close();paint();
  }
  function panel(name){
    drawer.replaceChildren();
    const head=element('div','row');
    head.append(element('strong','',name),button('✕',reset,'','关闭面板'));
    drawer.append(head);
    drawer.hidden=false;
  }
  function field(name,control){
    const label=element('label','',name);
    label.append(control);
    drawer.append(label);
    return control;
  }
  function textField(name,obj,key,placeholder=''){
    const box=element('input');
    box.maxLength=80;box.value=obj[key]||'';box.placeholder=placeholder;
    let started=false;
    box.oninput=()=>{
      if(!started)remember();
      started=true;obj[key]=box.value;paint();changed();
    };
    box.onblur=()=>{started=false};
    return field(name,box);
  }
  function choose(name,options,value,update){
    const box=element('select');
    for(const [k,v] of options){
      const opt=element('option','',v);opt.value=k;box.append(opt);
    }
    box.value=value;
    box.onchange=()=>{remember();update(box.value);paint();changed()};
    field(name,box);
  }
  function color(obj){
    const row=element('div','row'),box=element('input');
    box.type='color';box.value=obj.color||'#dfa969';
    box.setAttribute('aria-label','自选颜色');
    box.onchange=()=>{remember();obj.color=box.value;paint();changed()};
    row.append(box,button('随主题',()=>{remember();obj.color='';paint();changed()},'outline'));
    drawer.append(row);
  }
  let uploads=0;
  host.isUploading=()=>uploads>0;
  function picture(obj,key,name){
    const file=element('input');
    file.type='file';file.accept='image/png,image/jpeg,image/webp';
    const feedback=element('span','hint');
    file.onchange=async()=>{
      const input=file.files[0];
      if(!input)return;
      uploads++;
      file.disabled=true;
      try{
        const bitmap=await view.createImageBitmap(input);
        if(!drawer.contains(file)||!host.isConnected){bitmap.close();return}
        const canvas=element('canvas');
        const ratio=Math.min(1,(key==='image'?320:1440)/Math.max(bitmap.width,bitmap.height));
        canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
        canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
        canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
        bitmap.close();
        const data=canvas.toDataURL('image/webp',0.82);
        if(data.length>1400000)throw Error();
        remember();obj[key]=data;paint();changed();feedback.textContent='已载入';
      }catch{feedback.textContent='图片读取失败，请换一张较小的图片。'}
      finally{uploads--;file.disabled=false}
    };
    field(name,file);
    drawer.append(feedback,button('清除图片',()=>{remember();obj[key]='';file.value='';feedback.textContent='';paint();changed()}));
  }
  function remove(obj){
    const isNode=map.nodes.includes(obj);
    const remaining=isNode?map.links.filter(l=>l.from!==obj.id&&l.to!==obj.id):map.links.filter(l=>l!==obj);
    const prompt=isNode?'删除「'+title(obj)+'」以及 '+(map.links.length-remaining.length)+' 条连线？':'删除这条连线？';
    if(!view.confirm(prompt))return;
    remember();
    map.nodes=map.nodes.filter(n=>n!==obj);
    map.links=remaining;
    reset();changed();
  }
  function editNode(n,focus=false){
    selection=n;panel('编辑节点');
    const name=textField('标题',n,'title',openings.get(n.key)?.title||'输入名称');
    textField('标签',n,'tag','如：主角、NPC、支线');
    choose('样式',[['person','圆形头像'],['card','开场卡片'],['note','文字说明']],n.shape,v=>n.shape=v);
    const options=[['','仅说明 · 不跳转'],...[...openings].map(([key,item],i)=>[key,(i+1)+' · '+item.title])];
    if(n.key&&!openings.has(n.key))options.push([n.key,'原文已变更，请重新绑定']);
    choose('点击行为',options,n.key,v=>n.key=v);
    color(n);
    const extra=element('details');
    extra.append(element('summary','','自定义头像或封面'));
    drawer.append(extra);
    picture(n,'image','上传图片');
    while(extra.nextSibling)extra.append(extra.nextSibling);
    drawer.append(button('从这里连线',()=>{close();linking=true;source=n;paint()},'outline'),button('删除节点',()=>remove(n),'danger'));
    paint();
    if(focus)name.focus();
  }
  function editLink(link){
    selection=link;panel('编辑连线');
    const name=textField('关系或条件',link,'label','如：暗恋、接受邀请');
    choose('方向',[['one','单向 →'],['both','双向 ↔']],link.mutual?'both':'one',v=>link.mutual=v==='both');
    drawer.append(button('交换起点与终点',()=>{
      remember();[link.from,link.to]=[link.to,link.from];paint();changed();
    },'outline'));
    color(link);
    drawer.append(button('删除连线',()=>remove(link),'danger'));
    paint();name.focus();name.select();
  }
  function connect(from,to){
    if(!from||!to||from===to)return;
    remember();
    const link={from:from.id,to:to.id,label:'',mutual:false,color:''};
    map.links.push(link);source=null;linking=false;
    editLink(link);changed();
  }
  function addNodes(keys,at=point(center())){
    remember();close();linking=false;source=null;
    const ids=new Set(map.nodes.map(n=>n.id));
    let id=map.nodes.length+1;
    for(const key of keys){
      while(ids.has(String(id)))id++;
      const node={id:String(id++),title:'',tag:'',key,shape:key?'card':'person',color:'',image:'',x:Math.round(at.x),y:Math.round(at.y)};
      let step=0;
      while(map.nodes.some(n=>Math.abs(n.x-node.x)<176&&Math.abs(n.y-node.y)<108)){
        step++;
        node.x=Math.round(at.x)+(step%3)*206;
        node.y=Math.round(at.y)+Math.floor(step/3)*140;
      }
      map.nodes.push(node);
    }
    paint();fit();changed();
    if(keys.length===1)editNode(map.nodes.at(-1),true);
  }
  function picker(){
    reset();panel('添加开场');
    const search=element('input'),list=element('div'),selected=new Set();
    search.type='search';search.placeholder='搜索标题、人物或正文';
    const submit=button('添加所选',()=>addNodes([...selected]),'primary');
    submit.disabled=true;
    function filter(){
      list.replaceChildren();
      for(const [key,item] of openings){
        if(![item.title,item.names,item.body].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))continue;
        const line=element('label','pick'),check=element('input'),copy=element('span','pick-copy');
        check.type='checkbox';check.checked=selected.has(key);check.setAttribute('aria-label',`选择开场 ${item.title}`);
        check.onchange=()=>{
          if(check.checked)selected.add(key);else selected.delete(key);
          submit.disabled=!selected.size;submit.textContent='添加所选 · '+selected.size;
        };
        const heading=element('span','pick-heading');
        heading.append(element('span','pick-number',String(item.id??item.index+1).padStart(2,'0')),element('strong','',item.title||'未命名开场'));
        copy.append(heading);
        if(item.description)copy.append(element('span','pick-description',item.description));
        if(item.names)copy.append(element('span','pick-people','人物 · '+item.names));
        line.append(check,copy);list.append(line);
      }
      if(!list.children.length)list.textContent='没有匹配的开场';
    }
    search.oninput=filter;filter();drawer.append(search,submit,list);search.focus();
  }
  function inspect(node,target){
    const item=openings.get(node.key);
    if(linking){
      if(source)connect(source,node);
      else {source=node;paint()}
    }else if(editing)editNode(node);
    else if(item&&preview)preview(item,target);
    else {
      selection=node;paint();
      panel(item?item.title:title(node));
      drawer.append(element('div','body',item?.body||'仅说明 · '+(node.tag||title(node))));
    }
  }
  function paint(){
    world.replaceChildren();
    empty.hidden=map.nodes.length>0;
    stage.classList.toggle('edit',editing);
    stage.style.backgroundImage=map.background?'url("'+map.background+'")':'';
    stage.style.backgroundSize=map.background?'cover':'';
    syncThemeBackground();
    linkTool.setAttribute('aria-pressed',String(linking));
    hint.textContent=linking?(source?'选择终点':'选择起点，再选择终点'):editing?'拖动节点排版，拖动圆点连线 · 按钮缩放':'拖动画布浏览 · 按钮缩放 · 实线可预览 · 虚线仅说明';
    const lines=svg('svg',{'aria-hidden':'true'},world);
    const focus=source||selection;
    const related=new Set();
    const paths=routes(map.nodes,map.links);
    map.links.forEach((link,i)=>{
      const route=paths[i],color=link.color||'var(--tone)';
      const current=focus===link || (focus && (focus.id===link.from||focus.id===link.to));
      if(current){related.add(link.from);related.add(link.to)}
      const group=svg('g',{opacity:focus&&!current?0.2:1},lines);
      const marker=svg('marker',{id:'end'+i,orient:'auto-start-reverse',markerWidth:7,markerHeight:7,refX:6,refY:3.5},group);
      svg('path',{d:'M0 0 L7 3.5 L0 7 Z',fill:color},marker);
      const path=svg('path',{d:route.d,class:'edge',stroke:color,'marker-end':'url(#end'+i+')'},group);
      if(link.mutual)path.setAttribute('marker-start','url(#end'+i+')');
      if(editing)svg('path',{d:route.d,class:'hit','data-link':i},group);
      if(link.label.trim()||editing){
        const caption=editing?button(link.label||'＋ 关系',()=>editLink(link),'caption'):element('span','caption',link.label);
        caption.dataset.link=i;
        caption.title=link.label;
        caption.style.setProperty('--paint',color);
        caption.classList.toggle('selected',focus===link);
        caption.classList.toggle('dim',!!focus&&!current);
        position(caption,route);world.append(caption);
      }
    });
    for(const n of map.nodes){
      const item=openings.get(n.key);
      const tile=button('',()=>inspect(n,tile),'node',title(n)+(item?' · 预览开场':' · 仅说明'));
      tile.dataset.node=n.id;tile.dataset.shape=n.shape;
      tile.style.setProperty('--paint',n.color||'var(--tone)');
      tile.classList.toggle('info',!item);
      if (!editing && !item) tile.setAttribute('aria-label',title(n)+' · 查看关联，不跳转');
      tile.classList.toggle('action',!!item&&!editing);
      tile.classList.toggle('selected',focus===n);
      tile.classList.toggle('dim',!!focus&&focus!==n&&!related.has(n.id));
      if(n.shape!=='note'){
        const src=n.image||item?.image;
        const photo=element(src?'img':'span','portrait',src?'':Array.from(title(n))[0]);
        if(src){photo.src=src;photo.alt='';photo.draggable=false}
        tile.append(photo);
      }
      const copy=element('span','copy');
      if(n.tag)copy.append(element('small','',n.tag));
      copy.append(element('strong','',title(n)),element('small',item?'jump':'',item?'预览开场 ›':n.key?'绑定失效':'仅说明'));
      tile.append(copy);
      if(editing)tile.append(element('span','port'));
      position(tile,n);world.append(tile);
    }
  }

  function under(target){
    const id=target?.closest?.('[data-node]')?.dataset.node;
    return map.nodes.find(n=>n.id===id);
  }
  stage.onpointerdown=e=>{
    if(e.button!==0)return;
    const p=local(e);
    pointers.set(e.pointerId,p);
    stage.setPointerCapture(e.pointerId);
    if(pointers.size>=2){
      if(gesture?.moved&&gesture.node)changed();
      gesture=null;return;
    }
    const node=under(e.target);
    gesture={node,port:e.target.classList.contains('port'),link:e.target.closest('[data-link]')?.dataset.link,
      start:p,x,y,nx:node?.x,ny:node?.y,moved:false};
  };
  stage.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    const p=local(e);
    pointers.set(e.pointerId,p);
    if(pointers.size>=2)return;
    if(!gesture)return;
    const g=gesture,dx=p.x-g.start.x,dy=p.y-g.start.y;
    if(!g.moved&&Math.hypot(dx,dy)<5)return;
    if(g.port){
      if(!g.moved){
        close();source=g.node;linking=true;paint();
        g.line=svg('line',{x1:g.nx,y1:g.ny,stroke:'var(--tone)','stroke-dasharray':'5 4','stroke-width':2,'pointer-events':'none'},world.querySelector('svg'));
      }
      g.line.setAttribute('x2',point(p).x);g.line.setAttribute('y2',point(p).y);
    }else if(editing&&g.node&&!linking){
      if(!g.moved){remember();close()}
      g.node.x=Math.round(g.nx+dx/scale);g.node.y=Math.round(g.ny+dy/scale);
      fitted=false;paint();
    }else{
      x=g.x+dx;y=g.y+dy;fitted=false;transform();
    }
    g.moved=true;
  };
  function finish(e,cancelled=false){
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size){gesture=null;return}
    const g=gesture;gesture=null;
    if(!g)return;
    if(cancelled){if(g.moved)changed();reset();return}
    if(g.port){
      const target=under(shadow.elementFromPoint(e.clientX,e.clientY));
      if(g.moved&&target&&target!==g.node)connect(g.node,target);
      else {close();source=g.node;linking=true;paint()}
    }else if(g.moved){
      if(editing&&g.node&&!linking)changed();
    }else if(g.node){
      const tile=[...world.querySelectorAll('.node')].find(n=>n.dataset.node===g.node.id);
      inspect(g.node,tile);
    }else if(editing&&g.link!==undefined)editLink(map.links[Number(g.link)]);
    else reset();
  }
  stage.onpointerup=e=>finish(e);
  stage.onpointercancel=e=>finish(e,true);
  stage.addEventListener('click',e=>{if(e.detail)e.stopPropagation()},true);
  stage.ondblclick=e=>{if(editing&&!under(e.target)&&e.target===stage)addNodes([''],point(local(e)))};
  const back=button('↶',()=>restore(undo,redo),'','撤销');
  const forward=button('↷',()=>restore(redo,undo),'','重做');
  const linkTool=button('连线',()=>{close();linking=!linking;source=null;paint()},'outline');
  function organize(){
    reset();panel('自动整理');
    for(const [mode,name] of [['tree','分支树'],['timeline','横向时间线'],['orbit','环形关系网']]){
      drawer.append(button(name,()=>{remember();arrange(map.nodes,map.links,mode);reset();fit();changed()},'outline'));
    }
  }
  function options(){
    reset();panel('画布设置');textField('入口名称',map,'title','故事图谱');
    picture(map,'background','独立背景');
  }
  const toggle=button('玩家预览',()=>{
    editing=!editing;tools.hidden=!editing;
    toggle.textContent=editing?'玩家预览':'返回编辑';
    reset();fit();
  },'outline');
  let restoreFullscreen;
  function raiseLayer(element){
    if(typeof element.showPopover!=='function')return ()=>{};
    element.setAttribute('popover','manual');
    try{element.showPopover()}catch{
      element.removeAttribute('popover');
      return ()=>{};
    }
    return ()=>{
      if(element.isConnected&&element.matches(':popover-open'))element.hidePopover();
      element.removeAttribute('popover');
    };
  }
  function expand(){
    if(restoreFullscreen){
      restoreFullscreen();
    }else{
      const owner=frame.ownerDocument.defaultView?.frameElement;
      let restoreOwner;
      if(owner?.matches('iframe[data-uos-author-frame],iframe[data-uos-frame],iframe[data-uos-workshop-frame]')){
        const previousStyle=owner.style.cssText;
        owner.dataset.uosGraphFullscreen='';
        owner.style.cssText+=';position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important;clip-path:none!important;z-index:2147483646!important';
        const lowerOwner=raiseLayer(owner);
        restoreOwner=()=>{
          lowerOwner();
          owner.style.cssText=previousStyle;
          delete owner.dataset.uosGraphFullscreen;
        };
      }
      frame.classList.add('full');
      const lowerFrame=raiseLayer(frame);
      full.textContent='退出';
      restoreFullscreen=()=>{
        lowerFrame();
        frame.classList.remove('full');
        full.textContent='全屏';
        restoreOwner?.();
        restoreFullscreen=null;
      };
    }
    full.focus({preventScroll:true});
    view.requestAnimationFrame(fit);
  }
  const full=button('全屏',expand);
  if(editable){
    tools.append(button('＋ 开场',picker,'primary'),button('＋ 节点',()=>addNodes(['']),'outline'),
      linkTool,button('整理',organize),back,forward,button('设置',options));
    bar.append(tools,toggle);
  }else bar.append(element('strong','',map.title||'故事图谱'));
  bar.append(full);
  footer.append(hint,button('−',()=>magnify(0.82),'','缩小'),zoom,button('＋',()=>magnify(1.22),'','放大'),button('全图',fit,'outline'));
  stage.append(backdrop,world,empty);frame.append(bar,stage,footer,drawer);
  shadow.append(element('style','',canvasStyle),frame);
  frame.onkeydown=e=>{
    if(e.key==='Escape'&&(!drawer.hidden||linking||restoreFullscreen)){
      e.preventDefault();
      e.stopPropagation();
      if(!drawer.hidden||linking)reset();
      else expand();
    }
  };
  host.updateOpenings=next=>{openings=next;reset();view.requestAnimationFrame(fit)};
  host.refresh=()=>view.requestAnimationFrame(fit);
  if(map.nodes.some(n=>!Number.isFinite(n.x)||!Number.isFinite(n.y)))arrange(map.nodes,map.links);
  close();historyState();paint();
  const observer=new view.ResizeObserver(()=>{if(firstFit||fitted)fit()});
  observer.observe(stage);
  host.dispose=()=>{
    restoreFullscreen?.();
    observer.disconnect();
    backdrop.replaceChildren();
  };
  view.requestAnimationFrame(fit);
  return host;
}
