import {themeFinish} from './theme-finishes.js';
import {THEME_BACKGROUND_IMAGES} from './theme-backgrounds.js';

// Shared by the two settings surfaces. No card data is interpolated into SVG.
const glyphs={
back:'M15 5l-7 7 7 7',go:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',close:'M6 6l12 12M6 18L18 6',check:'M4 12l5 5L20 6',search:'M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',cover:'M4 4h16q1 0 1 2v13H3V6q0-2 1-2ZM3 17l5-6 5 5 3-3 5 5M16 8a1.4 1.4 0 1 1-2.8 0A1.4 1.4 0 1 1 16 8',grid:'M3 4h7v6H3zM14 4h7v6h-7zM3 14h7v6H3zM14 14h7v6h-7z',spark:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6M19 17v4m-2-2h4',edit:'M5 15L16 4q1-1 2 0l2 2q1 1 0 2L9 19l-6 2zM14 6l4 4M13 20h8',sort:'M6 20V4L2 8m4-4 4 4m8-4v16l-4-4m4 4 4-4',map:'M12 3a3 3 0 1 1-.01 0M5 15a3 3 0 1 1-.01 0M19 15a3 3 0 1 1-.01 0M10 8l-4 7m8-7 4 7M8 18h8',music:'M9 17V5l11-2v12M9 9l11-2M9 17a3.3 3 0 1 1-6.6 0 3.3 3 0 1 1 6.6 0M20 15a3.3 3 0 1 1-6.6 0 3.3 3 0 1 1 6.6 0',book:'M12 6Q9 3 2 4v15q7-1 10 2 3-3 10-2V4q-7-1-10 2v15',report:'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 14l3 3 5-6',update:'M21 10A9 9 0 1 0 20 17M21 4v6h-6',person:'M12 3a4 4 0 1 1-.01 0M4 21v-2q0-5 8-5t8 5v2',tag:'M3 3h10l9 9-10 10-9-9zM8 7a1 1 0 1 1-.01 0',eye:'M1 12Q12-4 23 12 12 28 1 12ZM12 8a4 4 0 1 1-.01 0',phone:'M7 2h10q1 0 1 2v16q0 2-1 2H7q-1 0-1-2V4q0-2 1-2ZM11 18h2',pc:'M2 4h20v13H2zM12 17v4m-5 0h10',help:'M12 2a10 10 0 1 1-.01 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17h.01',save:'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',pin:'M8 3h8m-7 0v7l-4 5h14l-4-5V3m-3 12v7',palette:'M12 2a10 10 0 0 0 0 20c5 0-1-6 4-6h1C26 16 22 2 12 2ZM7 10v.3M11 7v.3M16 8v.3M7 15v.3',tune:'M3 7h4m5 0h9M3 17h9m5 0h4M7 7a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0M12 17a2.5 2.5 0 1 1 5 0 2.5 2.5 0 1 1-5 0',lock:'M6 10h12q2 0 2 2v8H4v-8q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v2',box:'M3 8l9-5 9 5v9l-9 5-9-5ZM3 8l9 5 9-5M12 13v9M8 5l9 5',arrow:'M3 12h18m-7-7 7 7-7 7',more:'M5 12h.3M12 12h.3M19 12h.3',flip:'M4 5v6h6M4 11A8 8 0 1 1 5 18',mark:'M6 3h12v18l-6-4-6 4z',hide:'M3 3l18 18M4 9l-2 3q7 10 14 6M9 6q7-3 13 6l-2 3M9 10a3 3 0 0 0 4 5',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'}

export function icon(el,key){
  const img=el('i','sw-icon');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="'+glyphs[key]+'" fill="none" stroke="black" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  img.setAttribute('aria-hidden','true');
  img.style.setProperty('--symbol','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  return img;
}
export function action(el,title,key,fn,cls=''){
  const b=el('button','sw-action '+cls);b.type='button';b.onclick=fn;
  if(key)b.append(icon(el,key));
  if(title)b.append(el('span','',title));
  return b;
}
export function banner(el,fn){
  const b=action(el,'','',fn,'sw-banner');
  b.append(el('small'),el('strong'),icon(el,'go'));
  return b;
}
export function setBanner(b,id,caption,title){
  b.style.setProperty('--sw-image','url("'+THEME_BACKGROUND_IMAGES[id]+'")');
  b.children[0].textContent=caption;b.children[1].textContent=title;
}
export function paintSettings(root,id){
  // Keep settings legible even when the author's custom text and card colors match.
  const t=themeFinish(id);
  const palette=id==='school'?['#fff','#192f4e','#315f97']:
    id==='ancient'?['#fffefb','#183a35','#17675b']:[t.field,t.fieldInk,t.fieldAccent];
  ['paper','ink','key'].forEach((k,i)=>root.style.setProperty('--sw-'+k,palette[i]));
  root.style.setProperty('--sw-round',Math.min(15,Math.max(7,t.radius))+'px');
  root.style.setProperty('--sw-face',t.font);
  root.style.setProperty('color-scheme',t.light||id==='ancient'?'light':'dark');
}
export function searchBox(el,placeholder,label){
  const wrap=el('label','sw-search'),input=el('input');
  input.type='search';input.autocomplete='off';input.placeholder=placeholder;input.setAttribute('aria-label',label);
  wrap.append(icon(el,'search'),input);return {wrap,input};
}
