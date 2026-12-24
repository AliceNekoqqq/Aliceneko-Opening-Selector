import {defaultCoverSlot} from './default-covers.js';

export const OPENING_LAYOUTS = [['classic','原有卡片'],['gallery','画廊'],['catalog','故事目录'],['dossier','档案']];
export const COVER_SIZES = [['','跟随版式'],['wide','横幅 · 16:9'],['landscape','横图 · 4:3'],['square','方图 · 1:1'],['portrait','竖图 · 3:4'],['custom','自定义高度']];
export const COVER_HEIGHT = Object.freeze({min:80,max:540,default:240});
export const POSTER_STYLE_DEFAULTS = Object.freeze({
  titleSize:24,bodySize:13,metaSize:11,titleWeight:700,fontFamily:'theme',
  textAlign:'left',lineHeight:1.65,letterSpacing:0,overlayOpacity:78,
});
const coverRatios={wide:'16 / 9',landscape:'4 / 3',square:'1 / 1',portrait:'3 / 4'};
const posterColorKeys=['titleColor','bodyColor','metaColor','accentColor','overlayColor'];
const posterWeights=[400,500,600,700,800];
const posterFonts=['sans','serif','mono'];
const posterAlignments=['left','center','right'];

function posterNumber(value,min,max,step,digits=0) {
  if(value===undefined||value===null||value==='')return undefined;
  const number=Number(value);if(!Number.isFinite(number))return undefined;
  const clamped=Math.max(min,Math.min(max,number));
  return Number((Math.round(clamped/step)*step).toFixed(digits));
}
export function normalizePosterStyle(value) {
  const source=value&&typeof value==='object'&&!Array.isArray(value)?value:{},result={};
  for(const key of posterColorKeys){
    const color=typeof source[key]==='string'?source[key].trim():'';
    if(/^#[0-9a-f]{6}$/i.test(color))result[key]=color.toLowerCase();
  }
  for(const [key,min,max,step,digits] of [
    ['titleSize',16,36,1,0],['bodySize',11,20,1,0],['metaSize',9,16,1,0],
    ['lineHeight',1.2,2,.1,1],['letterSpacing',-.05,.15,.01,2],['overlayOpacity',0,95,1,0],
  ]){
    const next=posterNumber(source[key],min,max,step,digits);
    if(next!==undefined)result[key]=next;
  }
  const weight=Number(source.titleWeight);
  if(posterWeights.includes(weight))result.titleWeight=weight;
  if(posterFonts.includes(source.fontFamily))result.fontFamily=source.fontFamily;
  if(posterAlignments.includes(source.textAlign))result.textAlign=source.textAlign;
  return result;
}

export function openingLayout(value) {
  return OPENING_LAYOUTS.some(([id])=>id===value) ? value : 'classic';
}
export function coverPresentation(entry={}) {
  entry=entry&&typeof entry==='object'?entry:{};
  const point=value=>typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):50;
  const coverSize=COVER_SIZES.some(([id])=>id===entry.coverSize)?entry.coverSize:'';
  const posterStyle=normalizePosterStyle(entry.posterStyle);
  return {
    coverSlot:Number.isInteger(entry.coverSlot)&&entry.coverSlot>=1&&entry.coverSlot<=5?entry.coverSlot:0,
    ...(Number.isInteger(entry.coverSeedIndex)&&entry.coverSeedIndex>=0?{coverSeedIndex:entry.coverSeedIndex}:{}),
    coverFocus:{x:point(entry.coverFocus?.x),y:point(entry.coverFocus?.y)},
    ...(entry.coverFit==='contain'?{coverFit:'contain'}:{}),
    ...(entry.coverStyle==='poster'?{coverStyle:'poster'}:{}),
    ...(Object.keys(posterStyle).length?{posterStyle}:{}),
    ...(coverSize?{coverSize}:{}),
    ...(coverSize==='custom'?{coverHeight:Number.isFinite(entry.coverHeight)?Math.max(COVER_HEIGHT.min,Math.min(COVER_HEIGHT.max,Math.round(entry.coverHeight))):COVER_HEIGHT.default}:{}),
  };
}
export function applyOpeningCover(cover,entry,identity,index,host,{shade=false}={}) {
  const {coverSlot,coverFocus,coverSeedIndex,coverFit}=coverPresentation(entry);
  const custom=/^(data:image\/(?:png|jpeg|webp|gif);base64,|https?:\/\/)/i.test(entry?.image||'');
  const image=custom?'url("' + entry.image.replace(/["\\\r\n]/g,'') + '")':'var(--uos-default-cover-' + (coverSlot||defaultCoverSlot(identity,coverSeedIndex??index,host)) + ')';
  cover.classList.add('has-image');
  cover.style.backgroundImage=(shade?'linear-gradient(0deg,#0005,transparent),':'')+image;
  cover.style.backgroundPosition=coverFocus.x+'% '+coverFocus.y+'%';
  const fullImage=coverFit==='contain';
  cover.style.backgroundSize=fullImage?(shade?'100% 100%, contain':'contain'):'';
  cover.style.backgroundRepeat=fullImage?'no-repeat':'';
  cover.style.backgroundColor=fullImage?'var(--surface,var(--panel,var(--bg)))':'';
}

function applyPosterStyle(card,value) {
  const style=normalizePosterStyle(value),alignment=style.textAlign||'left';
  const families={sans:'system-ui,"Noto Sans SC",sans-serif',serif:'"Noto Serif SC","Songti SC",serif',mono:'ui-monospace,SFMono-Regular,Consolas,monospace'};
  const variables={
    '--uos-poster-title-color':style.titleColor,
    '--uos-poster-body-color':style.bodyColor,
    '--uos-poster-meta-color':style.metaColor,
    '--uos-poster-accent-color':style.accentColor,
    '--uos-poster-overlay-color':style.overlayColor,
    '--uos-poster-title-size':style.titleSize===undefined?'':style.titleSize+'px',
    '--uos-poster-body-size':style.bodySize===undefined?'':style.bodySize+'px',
    '--uos-poster-meta-size':style.metaSize===undefined?'':style.metaSize+'px',
    '--uos-poster-title-weight':style.titleWeight===undefined?'':String(style.titleWeight),
    '--uos-poster-font-family':families[style.fontFamily]||'',
    '--uos-poster-text-align':alignment,
    '--uos-poster-align-items':alignment==='center'?'center':alignment==='right'?'flex-end':'flex-start',
    '--uos-poster-justify-content':alignment==='center'?'center':alignment==='right'?'flex-end':'flex-start',
    '--uos-poster-line-height':style.lineHeight===undefined?'':String(style.lineHeight),
    '--uos-poster-letter-spacing':style.letterSpacing===undefined?'':style.letterSpacing+'em',
    '--uos-poster-overlay-opacity':style.overlayOpacity===undefined?'':style.overlayOpacity+'%',
  };
  for(const [name,next] of Object.entries(variables)){
    if(typeof card.style?.setProperty==='function')card.style.setProperty(name,next||'');
    else if(next)card.style[name]=next;
    else if(card.style)delete card.style[name];
  }
}

function applyCoverGeometry(cover,size,height) {
  cover.style.height=size==='custom'?height+'px':size?'auto':'';
  cover.style.aspectRatio=coverRatios[size]||'';
  cover.style.minHeight=size?'0':'';
  cover.style.alignSelf=size?'start':'';
}

export function applyOpeningCardCover(card,cover,entry,identity,index,host,{shade=false}={}) {
  const {coverStyle,coverSize,coverHeight,posterStyle}=coverPresentation(entry);
  const poster=coverStyle==='poster';
  if(poster)card.dataset.coverStyle='poster';
  else delete card.dataset.coverStyle;
  applyPosterStyle(card,posterStyle);
  applyOpeningCover(cover,entry,identity,index,host,{shade:shade&&!poster});
  applyCoverGeometry(cover,poster?'':coverSize,coverHeight);
  if(poster)cover.style.backgroundColor='transparent';
  // A poster with no explicit size follows a compact landscape card instead of silently becoming a tall 3:4 portrait.
  card.style.aspectRatio=poster&&coverSize&&coverSize!=='custom'?(coverRatios[coverSize]||''):'';
  card.style.minHeight=poster?(coverSize==='custom'?coverHeight+'px':coverSize?'':'clamp(220px,55vw,280px)'):'';
  return poster;
}
