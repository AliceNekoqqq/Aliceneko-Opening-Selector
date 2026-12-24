import {COVER_HEIGHT,COVER_SIZES,coverPresentation} from './opening-presentation.js';

// Edits only the supplied author draft. The owner retains save / discard control.
export function createCoverSettings({el,entry,onChange}) {
  const panel=el('details','uos-cover-settings');panel.append(el('summary','','封面尺寸、图片与取景'));
  const choices=el('div','uos-cover-choices'),note=el('p','uos-help'),buttons=[];
  function refresh(){
    const state=coverPresentation(entry);
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(!entry.image&&state.coverSlot===i)));
    note.textContent=entry.image?'正在使用自定义封面；选择默认图会替换它。':state.coverSlot?`已固定默认封面 ${state.coverSlot}；切换主题使用对应编号。`:'默认封面自动分配，同一开场在本机保持稳定。';
  }
  for(let slot=0;slot<=5;slot++){
    const button=el('button','uos-cover-choice');button.type='button';button.setAttribute('aria-label',slot?`使用默认封面 ${slot}`:'自动分配默认封面');
    if(slot){const thumb=el('span','uos-cover-thumb');thumb.style.backgroundImage=`var(--uos-default-cover-${slot})`;thumb.setAttribute('aria-hidden','true');button.append(thumb)}
    button.append(el('span','',slot?`封面 ${slot}`:'自动分配'));
    button.onclick=()=>{entry.image='';entry.coverSlot=slot;refresh();onChange()};buttons.push(button);choices.append(button);
  }
  const random=el('button','uos-icon','重新随机');random.type='button';
  random.onclick=()=>{const current=coverPresentation(entry).coverSlot;const candidates=[1,2,3,4,5].filter(slot=>slot!==current);entry.image='';entry.coverSlot=candidates[Math.floor(Math.random()*candidates.length)];refresh();onChange()};
  const controls=el('div','uos-cover-focus'),inputs=[];
  for(const [axis,label] of [['x','横向焦点'],['y','纵向焦点']]){
    const field=el('label'),caption=el('span'),input=el('input');input.type='range';input.min='0';input.max='100';input.step='1';input.value=String(coverPresentation(entry).coverFocus[axis]);input.setAttribute('aria-label',label);
    const updateCaption=()=>caption.textContent=`${label} · ${input.value}%`;
    input.oninput=()=>{entry.coverFocus={...coverPresentation(entry).coverFocus,[axis]:Number(input.value)};updateCaption();onChange()};updateCaption();field.append(caption,input);controls.append(field);inputs.push({axis,input,updateCaption});
  }
  const reset=el('button','uos-icon','居中显示');reset.type='button';reset.onclick=()=>{entry.coverFocus={x:50,y:50};for(const {input,updateCaption} of inputs){input.value='50';updateCaption()}onChange()};
  const geometry=el('div','uos-cover-geometry');
  function select(label,options,value){
    const field=el('label','uos-layout-field',label),input=el('select');
    for(const [id,text] of options){const option=el('option','',text);option.value=id;input.append(option)}
    input.value=value;field.append(input);geometry.append(field);return input;
  }
  const state=coverPresentation(entry);
  const size=select('封面尺寸',COVER_SIZES,state.coverSize||'');
  const fit=select('图片显示方式',[['','铺满裁切'],['contain','完整显示 · 不裁切']],state.coverFit||'');
  const mode=select('卡片外观',[['','封面与正文分开'],['poster','整图卡片 · 文字叠在图上']],state.coverStyle||'');
  const heightField=el('label','uos-layout-field','自定义高度（像素）'),height=el('input');
  height.type='number';height.min=String(COVER_HEIGHT.min);height.max=String(COVER_HEIGHT.max);height.step='1';
  height.value=String(state.coverHeight??COVER_HEIGHT.default);heightField.append(height);geometry.append(heightField);
  heightField.hidden=size.value!=='custom';
  size.onchange=()=>{
    entry.coverSize=size.value;
    heightField.hidden=size.value!=='custom';
    if(!heightField.hidden){height.onchange();return}
    onChange();
  };
  fit.onchange=()=>{entry.coverFit=fit.value;onChange()};
  mode.onchange=()=>{entry.coverStyle=mode.value;onChange()};
  height.onchange=()=>{
    entry.coverHeight=height.value===''?COVER_HEIGHT.default:Number(height.value);
    entry.coverHeight=coverPresentation(entry).coverHeight;
    height.value=String(entry.coverHeight);onChange();
  };
  panel.append(choices,note,random,el('p','uos-help','调整取景位置，卡片预览同步显示。'),controls,reset,geometry);refresh();
  return {element:panel,refresh};
}
