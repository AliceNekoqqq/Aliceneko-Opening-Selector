import {THEME_IDS} from './themes.js';
import {normalizeCoverColors,addCoverColors} from './cover-colors.js';
import {normalizeTitleEffects} from './title-effects.js';
import {effects,startForeground} from './foreground.js';
import {optimizeCoverData} from './media-files.js';

const fonts = {system:'system-ui,sans-serif',song:'"Songti SC",SimSun,serif',kai:'KaiTi,STKaiti,serif',mono:'monospace'};
export const designFont=key=>Object.hasOwn(fonts,key)?fonts[key]:'';
const shapes = {square:'2px',round:'16px',glass:'14px'};
const cardWidths = {
  narrow:'repeat(auto-fill,minmax(min(100%,170px),1fr))',
  wide:'repeat(auto-fill,minmax(min(100%,310px),1fr))',
  single:'minmax(0,1fr)',
};
const colors = {accent:'强调色',text:'文字色',surface:'卡片底色'};
const validImage = value => typeof value==='string' && /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(value);
const bounded = (n,min,max,fallback) => Number.isFinite(n) ? Math.max(min,Math.min(max,n)) : fallback;
export const DEFAULT_REVEAL=100;
const mastheadOpacity = {min:35,max:100,default:48};
const known = (obj,key) => typeof key==='string' && Object.hasOwn(obj,key);

export function normalizeDesign(raw={}) {
  raw = raw || {};
  const result = {
    image:validImage(raw.image)?raw.image:'',
    ...(raw.mobileLayout==='wide'?{mobileLayout:'wide'}:{}),
    ...normalizeCoverColors(raw),
    coverReveal:Math.round(bounded(raw.coverReveal,0,100,DEFAULT_REVEAL)),
    ...(Array.isArray(raw.titleEffects)?{titleEffects:normalizeTitleEffects(raw.titleEffects)}:{}),
    focus:bounded(raw.focus,0,100,50),
    opacity:bounded(raw.opacity,0,100,100),
    mastheadOpacity:bounded(raw.mastheadOpacity,mastheadOpacity.min,mastheadOpacity.max,mastheadOpacity.default),
    font:known(fonts,raw.font)?raw.font:'',
    shape:known(shapes,raw.shape)?raw.shape:'',
    ...(known(cardWidths,raw.cardWidth)?{cardWidth:raw.cardWidth}:{}),
    amount:bounded(raw.amount,0.3,2,1),
    speed:bounded(raw.speed,0.3,2,1),
    effects:[...new Set(Array.isArray(raw.effects)?raw.effects:[])].filter(k=>known(effects,k)).slice(0,2)
  };
  for (const key of Object.keys(colors)) result[key] = typeof raw[key]==='string' && /^#[\da-f]{6}$/i.test(raw[key]) ? raw[key] : '';
  return result;
}

export function mountDesign(root, raw, host, avatar, controls, el, className) {
  const key='uos_motion_off_'+avatar;
  let paused=false;
  try{paused=host.localStorage.getItem(key)==='1'}catch{}
  let dispose=applyDesign(root,raw,!paused);
  if (!normalizeDesign(raw).effects.length) return dispose;
  const toggle=el('button',className);
  toggle.type='button';
  function update(){
    toggle.title=toggle.textContent=paused?'开启动效':'暂停动效';
    toggle.setAttribute('aria-pressed',String(!paused));
  }
  toggle.onclick=()=>{
    paused=!paused;
    try{host.localStorage.setItem(key,paused?'1':'0')}catch{}
    dispose();
    dispose=applyDesign(root,raw,!paused);
    update();
  };
  update();
  controls.append(toggle);
  return ()=>{dispose();toggle.remove()};
}

