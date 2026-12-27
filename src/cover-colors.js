import {themeFinish} from './theme-finishes.js';

const fields=[
  ['coverShade','底衬色','--shade'],
  ['coverInk','文字色','--cover-ink'],
  ['coverAccent','强调色','--finish-emphasis']
];
const valid=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);

export function normalizeCoverColors(source){
  return Object.fromEntries(fields.filter(([key])=>valid(source?.[key])).map(([key])=>[key,source[key].toLowerCase()]));
}

function lightness(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(pair=>{
    const v=parseInt(pair,16)/255;
    return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
  });
  return r*.2126+g*.7152+b*.0722;
}
function contrast(a,b){
  const x=lightness(a)+.05,y=lightness(b)+.05;
  return Math.max(x/y,y/x);
}

// Keep authored colors literal. Only derive a readable default when an
// independently chosen backdrop would obscure the theme's original type.
export function resolveCoverColors(design,theme){
  const t=themeFinish(theme),custom=normalizeCoverColors(design);
  const shade=custom.coverShade||t.shade,accent=valid(design.accent)?design.accent:t.accent;
  const light=lightness(shade)>.18;
  const ink=custom.coverInk||(custom.coverShade&&contrast(shade,t.ink)<4.5?(light?'#101010':'#ffffff'):t.ink);
  const highlight=custom.coverAccent||(!design.accent&&custom.coverShade&&contrast(shade,accent)<3?ink:accent);
  return {coverShade:shade,coverInk:ink,coverAccent:highlight};
}

export function createCoverColors({el,design,root,art,refresh}){
  const group=el('div','uos-cover-colors'),controls=[];
  const row=el('div','uos-studio-row'),restore=el('button','uos-studio-link','全部随主题');
  restore.type='button';
  row.append(el('strong','','封面配色'),restore);
  group.append(row);
  function change(key,value){
    if(valid(value))design[key]=value.toLowerCase();
    else delete design[key];
    refresh();
  }
  for(const [key,label,variable] of fields){
    const line=el('div','uos-cover-color'),picker=el('input'),hex=el('input'),clear=el('button','','随主题');
    picker.type='color';picker.setAttribute('aria-label',label);
    hex.type='text';hex.maxLength=7;hex.spellcheck=false;hex.setAttribute('aria-label',label+'代码');
    hex.setAttribute('autocomplete','off');
    picker.oninput=()=>change(key,picker.value);
    hex.oninput=()=>{
      const value=hex.value.trim().replace(/^#?/,'#');
      if(valid(value))change(key,value);
    };
    hex.onblur=()=>sync();
    hex.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();hex.blur()}};
    clear.type='button';clear.setAttribute('aria-label',label+'随主题');clear.onclick=()=>change(key,null);
    line.append(el('span','',label),picker,hex,clear);group.append(line);
    controls.push({key,variable,picker,hex,clear});
  }
  const warning=el('p','uos-studio-hint','当前文字与底衬颜色接近，建议拉开明暗差距。');
  warning.setAttribute('role','status');group.append(warning);
  restore.onclick=()=>{for(const [key] of fields)delete design[key];refresh()};
  function sync(){
    const values=resolveCoverColors(design,root.dataset.theme||'archive');
    for(const {key,variable,picker,hex,clear} of controls){
      const color=values[key];
      art.style.setProperty(variable,color);
      picker.value=color;hex.value=color;clear.disabled=!valid(design[key]);
    }
    art.style.setProperty('--cover-shadow',lightness(values.coverShade)>.18?'#ffffffb8':'#0009');
    restore.disabled=controls.every(item=>item.clear.disabled);
    warning.hidden=contrast(values.coverShade,values.coverInk)>=4.5&&contrast(values.coverShade,values.coverAccent)>=3;
  }
  return {group,sync};
}

// All theme changes (including transient previews) switch data-theme in place.
export function addCoverColors(set,design,themeIds){
  if(!design.coverShade){
    set('','--cover-ink',design.coverInk);
    set('','--finish-emphasis',design.coverAccent);
    return;
  }
  set('','--shade',design.coverShade);
  set('','--cover-shadow',lightness(design.coverShade)>.18?'#ffffffb8':'#0009');
  for(const id of themeIds){
    const values=resolveCoverColors(design,id);
    set('[data-theme="'+id+'"]','--cover-ink',values.coverInk);
    set('[data-theme="'+id+'"]','--finish-emphasis',values.coverAccent);
  }
}
