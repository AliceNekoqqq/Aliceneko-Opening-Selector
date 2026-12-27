import assert from 'node:assert/strict';
import test from 'node:test';
import {titleRows,titleLetters,titleRuns,rebaseTitleEffects,paintTitle} from '../src/title-effects.js';
import {normalizeDesign,applyDesign} from '../src/card-design.js';
import {createCoverStudio} from '../src/cover-studio.js';

function fixture(){
  const doc={createElement:tag=>el(tag),defaultView:{getComputedStyle:()=>({getPropertyValue:()=>''})}};
  function el(tag,className='',content=''){
    return {tag,className,ownerDocument:doc,children:[],dataset:{},attrs:{},
      style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this.attrs[k]=v},
      get textContent(){return content+this.children.map(child=>child.textContent).join('')},
      set textContent(v){content=v;this.children=[]},
      replaceChildren(...nodes){content='';this.children=nodes},
      append(...nodes){this.children.push(...nodes)}};
  }
  return el;
}
test('old titles follow the automatic suffix, explicit plain text stays plain',()=>{
  assert.deepEqual(titleRuns('选择你的职高起点'),[{text:'选择你的',effects:''},{text:'职高起点',effects:'tint arc spark'}]);
  assert.deepEqual(titleRuns('哈哈哈哈哈哈',[]),[{text:'哈哈哈哈哈哈',effects:''}]);
  assert.deepEqual(titleLetters('字👨‍👩‍👧‍👧e\u0301字'),['字','👨‍👩‍👧‍👧','e\u0301','字']);
  assert.deepEqual(rebaseTitleEffects('猫与花','小猫与花',[['glow'],[],['arc']]),[[],['glow'],[],['arc']]);
  assert.deepEqual(rebaseTitleEffects('春日故事','春日',[[],['spark'],['tint'],[]]),[[],['spark']]);
});
test('cover reveal and title effects are bounded, allowlisted, copied and persisted',()=>{
  assert.equal(normalizeDesign().coverReveal,100);
  assert.equal(normalizeDesign({coverReveal:70}).coverReveal,70);
  assert.equal(normalizeDesign({coverReveal:130}).coverReveal,100);
  assert.equal(normalizeDesign({coverReveal:-2}).coverReveal,0);
  assert.equal(normalizeDesign({coverReveal:'url(x)'}).coverReveal,100);
  const raw={coverReveal:0,titleEffects:[['arc','arc','glow','unexpected'],null,{},...Array(100).fill(['spark'])]};
  const result=normalizeDesign(raw);
  assert.deepEqual(result.titleEffects.slice(0,3),[['glow','arc'],[],[]]);
  assert.equal(result.titleEffects.length,100);
  raw.titleEffects[0].pop();assert.equal(result.titleEffects[0].length,2);
  assert.deepEqual(normalizeDesign(JSON.parse(JSON.stringify(result))),result);
  const el=fixture(),root=el('main');applyDesign(root,result);
  assert.match(root.children[0].textContent,/--uos-cover-reveal:0!/);
});
test('the same title repaints when only effects change, without parsing markup',()=>{
  const el=fixture(),heading=el('h1'),text='<img>哈哈';
  paintTitle(heading,text,[]);assert.equal(heading.textContent,text);
  paintTitle(heading,text,[['gradient','arc'],[],[],[],[],['glow'],['glow']]);
  assert.equal(heading.textContent,text);assert.equal(heading.children.length,3);
  assert.equal(heading.children[0].dataset.fx,'gradient arc');
  assert.equal(heading.children[2].textContent,'哈哈');
  assert.equal(heading.children[2].dataset.fx,'glow');
});
test('studio edits disjoint positions, toggles combinations, clears just the selection and resets',()=>{
  const el=fixture(),draft={title:'哈'.repeat(12),design:normalizeDesign()};
  let refreshed=0;
  const editor=createCoverStudio({el,draft,root:el('main'),theme:'school',refresh:()=>refreshed++});
  const all=node=>[node,...node.children.flatMap(all)];
  const nodes=()=>all(editor.element),byLabel=t=>nodes().find(n=>n.attrs['aria-label']===t);
  const action=t=>nodes().find(n=>n.tag==='button'&&n.textContent===t).onclick();
  const choose=i=>byLabel('第 '+i+' 个字，哈').onclick();
  assert.equal(byLabel('星芒').attrs['aria-pressed'],'true');
  action('取消选择');choose(2);choose(7);
  byLabel('渐变').onclick();byLabel('柔光').onclick();choose(7);byLabel('描边').onclick();
  const saved=normalizeDesign(JSON.parse(JSON.stringify(draft.design)));
  assert.deepEqual(saved.titleEffects[1],['gradient','glow','outline']);
  assert.deepEqual(saved.titleEffects[6],['gradient','glow']);
  assert.deepEqual(saved.titleEffects[9],['tint','arc','spark']);
  choose(7);assert.equal(byLabel('描边').attrs['aria-pressed'],'mixed');
  action('清除所选特效');assert.deepEqual(draft.design.titleEffects[1],[]);
  assert.deepEqual(draft.design.titleEffects[9],['tint','arc','spark']);
  editor.setTitle('春'+draft.title);assert.deepEqual(draft.design.titleEffects[10],['tint','arc','spark']);
  action('偏下');assert.equal(draft.design.coverReveal,70);
  action('恢复默认');assert.equal(draft.design.coverReveal,100);
  assert.equal(draft.design.titleEffects,undefined);
  assert.equal(titleRows(draft.title,draft.design.titleEffects).filter(i=>i.length).length,4);
  assert.ok(refreshed>4);
});
test('mobile layout round-trips and defaults to two columns for legacy cards',()=>{
  for(const [mobileLayout,expected] of [['wide','wide'],['two','two'],[null,'two'],['bogus','two']]){
    const root=fixture()('main');
    applyDesign(root,JSON.parse(JSON.stringify(normalizeDesign({mobileLayout}))));
    assert.equal(root.attrs['data-mobile-layout'],expected);
  }
});
test('independent cover colors survive normalization, support per-field reset and reject invalid values',()=>{
  const el=fixture(),root=el('main'),draft={title:'开场故事',design:normalizeDesign({coverInk:'url(bad)'})};
  root.dataset.theme='school';
  assert.equal(draft.design.coverInk,undefined);
  const studio=createCoverStudio({el,draft,root,refresh(){}});
  const all=node=>[node,...node.children.flatMap(all)],nodes=all(studio.element);
  const field=label=>nodes.find(n=>n.attrs['aria-label']===label);
  const enter=(label,value)=>{const input=field(label);input.value=value;input.oninput()};
  enter('底衬色代码','1d1427');
  assert.equal(field('底衬色').value,'#1d1427');
  assert.equal(field('文字色').value,'#ffffff');
  enter('文字色','#fffbf8');enter('强调色','#F6A7B1');
  const result=normalizeDesign(JSON.parse(JSON.stringify(draft.design)));
  assert.equal(result.coverAccent,'#f6a7b1');
  applyDesign(root,result);
  const css=root.children[0].textContent;
  for(const value of ['--shade:#1d1427','--cover-ink:#fffbf8','--finish-emphasis:#f6a7b1'])assert.ok(css.includes(value));
  field('强调色随主题').onclick();
  assert.equal(draft.design.coverAccent,undefined);assert.equal(draft.design.coverShade,'#1d1427');
  nodes.find(n=>n.textContent==='全部随主题'&&n.tag==='button').onclick();
  assert.equal(field('底衬色').value,'#f3f7ff');
  assert.equal(draft.design.coverInk,undefined);
});