export function applyDesign(root, raw, animate=true) {
  const design = normalizeDesign(raw);
  const style = root.ownerDocument.createElement('style');
  const token = 'uos'+(++nextInstance);
  const scope = '[data-uos-design="'+token+'"]';
  const rules = [];
  const set = (selector,prop,value) => {
    if (value) rules.push(scope + selector + '{' + prop + ':' + value + '!important}');
  };
  addCoverColors(set,design,THEME_IDS);
  set('', '--uos-cover-reveal', String(design.coverReveal));
  set('', '--uos-masthead-opacity', design.mastheadOpacity+'%');
  for (const key of ['text','accent']) set('', '--'+key, design[key]);
  if (design.text) set('', '--muted',design.text);
  set('', '--uos-cover-custom',design.accent);
  set('', '--uos-radius-custom',shapes[design.shape]);
  set('', '--uos-font-custom',designFont(design.font));
  if (design.font) set(' :is(h1,h2,h3,p,button,.uos-card,.uos-user-card,.uos-map)','font-family',fonts[design.font]);
  const cards = ' :is(.uos-card,.uos-user-card)';
  if (design.cardWidth) set(':not([data-layout=catalog]) :is(.uos-grid,.uos-user-list)','grid-template-columns',cardWidths[design.cardWidth]);
  if (design.shape) set(cards,'border-radius',shapes[design.shape]);
  if (design.shape==='glass') set(cards,'backdrop-filter','blur(10px)');
  if (design.surface || design.opacity!==100 || design.shape==='glass') {
    const base = design.surface || 'var(--panel,var(--surface))';
    const alpha = design.shape==='glass' && design.opacity===100 ? 78 : design.opacity;
    set(cards,'background','color-mix(in srgb,'+base+' '+alpha+'%,transparent)');
  }
  if (design.image) {
    const art = ' :is(.uos-background-art,.uos-user-background)';
    set(art,'background-image','url("'+design.image+'")');
    set(art,'background-position','center '+design.focus+'%');
    set(art,'background-size','cover');
    set(art,'mix-blend-mode','normal');
  }
  style.textContent=rules.join('\n');
  // Keep per-card rules isolated even when more than one selector is mounted.
  root.setAttribute('data-mobile-layout',design.mobileLayout||'two');
  root.setAttribute('data-uos-design',token);
  root.append(style);
  const stop = animate && design.effects.length ? startForeground(root,design) : null;
  return () => {stop?.();style.remove();if(root.dataset.uosDesign===token)root.removeAttribute('data-uos-design')};
}
let nextInstance=0;

// A saved custom design shadows --accent and --text on the live selector.
// Resolve the active theme without that scoped override, including theme switches.
export function readThemePalette(root){
  const doc=root.ownerDocument,probe=doc.createElement('div');
  probe.className='uos';probe.dataset.theme=root.dataset.theme;probe.style.display='none';
  doc.body.append(probe);
  try{
    const css=doc.defaultView.getComputedStyle(probe);
    return Object.fromEntries(['text','accent','surface','panel','muted'].map(key=>[key,css.getPropertyValue('--'+key).trim()]));
  }finally{probe.remove()}
}

function addPagePalette({el,design,refresh,palette,parent}){
  const controls=[];
  const sample=el('div','uos-palette-sample');
  sample.append(el('strong','','开场卡片'),el('span','','标题、简介与强调色示意'));
  const note=el('p','uos-help','这里调整页面和普通卡片。封面默认沿用页面强调色，也可在「封面与标题」单独改色。');
  const status=el('div','uos-color-status');
  status.setAttribute('role','status');
  const reset=el('button','','全部随主题');
  reset.type='button';reset.setAttribute('aria-label','页面配色全部随主题');
  function sync(message=''){
    for(const {key,color,clear,code} of controls){
      const custom=Boolean(design[key]);
      color.value=design[key]||palette[key]||'#000000';
      code.textContent=color.value.toUpperCase();code.dataset.custom=String(custom);
      clear.textContent=custom?'随主题':'已随主题';
      clear.disabled=!custom;
      clear.dataset.inherited=String(!custom);
      sample.style.setProperty('--sample-'+key,color.value);
    }
    sample.style.fontFamily=designFont(design.font)||'var(--finish-font)';
    reset.disabled=controls.every(row=>row.clear.disabled);
    status.textContent=message;
  }
  parent.append(note,sample);
  for(const [key,title] of Object.entries(colors)){
    const line=el('div','uos-color-line'),color=el('input'),clear=el('button'),code=el('code');
    color.type='color';color.setAttribute('aria-label','页面'+title);
    clear.type='button';clear.setAttribute('aria-label','页面'+title+'随主题');
    color.oninput=()=>{design[key]=color.value;sync();refresh()};
    clear.onclick=()=>{design[key]='';sync(title+'已恢复为 '+(palette[key]||'主题色').toUpperCase());refresh()};
    controls.push({key,color,clear,code});
    line.append(el('span','',title),color,code,clear);parent.append(line);
  }
  reset.onclick=()=>{
    for(const key of Object.keys(colors))design[key]='';
    sync('页面三项配色已恢复随主题');refresh();
  };
  const footer=el('div','uos-color-footer');footer.append(status,reset);parent.append(footer);
  sync();
  return sample;
}

