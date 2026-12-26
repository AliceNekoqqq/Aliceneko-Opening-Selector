// Exercise the real author template and mount at iframe widths used in Tavern.
// Chrome is preinstalled on the preview runner. No remote images or card data.
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

function exercise(buildAuthorHtml,mountInDocument){
  const check=(value,message)=>{if(!value)throw Error(message)};
  const widths=[320,360,390,440,900,1280];
  const frame=document.createElement('iframe');
  frame.height=900;
  document.body.append(frame);
  for(const w of widths){
    frame.width=w;
    const doc=frame.contentDocument;
    const model={
      title:'选择你的职高起点',subtitle:'选择一个开场，故事将从那里继续。',theme:'school',
      design:{effects:['petal']},storyMap:{nodes:[{id:'a',title:'主线'}]}
    };
    doc.open();doc.write(buildAuthorHtml(model,8));doc.close();
    const card={avatar:'demo.png',data:{name:'示例角色',first_mes:'<UniversalOpeningSelector/>',
      alternate_greetings:Array.from({length:8},(_,i)=>'开场'+i),extensions:{}}};
    const ctx={characters:[card],characterId:0};
    window.SillyTavern={getContext:()=>ctx};
    const helper={getCharWorldbookNames:()=>({primary:null,additional:[]}),getLastMessageId:()=>0,
      getChatMessages:()=>[{role:'assistant',swipe_id:0,swipes:[card.data.first_mes,...card.data.alternate_greetings]}]};
    check(mountInDocument(doc,helper),'mount');
    const find=s=>doc.querySelector(s),root=find('[data-uos]'),header=find('.uos-masthead');
    const rect=s=>find(s).getBoundingClientRect();
    check(find('[data-count-value]').textContent==='08','count');
    check(header.clientWidth>=w-24&&header.scrollWidth<=header.clientWidth+1,'cover width '+w);
    check(rect('.uos-cover-bar').bottom<rect('h1').top,'clear illustration '+w);
    check(rect('.uos-opening-count').right<=rect('.uos-display-mode').left||
      rect('.uos-opening-count').bottom<=rect('.uos-display-mode').top,'mode overlap '+w);
    check(rect('button[data-mode=cards]').height>=44,'mode touch target '+w);
    const style=(s,pseudo)=>doc.defaultView.getComputedStyle(find(s),pseudo);
    const fade=()=>parseFloat(style('.uos-masthead','::after').height);
    const search=rect('.uos-search>input'),person=rect('.uos-search>select'),favorites=rect('.uos-favorites-filter');
    check(Math.abs(search.top-rect('.uos-masthead').bottom)<1,'no seam before search '+w);
    check(style('.uos-masthead','::after').backgroundImage.includes('linear-gradient')&&
      fade()>favorites.bottom-search.top,'cover fade reaches filters '+w);
    check(person.right<=favorites.left&&Math.abs(person.top-favorites.top)<1,'filter row '+w);
    check(w<=600?search.bottom<=person.top:search.right<=person.left,'responsive search '+w);
    check([search,person,favorites].every(box=>box.height>=44&&box.left>=0&&box.right<=header.clientWidth+1),'filter bounds '+w);
    check(find('.uos-search').scrollWidth<=find('.uos-search').clientWidth+1,'filter overflow '+w);
    find('.uos-blind-trigger').hidden=true;find('.uos-blind-range-trigger').hidden=true;
    check(fade()<=rect('.uos-results').top-search.top+1,'no fade over results '+w);
    find('.uos-blind-trigger').hidden=false;find('.uos-blind-range-trigger').hidden=false;
    find('[data-player]').hidden=false;
    check(fade()===108,'music transition '+w);
    find('[data-player]').hidden=true;
    find('button[data-mode=map]').click();
    check(fade()===108,'map transition '+w);
    check(root.dataset.displayMode==='map'&&find('.uos-search').hidden,'map mode');
    find('button[data-mode=cards]').click();
    check(!find('.uos-search').hidden,'cards mode');
    const toggle=find('.uos-motion-toggle'),previous=toggle.title;
    toggle.click();check(previous!==toggle.title,'motion toggle');
    find('.uos-more summary').click();
    check(rect('[data-generate-opening]').width>0&&rect('.uos-more-panel').left>=0,'menu '+w);
    doc.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
    check(!find('.uos-more').open,'Escape');
    root.__uosDispose();
    model.storyMap=null;model.title='<img src=x>测试标题'.repeat(8);
    model.subtitle='长导语'.repeat(85);model.design={mastheadOpacity:35,text:'#030303',accent:'#111111'};
    card.data.alternate_greetings=[];
    doc.open();doc.write(buildAuthorHtml(model,0));doc.close();
    mountInDocument(doc,helper);
    check(find('.uos-display-mode').hidden&&!find('h1 img')&&find('h1').textContent===model.title.slice(0,100),'empty or unsafe title');
    check(rect('[data-subtitle]').bottom<rect('[data-opening-count]').top,'long text '+w);
    check(find('[data-count-value]').textContent==='00','empty count');
    find('[data-uos]').__uosDispose();
  }
  return widths.join(', ');
}

const dir=mkdtempSync(join(tmpdir(),'uos-cover-'));
try{
  await build({stdin:{resolveDir:process.cwd(),contents:`
    import {buildAuthorHtml} from './src/author-template.js';
    import {mountInDocument} from './src/selector.js';
    try { document.title='PASS '+(${exercise.toString()})(buildAuthorHtml,mountInDocument) }
    catch(e){document.title='FAIL '+e.message+' '+e.stack?.slice(0,350)}
  `},bundle:true,outfile:join(dir,'check.js')});
  const page=join(dir,'index.html');
  writeFileSync(page,'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="img-src data:; connect-src \'none\'"><title>not executed</title><body><script src="check.js"></script>');
  const html=execFileSync(process.env.UOS_CHROMIUM_EXECUTABLE||'google-chrome',
    ['--headless','--disable-gpu','--disable-background-networking','--user-data-dir='+join(dir,'profile'),'--dump-dom',pathToFileURL(page).href],
    {encoding:'utf8',timeout:45000,maxBuffer:4*1024*1024,stdio:['ignore','pipe','pipe']});
  const title=html.match(/<title>([^<]*)<\/title>/)?.[1];
  assert.match(title||'',/^PASS /);
  console.log('Cover passed at',title.slice(5));
}finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
