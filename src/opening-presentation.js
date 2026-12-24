import {defaultCoverSlot} from './default-covers.js';

export const OPENING_LAYOUTS = [['classic','原有卡片'],['gallery','画廊'],['catalog','故事目录'],['dossier','档案']];
export const COVER_SIZES = [['','跟随版式'],['wide','横幅 · 16:9'],['landscape','横图 · 4:3'],['square','方图 · 1:1'],['portrait','竖图 · 3:4'],['custom','自定义高度']];
export const COVER_HEIGHT = Object.freeze({min:80,max:540,default:240});
const coverRatios={wide:'16 / 9',landscape:'4 / 3',square:'1 / 1',portrait:'3 / 4'};
export function openingLayout(value) {
  return OPENING_LAYOUTS.some(([id])=>id===value) ? value : 'classic';
}
export function coverPresentation(entry={}) {
  entry=entry&&typeof entry==='object'?entry:{};
  const point=value=>typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):50;
  const coverSize=COVER_SIZES.some(([id])=>id===entry.coverSize)?entry.coverSize:'';
  return {
    coverSlot:Number.isInteger(entry.coverSlot)&&entry.coverSlot>=1&&entry.coverSlot<=5?entry.coverSlot:0,
    ...(Number.isInteger(entry.coverSeedIndex)&&entry.coverSeedIndex>=0?{coverSeedIndex:entry.coverSeedIndex}:{}),
    coverFocus:{x:point(entry.coverFocus?.x),y:point(entry.coverFocus?.y)},
    ...(entry.coverFit==='contain'?{coverFit:'contain'}:{}),
    ...(entry.coverStyle==='poster'?{coverStyle:'poster'}:{}),
    ...(coverSize?{coverSize}:{}),
    ...(coverSize==='custom'?{coverHeight:Number.isFinite(entry.coverHeight)?Math.max(COVER_HEIGHT.min,Math.min(COVER_HEIGHT.max,Math.round(entry.coverHeight))):COVER_HEIGHT.default}:{}),
  };
}
export function applyOpeningCover(cover,entry,identity,index,host,{shade=false}={}) {
  const {coverSlot,coverFocus,coverSeedIndex,coverFit}=coverPresentation(entry);
  const custom=/^(data:image\/(?:png|jpeg|webp|gif);base64,|https?:\/\/)/i.test(entry?.image||'');
  const image=custom?`url("${entry.image.replace(/["\\\r\n]/g,'')}")`:`var(--uos-default-cover-${coverSlot||defaultCoverSlot(identity,coverSeedIndex??index,host)})`;
  cover.classList.add('has-image');
  cover.style.backgroundImage=(shade?'linear-gradient(0deg,#0005,transparent),':'')+image;
  cover.style.backgroundPosition=`${coverFocus.x}% ${coverFocus.y}%`;
  const fullImage=coverFit==='contain';
  cover.style.backgroundSize=fullImage?(shade?'100% 100%, contain':'contain'):'';
  cover.style.backgroundRepeat=fullImage?'no-repeat':'';
  cover.style.backgroundColor=fullImage?'var(--surface,var(--panel,var(--bg)))':'';
}

function applyCoverGeometry(cover,size,height) {
  cover.style.height=size==='custom'?`${height}px`:size?'auto':'';
  cover.style.aspectRatio=coverRatios[size]||'';
  cover.style.minHeight=size?'0':'';
  cover.style.alignSelf=size?'start':'';
}

export function applyOpeningCardCover(card,cover,entry,identity,index,host,{shade=false}={}) {
  const {coverStyle,coverSize,coverHeight}=coverPresentation(entry);
  const poster=coverStyle==='poster';
  if(poster)card.dataset.coverStyle='poster';
  else delete card.dataset.coverStyle;
  applyOpeningCover(cover,entry,identity,index,host,{shade:shade&&!poster});
  applyCoverGeometry(cover,poster?'':coverSize,coverHeight);
  if(poster)cover.style.backgroundColor='transparent';
  card.style.aspectRatio=poster&&coverSize!=='custom'?(coverRatios[coverSize]||'3 / 4'):'';
  card.style.minHeight=poster&&coverSize==='custom'?`${coverHeight}px`:'';
  return poster;
}
