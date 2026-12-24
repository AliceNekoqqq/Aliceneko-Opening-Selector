import {normalizePosterStyle,POSTER_STYLE_DEFAULTS} from './opening-presentation.js';

const COLORS=[
  ['titleColor','标题文字','#ffffff'],
  ['bodyColor','简介文字','#e8edf1'],
  ['metaColor','标注文字','#cbd5dc'],
  ['accentColor','人物与标签','#f0c58b'],
  ['overlayColor','底部渐变','#101820'],
];

export function createPosterStyleSettings({el,entry,onChange=()=>{}}) {
  const panel=el('details','uos-poster-style-settings');
  panel.append(el('summary','','文字与排版（自定义）'));
  const hint=el('p','uos-help','只作用于「整图卡片」。颜色取消勾选时跟随当前主题；所有设置逐开场保存，并同步作者预览与玩家端。');
  const colorSection=el('section','uos-poster-style-section'),colorHeading=el('strong','uos-poster-style-heading','颜色');
  const colorGrid=el('div','uos-poster-style-colors');
  const typographySection=el('section','uos-poster-style-section'),typeHeading=el('strong','uos-poster-style-heading','字体与排版');
  const typeGrid=el('div','uos-poster-style-grid');
  const overlaySection=el('section','uos-poster-style-section'),overlayHeading=el('strong','uos-poster-style-heading','文字衬底');
  const overlayGrid=el('div','uos-poster-style-grid');
  const controls={colors:{},ranges:{},selects:{}};

  function current(){return normalizePosterStyle(entry.posterStyle)}
  function write(key,value) {
    const next={...current()};
    if(value===undefined)delete next[key];else next[key]=value;
    const normalized=normalizePosterStyle(next);
    if(Object.keys(normalized).length)entry.posterStyle=normalized;
    else delete entry.posterStyle;
    onChange();
  }
  for(const [key,label,initial] of COLORS){
    const row=el('label','uos-poster-color-field'),enabled=el('input'),name=el('span','',label),picker=el('input');
    enabled.type='checkbox';enabled.checked=Boolean(current()[key]);enabled.setAttribute('aria-label','自定义'+label);
    picker.type='color';picker.value=current()[key]||initial;picker.disabled=!enabled.checked;
    enabled.onchange=()=>{picker.disabled=!enabled.checked;write(key,enabled.checked?picker.value:undefined)};
    picker.oninput=()=>write(key,picker.value);
    row.append(enabled,name,picker);colorGrid.append(row);controls.colors[key]={enabled,picker,initial};
  }

  function rangeField(key,label,min,max,step,defaultValue,unit,destination) {
    const row=el('label','uos-poster-range-field'),caption=el('span','uos-poster-range-caption',label),input=el('input'),output=el('output');
    input.type='range';input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(current()[key]??defaultValue);
    const format=value=>unit==='em'?Number(value).toFixed(2)+' em':unit==='倍'?Number(value).toFixed(1)+' 倍':String(value)+' '+unit;
    output.textContent=format(input.value);
    input.oninput=()=>{output.textContent=format(input.value);write(key,Number(input.value))};
    row.append(caption,input,output);destination.append(row);controls.ranges[key]={input,output,format,defaultValue};
  }
  function selectField(key,label,options,defaultValue) {
    const row=el('label','uos-poster-select-field'),caption=el('span','',label),select=el('select');
    for(const [value,text] of options){const option=el('option','',text);option.value=value;select.append(option)}
    select.value=String(current()[key]??defaultValue);select.onchange=()=>write(key,key==='titleWeight'?Number(select.value):select.value==='theme'?undefined:select.value);
    row.append(caption,select);typeGrid.append(row);controls.selects[key]={select,defaultValue};
  }

  rangeField('titleSize','标题字号',16,36,1,POSTER_STYLE_DEFAULTS.titleSize,'px',typeGrid);
  rangeField('bodySize','简介字号',11,20,1,POSTER_STYLE_DEFAULTS.bodySize,'px',typeGrid);
  rangeField('metaSize','人物／标签字号',9,16,1,POSTER_STYLE_DEFAULTS.metaSize,'px',typeGrid);
  selectField('titleWeight','标题字重',[['400','常规'],['500','中等'],['600','半粗'],['700','粗体'],['800','特粗']],String(POSTER_STYLE_DEFAULTS.titleWeight));
  selectField('fontFamily','字体',[['theme','跟随主题'],['sans','无衬线'],['serif','宋体／衬线'],['mono','等宽']],POSTER_STYLE_DEFAULTS.fontFamily);
  selectField('textAlign','文字对齐',[['left','左对齐'],['center','居中'],['right','右对齐']],POSTER_STYLE_DEFAULTS.textAlign);
  rangeField('lineHeight','简介行距',1.2,2,.1,POSTER_STYLE_DEFAULTS.lineHeight,'倍',typeGrid);
  rangeField('letterSpacing','标题字距',-.05,.15,.01,POSTER_STYLE_DEFAULTS.letterSpacing,'em',typeGrid);
  rangeField('overlayOpacity','渐变浓度',0,95,1,POSTER_STYLE_DEFAULTS.overlayOpacity,'%',overlayGrid);

  colorSection.append(colorHeading,colorGrid);
  typographySection.append(typeHeading,typeGrid);
  overlaySection.append(overlayHeading,overlayGrid);
  const reset=el('button','uos-poster-style-reset','恢复主题默认');reset.type='button';
  reset.onclick=()=>{delete entry.posterStyle;refresh();onChange()};
  panel.append(hint,colorSection,typographySection,overlaySection,reset);
  controls.reset=reset;

  function refresh() {
    const state=current();
    for(const [key,control] of Object.entries(controls.colors)){
      control.enabled.checked=Boolean(state[key]);control.picker.disabled=!control.enabled.checked;control.picker.value=state[key]||control.initial;
    }
    for(const [key,control] of Object.entries(controls.ranges)){
      const value=state[key]??control.defaultValue;control.input.value=String(value);control.output.textContent=control.format(value);
    }
    for(const [key,control] of Object.entries(controls.selects))control.select.value=String(state[key]??control.defaultValue);
  }
  return {element:panel,refresh,controls};
}
