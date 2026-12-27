import assert from 'node:assert/strict';
import {test} from 'node:test';
import {openingLayout,coverPresentation,applyOpeningCover,applyOpeningCardCover} from '../src/opening-presentation.js';
import {createCoverSettings} from '../src/cover-settings.js';
import {applyDesign,createDesignEditor,normalizeDesign} from '../src/card-design.js';

function el(tag,className='',textContent=''){
  return {tag,className,textContent,children:[],attrs:{},dataset:{},style:{setProperty(key,value){this[key]=value}},classList:{add(){}},
    setAttribute(key,value){this.attrs[key]=value},append(...children){this.children.push(...children)}};
}
test('old and malformed settings retain classic layout and stable automatic covers',()=>{
  assert.equal(openingLayout(), 'classic');assert.equal(openingLayout('bad'),'classic');
  for(const id of ['gallery','catalog','dossier'])assert.equal(openingLayout(id),id);
  assert.deepEqual(coverPresentation(),{coverSlot:0,coverFocus:{x:50,y:50}});
  assert.deepEqual(coverPresentation({coverSlot:6,coverFocus:{x:-30,y:200}}),{coverSlot:0,coverFocus:{x:0,y:100}});
  assert.deepEqual(coverPresentation({coverSlot:'2',coverFocus:{x:'25',y:NaN}}),{coverSlot:0,coverFocus:{x:50,y:50}});
  const first=el('div'),second=el('div');applyOpeningCover(first,{},'body',3,{});applyOpeningCover(second,{},'body',3,{});
  assert.equal(first.style.backgroundImage,second.style.backgroundImage);
});
test('fixed cover slots survive filtering / machine seeds and custom images take priority',()=>{
  const cover=el('div'),entry={coverSlot:3,coverFocus:{x:20,y:75}};
  applyOpeningCover(cover,entry,'body',4,{});assert.equal(cover.style.backgroundImage,'var(--uos-default-cover-3)');assert.equal(cover.style.backgroundPosition,'20% 75%');
  applyOpeningCover(cover,entry,'other body',0,{});assert.equal(cover.style.backgroundImage,'var(--uos-default-cover-3)');
  applyOpeningCover(cover,{...entry,image:'https://example.com/cover.webp'},'body',4,{}, {shade:true});assert.match(cover.style.backgroundImage,/linear-gradient.*url\("https:\/\/example.com\/cover.webp"\)/);
  applyOpeningCover(cover,{...entry,image:'javascript:alert(1)'},'body',4,{});assert.equal(cover.style.backgroundImage,'var(--uos-default-cover-3)');
});
test('cover edits change only the supplied draft and refresh pressed states / focus',()=>{
  const saved={image:'https://example.com/a.webp',coverSlot:0},entry=structuredClone(saved);let changes=0;
  const settings=createCoverSettings({el,entry,onChange:()=>changes++});
  const [,choices,note,random,,controls,reset]=settings.element.children;
  assert.match(note.textContent,/自定义封面/);choices.children[3].onclick();
  assert.equal(entry.image,'');assert.equal(entry.coverSlot,3);assert.equal(choices.children[3].attrs['aria-pressed'],'true');
  assert.equal(saved.image,'https://example.com/a.webp');random.onclick();assert.notEqual(entry.coverSlot,3);assert.ok(entry.coverSlot>=1&&entry.coverSlot<=5);
  const x=controls.children[0].children[1];x.value='15';x.oninput();assert.equal(entry.coverFocus.x,15);
  reset.onclick();assert.deepEqual(entry.coverFocus,{x:50,y:50});assert.equal(x.value,'50');assert.equal(changes,4);
});

test('cover dimensions survive normalization and full-image fit remains separate from crop and layout',()=>{
  assert.deepEqual(coverPresentation({coverSize:'custom',coverHeight:800,coverFit:'contain'}),{
    coverSlot:0,coverFocus:{x:50,y:50},coverSize:'custom',coverHeight:540,coverFit:'contain',
  });
  assert.equal(coverPresentation({coverSize:'custom',coverHeight:'240'}).coverHeight,240);
  assert.equal(coverPresentation({coverSize:'unknown',coverFit:'stretch'}).coverSize,undefined);
  const cover=el('div');
  const card=el('article');
  applyOpeningCardCover(card,cover,{coverSize:'portrait',coverFit:'contain'},'body',0,{},{shade:true});
  assert.equal(cover.style.aspectRatio,'3 / 4');
  assert.equal(cover.style.backgroundSize,'100% 100%, contain');
  assert.equal(cover.style.backgroundRepeat,'no-repeat');
  applyOpeningCardCover(card,cover,{coverSize:'custom',coverHeight:320},'body',0,{});
  assert.equal(cover.style.height,'320px');assert.equal(cover.style.backgroundSize,'');
  applyOpeningCardCover(card,cover,{},'body',0,{});
  assert.equal(cover.style.height,'');assert.equal(cover.style.aspectRatio,'');
  const detail=el('div');
  applyOpeningCover(detail,{coverSize:'custom',coverHeight:320,coverFit:'contain'},'body',0,{});
  assert.equal(detail.style.height,undefined);assert.equal(detail.style.backgroundSize,'contain');
});

