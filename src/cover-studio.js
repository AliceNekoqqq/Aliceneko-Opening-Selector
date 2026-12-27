import {createCoverColors} from './cover-colors.js';
import {DEFAULT_REVEAL,designFont,normalizeDesign} from './card-design.js';
import {TITLE_EFFECTS,titleLetters,titleRows,paintTitle,rebaseTitleEffects} from './title-effects.js';

const presets=[['靠上',10],['标准',40],['偏下',70],['靠下',100]];
export function createCoverStudio({el,draft,root,refresh}){
  const design=draft.design;
  const element=el('details','uos-studio'),summary=el('summary','','封面与标题');
  const button=(label,fn,cls='')=>{
    const control=el('button',cls,label);
    control.type='button';control.onclick=fn;
    return control;
  };
  const head=(label,end)=>{
    const line=el('div','uos-studio-row');
    line.append(el('strong','',label),end);return line;
  };
  const art=el('div','uos-studio-art'),copy=el('div','uos-studio-copy'),title=el('div','uos-studio-title');
  copy.append(el('span','uos-studio-index','STORY INDEX'),title);
  art.append(el('span','uos-studio-live','●  实时预览'),copy);
  const value=el('output'),slider=el('input','uos-studio-range');
  slider.type='range';slider.min='0';slider.max='100';slider.step='1';
  slider.setAttribute('aria-label','文字位置');
  slider.oninput=()=>setReveal(Number(slider.value));
  const sizes=el('div','uos-studio-four'),counter=el('span','uos-studio-count');
  counter.setAttribute('aria-live','polite');
  const presetButtons=presets.map(([name,number])=>button(name,()=>setReveal(number)));
  sizes.append(...presetButtons);

  let letters=[],selected=new Set(),keys=[];
  const chars=el('div','uos-studio-letters'),shortcuts=el('div','uos-studio-four'),tiles=el('div','uos-studio-tiles');
  const select=predicate=>{
    selected=new Set(letters.map((_,i)=>i).filter(predicate));
    syncSelection();
  };
  shortcuts.append(button('全选',()=>select(()=>true)),button('末四字',()=>select(i=>i>=letters.length-4)),
    button('反选',()=>select(i=>!selected.has(i))),button('取消选择',()=>select(()=>false)));
  const tileButtons=Object.entries(TITLE_EFFECTS).map(([id,label])=>{
    const control=button('',()=>apply(id),'uos-studio-tile');
    control.setAttribute('aria-label',label);
    const sample=el('span','uos-studio-sample');sample.setAttribute('aria-hidden','true');
    paintTitle(sample,'起点',[[id],[id]]);
    control.append(sample,el('span','',label));control.dataset.effect=id;
    tiles.append(control);return control;
  });
  const clear=button('清除所选特效',()=>apply(null),'uos-studio-link');
  const reset=button('恢复默认',()=>{
    delete design.titleEffects;
    design.coverReveal=DEFAULT_REVEAL;
    drawLetters();update();refresh();
  },'uos-studio-link uos-studio-reset');
  const hint=el('p','uos-studio-hint','可选不相邻的字，点亮多个特效。换一组字可单独搭配。');
  const dock=el('div','uos-preview-dock');dock.append(art);
  const colors=createCoverColors({el,design,root,art,refresh:()=>{update();refresh()}});
  element.append(summary,reset,dock,head('文字位置',value),slider,sizes,el('p','uos-studio-hint','向右拖动，标题和导语一起下移，图片取景保持不变。'),
    colors.group,head('选择文字',counter),chars,shortcuts,head('叠加特效',clear),tiles,hint);
  element.open=true;

  function drawLetters(){
    letters=titleLetters(draft.title);
    const rows=titleRows(draft.title,design.titleEffects);
    keys=letters.map((char,i)=>{
      const key=button('',()=>{
        if(selected.has(i))selected.delete(i);else selected.add(i);
        syncSelection();
      });
      const label=char.trim()?char:'空格';
      key.setAttribute('aria-label',`第 ${i+1} 个字，${label}`);
      key.append(el('span','',char.trim()?char:'␣'),el('small','',String(i+1).padStart(2,'0')));
      return key;
    });
    chars.replaceChildren(...keys);
    select(i=>rows[i].length>0);
  }
  function syncSelection(){
    const rows=titleRows(draft.title,design.titleEffects);
    counter.textContent=letters.length?`已选 ${selected.size} 字`:'先填写页面标题';
    keys.forEach((key,i)=>{
      key.setAttribute('aria-pressed',String(selected.has(i)));
      key.dataset.styled=String(!!rows[i].length);
      key.title=rows[i].map(k=>TITLE_EFFECTS[k]).join(' · ')||'无特效';
    });
    clear.disabled=!selected.size;
    for(const tile of tileButtons){
      const n=[...selected].filter(i=>rows[i].includes(tile.dataset.effect)).length;
      const state=n===0?'false':n===selected.size?'true':'mixed';
      tile.disabled=!selected.size;
      tile.setAttribute('aria-pressed',state);
      tile.title=state==='mixed'?'部分文字已使用，点击应用到全部所选文字':state==='true'?'移除这项特效':'添加这项特效';
    }
  }
  function apply(id){
    if(!selected.size)return;
    const rows=titleRows(draft.title,design.titleEffects);
    const remove=id&&[...selected].every(i=>rows[i].includes(id));
    for(const i of selected){
      if(!id)rows[i]=[];
      else if(remove)rows[i]=rows[i].filter(k=>k!==id);
      else if(!rows[i].includes(id))rows[i].push(id);
    }
    design.titleEffects=rows;
    syncSelection();paintTitle(title,draft.title,rows);refresh();
  }
  function setReveal(n){
    design.coverReveal=n;
    syncReveal();refresh();
  }
  function syncReveal(){
    const n=design.coverReveal;
    value.textContent=n+'%';slider.value=String(n);
    slider.setAttribute('aria-valuetext',value.textContent);
    element.style.setProperty('--studio-reveal',String(n));
    presetButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(n===presets[i][1])));
  }
  function update(){
    const d=normalizeDesign(design);
    const computed=root.ownerDocument.defaultView.getComputedStyle(root);
    const image=d.image?'url("'+d.image+'")':computed.getPropertyValue('--uos-theme-bg-active');
    art.style.backgroundImage=image||'none';
    art.style.backgroundPosition='center '+(d.image?d.focus:0)+'%';
    colors.sync();
    element.style.setProperty('--finish-emphasis',d.coverAccent||d.accent||computed.getPropertyValue('--cover-base'));
    element.style.setProperty('--finish-face',designFont(d.font)||computed.getPropertyValue('--finish-font'));
    copy.style.setProperty('--uos-masthead-strength',d.mastheadOpacity+'%');
    title.style.fontFamily=designFont(d.font);
    paintTitle(title,draft.title||'选择故事的起点',d.titleEffects);
    syncReveal();
  }
  drawLetters();update();
  return {element,refresh:update,setTitle(next){
    if(next===draft.title)return;
    if(design.titleEffects)design.titleEffects=rebaseTitleEffects(draft.title,next,design.titleEffects);
    draft.title=next;
    drawLetters();update();
  }};
}