export function createDesignEditor({el,design,fileField,refresh,palette={}}) {
  const area = el('div','uos-map-editor');
  function group(title,key) {
    const body=el('details');
    body.dataset.designGroup=key;
    body.append(el('summary','',title));
    area.append(body);
    return body;
  }
  function row(parent,title,control) {
    const label=el('label','',title);
    label.append(control);
    parent.append(label);
  }
  function choose(parent,title,values,initial,onChange) {
    const box=el('select');
    for(const [key,name] of Object.entries(values)) {
      const option=el('option','',name);
      option.value=key;
      box.append(option);
    }
    box.setAttribute('aria-label',title);box.value=initial;
    box.onchange=()=>{onChange(box.value);refresh()};
    row(parent,title,box);
    return box;
  }
  function slider(parent,title,key,min,max,step,suffix='') {
    const input=el('input');
    Object.assign(input,{type:'range',min,max,step,value:design[key]});
    const caption=el('span','',title+' · '+design[key]+suffix);
    const wrap=el('label');
    input.oninput=()=>{design[key]=Number(input.value);caption.textContent=title+' · '+input.value+suffix;refresh()};
    wrap.append(caption,input);parent.append(wrap);
  }
  const motion=group('前景动效','motion');
  const choices={'':'无',...effects};
  const boxes=[0,1].map(i=>choose(motion,i?'叠加效果':'主要效果',choices,design.effects[i]||'',()=>{
    design.effects=[...new Set(boxes.map(b=>b.value).filter(Boolean))];
    boxes.forEach((b,j)=>b.value=design.effects[j]||'');
  }));
  slider(motion,'密度','amount',0.3,2,0.1);
  slider(motion,'速度','speed',0.3,2,0.1);
  const art=group('背景图片','art');
  const reset=el('button','','恢复主题背景');
  reset.type='button';
  const upload=fileField('上传横幅 · PNG、JPG、WebP','image/png,image/jpeg,image/webp',6*1024*1024,async(source,file)=>{
    if(!validImage(source))throw Error('请选择 PNG、JPG 或 WebP 图片');
    const image=await optimizeCoverData(source,file,art.ownerDocument);
    if(!art.isConnected)return;
    if(image.length>1400000)throw Error('压缩后仍超过约 1 MB，请使用更小的背景图');
    design.image=image;refresh();
  });
  reset.onclick=()=>{design.image='';upload.querySelector('input').value='';refresh()};
  art.append(upload,reset);
  slider(art,'垂直取景','focus',0,100,1);
  slider(art,'页眉底衬强度','mastheadOpacity',mastheadOpacity.min,mastheadOpacity.max,1,'%');
  art.append(el('p','uos-help','调整封面下方的渐变深浅，保留上方背景。展开整页预览可实时查看。'));
  const look=group('页面配色与字体','colors');
  const sample=addPagePalette({el,design,refresh,palette,parent:look});
  choose(look,'字体',{'':'随主题',system:'系统字体',song:'宋体',kai:'楷体',mono:'等宽'},design.font,k=>{design.font=k;sample.style.fontFamily=designFont(k)||'var(--finish-font)'});
  const cards=group('卡片外观','cards');
  choose(cards,'卡片样式',{'':'随主题',square:'直角',round:'圆角',glass:'毛玻璃'},design.shape,k=>design.shape=k);
  choose(cards,'列表卡片宽度',{'':'跟随版式',narrow:'紧凑卡片',wide:'宽卡片',single:'单列通栏'},design.cardWidth||'',k=>design.cardWidth=k);
  cards.append(el('p','uos-help','故事目录版式始终为单列。每张封面的尺寸可在对应开场中设置。'));
  slider(cards,'卡片不透明度','opacity',0,100,1,'%');
  return area;
}