test('cover editor stores display mode and custom height only in the draft',()=>{
  const saved={coverSize:'square'},entry=structuredClone(saved);let changes=0;
  const settings=createCoverSettings({el,entry,onChange:()=>changes++});
  const [sizeField,fitField,modeField,heightField]=settings.element.children.at(-1).children;
  const [size,fit,height]=[sizeField,fitField,heightField].map(field=>field.children[0]);
  assert.equal(heightField.hidden,true);
  size.value='custom';size.onchange();assert.equal(heightField.hidden,false);
  height.value='20';height.onchange();assert.equal(height.value,'80');
  fit.value='contain';fit.onchange();
  const mode=modeField.children[0];mode.value='poster';mode.onchange();
  assert.deepEqual(entry,{coverSize:'custom',coverHeight:80,coverFit:'contain',coverStyle:'poster'});
  assert.deepEqual(saved,{coverSize:'square'});assert.equal(changes,4);
});

test('poster mode applies geometry to the whole card and switching back restores the default',()=>{
  const cover=el('div'),card=el('article');
  const entry={coverStyle:'poster',coverFit:'contain',coverSize:'custom',coverHeight:380,image:'https://example.com/portrait.webp'};
  assert.equal(coverPresentation(entry).coverStyle,'poster');
  assert.equal(applyOpeningCardCover(card,cover,entry,'body',0,{},{shade:true}),true);
  assert.equal(card.dataset.coverStyle,'poster');
  assert.equal(card.style.minHeight,'380px');assert.equal(cover.style.height,'');
  assert.equal(cover.style.backgroundImage,'url("https://example.com/portrait.webp")');
  assert.equal(cover.style.backgroundColor,'transparent');
  applyOpeningCardCover(card,cover,{coverStyle:'poster'},'body',0,{});
  assert.equal(card.style.aspectRatio,'');assert.equal(card.style.minHeight,'clamp(220px,55vw,280px)');
  applyOpeningCardCover(card,cover,{coverStyle:'poster',coverSize:'portrait'},'body',0,{});
  assert.equal(card.style.aspectRatio,'3 / 4');assert.equal(card.style.minHeight,'');
  assert.equal(applyOpeningCardCover(card,cover,{},'body',0,{}),false);
  assert.equal(card.style.aspectRatio,'');assert.equal(card.style.minHeight,'');assert.equal(cover.style.backgroundColor,'');
  assert.equal(card.dataset.coverStyle,undefined);
});

test('card width uses scoped grids and leaves the catalog in one column',()=>{
  const root=el('main');root.ownerDocument={createElement:el};
  root.dataset={};root.removeAttribute=()=>{};
  applyDesign(root,{cardWidth:'wide'});
  assert.match(root.children.at(-1).textContent,/:not\(\[data-layout=catalog\]\) :is\(\.uos-grid,\.uos-user-list\).*310px/);
  assert.equal(normalizeDesign({cardWidth:'unknown'}).cardWidth,undefined);
});

test('masthead opacity has a translucent default, is clamped, and stays per design',()=>{
  assert.equal(normalizeDesign().mastheadOpacity,48);
  assert.equal(normalizeDesign({mastheadOpacity:0}).mastheadOpacity,35);
  assert.equal(normalizeDesign({mastheadOpacity:120}).mastheadOpacity,100);
  assert.equal(normalizeDesign({mastheadOpacity:'83'}).mastheadOpacity,48);
  const root=el('main');root.ownerDocument={createElement:el};root.dataset={};
  applyDesign(root,{mastheadOpacity:81,opacity:42});
  assert.match(root.children.at(-1).textContent,/--uos-masthead-opacity:81%/);
  assert.match(root.children.at(-1).textContent,/var\(--panel,var\(--surface\)\) 42%/);
});

test('masthead slider edits the draft and requests a live preview',()=>{
  const design=normalizeDesign();
  let refreshed=0;
  const editor=createDesignEditor({el,design,fileField:()=>el('div'),refresh:()=>refreshed++});
  const art=editor.children.find(group=>group.children[0].textContent==='背景图片');
  const wrap=art.children.find(node=>node.children[0]?.textContent?.startsWith('页眉底衬强度'));
  const [label,input]=wrap.children;
  assert.equal(input.value,48);
  input.value='64';input.oninput();
  assert.equal(design.mastheadOpacity,64);
  assert.equal(label.textContent,'页眉底衬强度 · 64%');
  assert.equal(refreshed,1);
});

test('page palette reset reflects theme values and preserves independent draft settings',()=>{
  const design=normalizeDesign({accent:'#ff00ff',text:'#abcdef',font:'kai',shape:'round',coverAccent:'#771111'});
  const palette={accent:'#32659b',text:'#263b57',surface:'#f7faff'};
  let refreshed=0;
  const editor=createDesignEditor({el,design,palette,fileField:()=>el('div'),refresh:()=>refreshed++});
  const group=editor.children.find(node=>node.dataset.designGroup==='colors');
  const sample=group.children.find(node=>node.className==='uos-palette-sample');
  const [accent,text,surface]=group.children.filter(node=>node.className==='uos-color-line');
  const [,picker,code,reset]=accent.children;
  assert.equal(picker.value,'#ff00ff');
  assert.equal(surface.children[3].disabled,true);
  reset.onclick();
  assert.equal(design.accent,'');assert.equal(picker.value,palette.accent);
  assert.equal(code.textContent,'#32659B');assert.equal(reset.disabled,true);
  assert.equal(sample.style['--sample-accent'],palette.accent);
  assert.equal(design.text,'#abcdef');
  picker.value='#888888';picker.oninput();assert.equal(reset.disabled,false);
  const all=group.children.find(node=>node.className==='uos-color-footer').children[1];
  all.onclick();
  assert.equal(all.disabled,true);assert.equal(text.children[1].value,palette.text);
  const saved=normalizeDesign(design);
  assert.deepEqual([saved.accent,saved.text,saved.surface],['','','']);
  assert.deepEqual([saved.font,saved.shape,saved.coverAccent],['kai','round','#771111']);
  assert.equal(refreshed,3);
});
