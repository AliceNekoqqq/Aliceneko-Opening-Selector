import {openingFavoriteKeys} from './opening-favorites.js';
import {createCanvas} from './map-canvas.js';

const label = value => typeof value === 'string' ? value.slice(0, 80) : '';
const list = value => Array.isArray(value) ? value : [];
const coordinate = n => Number.isFinite(n) ? Math.max(-1e6,Math.min(1e6,n)) : null;
const color = value => typeof value==='string' && /^#[a-f0-9]{6}$/i.test(value) ? value : '';
const image = value => typeof value==='string' && /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/]+=*$/i.test(value) ? value : '';

export function normalizeMap(input) {
  const nodes = [], links = [], ids = new Set();
  for (const item of list(input?.nodes)) {
    const id = label(item?.id);
    if (!id || ids.has(id)) continue;
    ids.add(id);
    nodes.push({id, key:label(item.key), title:label(item.title), tag:label(item.tag),
      x:coordinate(item.x), y:coordinate(item.y), color:color(item.color), image:image(item.image),
      shape:['person','card','note'].includes(item.shape) ? item.shape : item.key?'card':'note'});
  }
  for (const item of list(input?.links)) {
    if (!ids.has(item?.from) || !ids.has(item.to) || item.from === item.to) continue;
    links.push({from:item.from, to:item.to, label:label(item.label), mutual:item.mutual===true, color:color(item.color)});
  }
  return {title:label(input?.title), background:image(input?.background),nodes,links};
}

export function mapOpenings(items) {
  const keys = openingFavoriteKeys(items.map(item => item.body));
  return new Map(items.flatMap((item,i) => keys[i] ? [[keys[i],item]] : []));
}

export function mapEntry({el,className='',map,items,preview,presentation='toggle',compact=false,theme='archive'}) {
  const wrap=el('div','uos-map-entry');
  let currentTheme=theme;
  const createBoard=pool=>createCanvas({doc:wrap.ownerDocument,map,openings:mapOpenings(pool),
    preview:(item,trigger)=>preview(item.id,trigger,pool),compact,theme:currentTheme});
  if(presentation==='embedded'){
    const board=createBoard(items());
    wrap.append(board);
    wrap.setTheme=next=>{currentTheme=next;board.setTheme?.(next)};
    wrap.updateOpenings=next=>board.updateOpenings?.(mapOpenings(next));
    wrap.refresh=()=>board.refresh?.();
    wrap.dispose=()=>board.dispose?.();
    return wrap;
  }
  const caption='故事图谱';
  const button=el('button',className+' uos-story-map-trigger',caption+'　查看');
  button.type='button';
  button.setAttribute('aria-expanded','false');
  let board;
  button.onclick=()=>{
    if(board){
      board.dispose?.();board.remove();board=null;
    }else{
      board=createBoard(items());
      wrap.append(board);
    }
    button.setAttribute('aria-expanded',String(!!board));
    button.textContent=caption+(board?'　收起':'　查看');
  };
  wrap.append(button);
  wrap.setTheme=next=>{currentTheme=next;board?.setTheme?.(next)};
  wrap.dispose=()=>{if(board){board.dispose?.();board.remove();board=null}};
  return wrap;
}
