import assert from 'node:assert/strict';
import {test} from 'node:test';
import {normalizePosterStyle,coverPresentation,applyOpeningCardCover} from '../src/opening-presentation.js';
import {createPosterStyleSettings} from '../src/opening-typography-settings.js';
import {OPENING_LAYOUT_CSS} from '../src/opening-layout-styles.js';

function el(tag,className='',textContent='') {
  return {tag,className,textContent,children:[],attrs:{},dataset:{},style:{},classList:{add(){}},disabled:false,
    setAttribute(key,value){this.attrs[key]=value},
    append(...children){this.children.push(...children)}};
}

test('poster typography validates colors, clamps dimensions and rejects unsafe font values',()=>{
  assert.deepEqual(normalizePosterStyle({
    titleColor:'#AABBCC',bodyColor:'url(javascript:alert(1))',metaColor:'#123456',
    titleSize:80,bodySize:8,metaSize:15,titleWeight:650,fontFamily:'url(evil)',
    textAlign:'center',lineHeight:2.5,letterSpacing:-1,overlayOpacity:120,overlayColor:'#abcdef',
  }),{
    titleColor:'#aabbcc',metaColor:'#123456',titleSize:36,bodySize:11,metaSize:15,
    textAlign:'center',lineHeight:2,letterSpacing:-0.05,overlayOpacity:95,overlayColor:'#abcdef',
  });
  assert.deepEqual(coverPresentation({}).posterStyle,undefined);
  assert.deepEqual(coverPresentation({posterStyle:{titleSize:28}}).posterStyle,{titleSize:28});
});

test('poster style variables reach author and player cards and are cleared when reset',()=>{
  const card=el('article'),cover=el('div');
  applyOpeningCardCover(card,cover,{coverStyle:'poster',posterStyle:{
    titleColor:'#abcdef',titleSize:30,bodySize:14,titleWeight:800,fontFamily:'serif',
    textAlign:'right',lineHeight:1.8,letterSpacing:.04,overlayColor:'#112233',overlayOpacity:62,
  }},'body',0,{});
  assert.equal(card.dataset.coverStyle,'poster');
  assert.equal(card.style['--uos-poster-title-color'],'#abcdef');
  assert.equal(card.style['--uos-poster-title-size'],'30px');
  assert.equal(card.style['--uos-poster-font-family'],'"Noto Serif SC","Songti SC",serif');
  assert.equal(card.style['--uos-poster-align-items'],'flex-end');
  assert.equal(card.style['--uos-poster-overlay-opacity'],'62%');
  applyOpeningCardCover(card,cover,{coverStyle:'poster'},'body',0,{});
  assert.equal(card.style['--uos-poster-title-color'],undefined);
  assert.equal(card.style['--uos-poster-title-size'],undefined);
});

test('poster style editor writes draft values live and restores theme defaults',()=>{
  const entry={coverStyle:'poster'};let changes=0;
  const editor=createPosterStyleSettings({el,entry,onChange:()=>changes++});
  const color=editor.controls.colors.titleColor;
  assert.equal(color.enabled.checked,false);assert.equal(color.picker.disabled,true);
  color.enabled.checked=true;color.enabled.onchange();
  assert.equal(entry.posterStyle.titleColor,color.picker.value);
  color.picker.value='#234567';color.picker.oninput();
  assert.equal(entry.posterStyle.titleColor,'#234567');
  const titleSize=editor.controls.ranges.titleSize.input;
  titleSize.value='31';titleSize.oninput();
  assert.equal(entry.posterStyle.titleSize,31);
  const font=editor.controls.selects.fontFamily.select;
  font.value='serif';font.onchange();
  assert.equal(entry.posterStyle.fontFamily,'serif');
  editor.controls.reset.onclick();
  assert.equal(entry.posterStyle,undefined);
  assert.ok(changes>=5);
});

test('player poster labels and descriptions have separate theme-aware typography hooks',()=>{
  assert.match(OPENING_LAYOUT_CSS,/\.uos-user-label/);
  assert.match(OPENING_LAYOUT_CSS,/:is\(\.uos-label,\.uos-user-label\)/);
  assert.match(OPENING_LAYOUT_CSS,/\.uos-user-description/);
});

test('poster defaults to a compact card and only uses a portrait ratio when explicitly selected',()=>{
  const card=el('article'),cover=el('div');
  applyOpeningCardCover(card,cover,{coverStyle:'poster'},'body',0,{});
  assert.equal(card.style.aspectRatio,'');
  assert.equal(card.style.minHeight,'clamp(220px,55vw,280px)');
  applyOpeningCardCover(card,cover,{coverStyle:'poster',coverSize:'portrait'},'body',0,{});
  assert.equal(card.style.aspectRatio,'3 / 4');
  assert.equal(card.style.minHeight,'');
  applyOpeningCardCover(card,cover,{coverStyle:'poster',coverSize:'custom',coverHeight:300},'body',0,{});
  assert.equal(card.style.aspectRatio,'');
  assert.equal(card.style.minHeight,'300px');
});

test('poster metadata color selector is valid and not accidentally nested',()=>{
  assert.match(OPENING_LAYOUT_CSS,/\[data-cover-style=poster\] :is\(\.uos-label,\.uos-user-label\)\{/);
  assert.doesNotMatch(OPENING_LAYOUT_CSS,/\:is\(\:is\(/);
});
