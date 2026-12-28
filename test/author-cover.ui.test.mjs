// Exercise the real author template and mount at iframe widths used in Tavern.
// Chrome is preinstalled on the preview runner. No remote images or card data.
import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

function exercise(buildAuthorHtml,mountInDocument,themeIds){
  const check=(value,message)=>{if(!value)throw Error(message)};
  const widths=[320,360,390,440,900,1280];
  const frame=document.createElement('iframe');
  frame.height=900;
  document.body.append(frame);
  for(const w of widths){
    frame.width=w;
    const doc=frame.contentDocument;
    const model={
      title:'选择你的职高起点',subtitle:'选择一个开场，故事将从这里继续。',theme:'school',
      entries:[{title:'大姨-方晶颜开场',description:'喜欢喝酒的酒鬼大姨',names:'方晶颜',coverStyle:'poster',coverSize:'portrait'}],design:{effects:['petal']},storyMap:{nodes:[{id:'a',title:'主线'}]}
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
    const poster='.uos-poster-shell ',body=poster+'.uos-card-body';
    check(style(body).backdropFilter==='none'&&style(body+' strong').color==='rgb(255, 253, 247)','poster contrast '+w);
    if(w<=600){
      const shell=find('.uos-poster-shell'),next=shell.nextElementSibling;
      const bounds=()=>shell.getBoundingClientRect();
      const verifyActions=()=>{
        const preview=rect(poster+'.uos-card-preview-button'),star=rect(poster+'.uos-opening-favorite');
        check(preview.height>=44&&star.height>=44&&preview.width>=44&&preview.right<=star.left&&star.right<=bounds().right,'actions '+w);
        check(shell.scrollWidth<=shell.clientWidth+1&&bounds().right<=w,'no overflow '+w);
      };
      check(root.dataset.mobileLayout==='two'&&next.getBoundingClientRect().left>=bounds().right,'two columns '+w);
      check(rect(poster+'.uos-cover').width>=bounds().width-3&&bounds().height<360,'poster size '+w);
      check(style(poster+'.uos-card-names').display==='none','compact copy '+w);
      verifyActions();
      root.dataset.mobileLayout='wide';
      check(next.getBoundingClientRect().top>=bounds().bottom&&rect(poster+'.uos-cover').left>bounds().left+65,'wide row '+w);
      check(style(poster+'.uos-card-names').display==='flex','wide cast '+w);
      verifyActions();
      const headline=find(body+' strong'),old=headline.textContent;
      headline.textContent='超长开场白标题'.repeat(12);
      check(rect(body+' strong').height<=52,'two line title '+w);
      headline.textContent=old;root.dataset.mobileLayout='two';
    }else check(style(body).backgroundImage.includes('linear-gradient'),'desktop shade '+w);
    if([320,390,900].includes(w)){
      const colors=new Set(),card=find(poster+'.uos-card');
      for(const id of themeIds){
        root.dataset.theme=id;
        const shade=style('.uos-masthead').getPropertyValue('--shade').trim();
        const photo=style(body).getPropertyValue('--photo-base').trim();
        colors.add(shade);
        check(photo&&style(body).backgroundImage.includes('gradient'),'poster gradient '+id);
        check(header.scrollWidth<=header.clientWidth+1&&rect('.uos-search>input').height>=44,'theme bounds '+id+' '+w);
        if(w<=600){
          for(const layout of ['wide','two']){
            root.dataset.mobileLayout=layout;
            const star=rect(poster+'.uos-opening-favorite'),button=rect(poster+'.uos-card-preview-button');
            check(star.height>=44&&button.width>=44&&star.left>=button.right&&star.right<=w,'theme actions '+id+' '+w);
          }
        }
      }
      check(colors.size===themeIds.length,'distinct themes '+w);
      card.style.setProperty('--uos-poster-title-color','#01abcd');
      root.dataset.theme='school';
      check(style(body+' strong').color==='rgb(1, 171, 205)','custom poster priority');
      card.style.removeProperty('--uos-poster-title-color');
    }
    const toggle=find('.uos-motion-toggle'),previous=toggle.title;
    toggle.click();check(previous!==toggle.title,'motion toggle');
    find('.uos-more summary').click();
    check(rect('[data-generate-opening]').width>0&&rect('.uos-more-panel').left>=0,'menu '+w);
    doc.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
    check(!find('.uos-more').open,'Escape');
    // Exercise the real detached settings sheet, not just the title renderer.
    const oldHeight=rect('h1').top,artBox=rect('.uos-masthead .uos-background-art'),introTop=rect('[data-subtitle]').top;
    root.style.setProperty('--uos-cover-reveal','40','important');
    check(Math.abs(rect('h1').top-oldHeight+96)<1,'reveal moves title '+w);
    for(const value of [0,70,100]){
      root.style.setProperty('--uos-cover-reveal',String(value),'important');
      const box=rect('.uos-masthead .uos-background-art'),delta=(value-100)*1.6;
      check(Math.abs(box.height-artBox.height)<1&&box.width===artBox.width&&box.top===artBox.top,'fixed artwork '+w);
      check(Math.abs(rect('h1').top-oldHeight-delta)<1&&Math.abs(rect('[data-subtitle]').top-introTop-delta)<1,'copy offset '+w);
    }
    root.style.removeProperty('--uos-cover-reveal');
    // Size the host BEFORE mounting: this determines the initial route in the popup.
    const viewport=document.createElement('iframe');
    viewport.width=w;viewport.height=900;document.body.append(viewport);
    root.__uosHostDocument=viewport.contentDocument;
    find('[data-settings-button]').onclick();
    const sheet=viewport.contentDocument.querySelector('iframe[data-uos-frame]');
    check(sheet,'settings popup '+w);
    check(sheet.offsetWidth<=w,'popup width '+w);
    const panel=sheet.contentDocument;
    function checkPinned(selector){
      const dock=panel.querySelector(selector),scroll=panel.querySelector('.sw-main');
      check(dock?.offsetHeight>0,'visible preview '+selector+' '+w);
      // On desktop the sticky element includes a caption above the image.
      const anchor=dock.closest('.sw-card-side')||dock;
      scroll.scrollTop+=anchor.getBoundingClientRect().top-scroll.getBoundingClientRect().top+10;
      const first=dock.getBoundingClientRect().top,start=scroll.scrollTop;
      scroll.scrollTop+=80;
      check(scroll.scrollTop>start+50&&Math.abs(dock.getBoundingClientRect().top-first)<1&&first>=0,'pinned '+selector+' '+w+' '+[start,scroll.scrollTop,first,dock.getBoundingClientRect().top,scroll.clientHeight,scroll.scrollHeight]);
      scroll.scrollTop=0;
    }
    const desk=panel.querySelector('.sw-author'),route=id=>panel.querySelector('button[data-route="'+id+'"]').click();
    const desktop=panel.defaultView.innerWidth>=880;
    check(desk?.dataset.route===(desktop?'edit':'home'),'settings directory '+w+' '+desk?.dataset.route+' '+panel.defaultView.innerWidth);
    if(!desktop)route('edit');
    const pop=panel.querySelector('.sw-pop');pop.click();
    const filter=panel.querySelector('.sw-picker input');
    filter.value='02';filter.dispatchEvent(new Event('input',{bubbles:true}));
    check(panel.querySelectorAll('.sw-pick').length===1,'filter opening '+w);
    panel.querySelector('.sw-pick').click();check(pop.textContent.startsWith('02'),'pick opening '+w);
    pop.click();panel.querySelector('.sw-pick').click();
    if(!desktop)panel.querySelector('.sw-back').click();
    const finderInput=panel.querySelector('.uos-settings-finder input');
    function jump(term){
      finderInput.value=term;finderInput.dispatchEvent(new Event('input',{bubbles:true}));
      const match=panel.querySelector('.uos-find-results button');
      check(match,'find '+term+' '+w);match.click();
    }
    const part=id=>panel.querySelector('[data-page-part="'+id+'"]').click();
    jump('字号');
    const posterSettings=panel.querySelector('.uos-settings-entry[open] .uos-poster-style-settings');
    check(posterSettings.open&&posterSettings.offsetHeight>0,'open typography '+w);
    checkPinned('.uos-settings-entry[open] .uos-preview-dock');
    if(!desktop)panel.querySelector('.sw-back').click();
    jump('页面配色');
    const picker=panel.querySelector('[aria-label="页面强调色"]');
    const restore=panel.querySelector('button[aria-label="页面强调色随主题"]');
    check(picker.offsetWidth>0&&picker.value==='#32659b'&&restore.disabled,'theme palette '+w);
    picker.value='#010203';picker.dispatchEvent(new Event('input',{bubbles:true}));
    part('layout');part('colors');
    check(picker.value==='#010203'&&!restore.disabled,'preserve custom color '+w);
    restore.click();
    check(picker.value==='#32659b'&&restore.disabled&&restore.textContent==='已随主题','restore accent '+w);
    const colors=panel.querySelector('[data-page-section=colors]');
    check(colors.scrollWidth<=colors.clientWidth+1,'palette width '+w);
    panel.querySelector('.sw-main').scrollTop=0;
    part('header');
    const titleSwitch=panel.querySelector('.uos-branding-options input[aria-label*="大标题"]');
    const centerY=s=>rect(s).top+rect(s).height/2;
    titleSwitch.click();
    check(!rect('.uos-cover-id .uos-brand-copy').height&&rect('[data-card-name]').height>0,'hide brand title '+w);
    check(Math.abs(centerY('[data-card-name]')-centerY('.uos-cover-id .uos-brand-avatar'))<1,'center name beside mascot '+w);
    check(Math.abs(centerY('[data-card-name]')-centerY('.uos-cover-bar .uos-actions'))<1,'center name beside actions '+w);
    titleSwitch.click();
    check(rect('[data-card-name]').bottom<=rect('.uos-cover-id .uos-brand-copy').top&&rect('.uos-cover-id .uos-brand-copy').height>0,'restore two lines '+w);
    part('layout');
    const wide=panel.querySelector('[data-phone=wide]'),two=panel.querySelector('[data-phone=two]');
    check(two.getAttribute('aria-pressed')==='true','default layout '+w);
    wide.click();
    check(wide.getAttribute('aria-pressed')==='true'&&two.getAttribute('aria-pressed')==='false'&&root.dataset.mobileLayout==='two','draft layout '+w);
    two.click();
    part('cover');
    const studio=panel.querySelector('.uos-studio'),inside=s=>studio.querySelector(s);
    check(studio.open&&studio.clientWidth>0&&studio.scrollWidth<=studio.clientWidth+1,'studio width '+w);
    check(panel.defaultView.getComputedStyle(studio).getPropertyValue('--shade').trim()===style('.uos-masthead').getPropertyValue('--shade').trim(),'studio palette '+w);
    checkPinned('.uos-studio .uos-preview-dock');
    const custom=inside('[aria-label="底衬色代码"]');
    custom.value='#1d1427';custom.dispatchEvent(new Event('input',{bubbles:true}));
    check(inside('.uos-studio-art').style.getPropertyValue('--shade')==='#1d1427','shade input '+w);
    inside('[aria-label="底衬色随主题"]').click();
    check(inside('.uos-studio-art').style.getPropertyValue('--shade')==='#f3f7ff','restore shade '+w);
    const input=studio.closest('.uos-settings-group').querySelector('.uos-field input');
    input.value='哈哈哈哈哈哈哈哈哈哈哈哈';input.dispatchEvent(new Event('input',{bubbles:true}));
    const keys=studio.querySelectorAll('.uos-studio-letters button');
    check(keys.length===12&&keys[8].getAttribute('aria-pressed')==='true','automatic tail '+w);
    const command=name=>[...studio.querySelectorAll('button')].find(n=>n.textContent===name).click();
    command('取消选择');keys[1].click();keys[5].click();
    inside('[data-effect=glow]').click();inside('[data-effect=gradient]').click();
    const preview=inside('.uos-studio-title');
    check(preview.textContent===input.value&&preview.querySelectorAll('[data-fx~="glow"] .uos-title-ink').length===2,'disjoint effects '+w);
    check(preview.querySelector('[data-fx~="arc"]').textContent.length===4,'keep untouched tail '+w);
    check(inside('.uos-studio-letters').scrollWidth<=inside('.uos-studio-letters').clientWidth+1,'letters fit '+w);
    const artHeight=()=>inside('.uos-studio-art').offsetHeight;
    command('靠上');const compact=artHeight(),start=preview.getBoundingClientRect().top;command('靠下');
    check(inside('.uos-studio-range').value==='100'&&artHeight()===compact&&preview.getBoundingClientRect().top>start+100*inside('.uos-studio-art').getBoundingClientRect().height/compact,'preview position '+w);
    command('偏下');command('恢复默认');
    check(inside('.uos-studio-range').value==='100'&&!preview.querySelector('.uos-title-ink'),'restore default '+w);
    check(find('[data-title]').textContent===model.title,'draft isolation '+w);
    root.__uosDispose();viewport.remove();
    model.storyMap=null;model.title='<img src=x>测试标题'.repeat(8);
    model.subtitle='长导语'.repeat(85);model.design={mobileLayout:'wide',coverReveal:10,titleEffects:[['arc','spark','tint','glow','gradient','outline']],mastheadOpacity:35,text:'#030303',accent:'#111111'};
    card.data.alternate_greetings=[];
    doc.open();doc.write(buildAuthorHtml(model,0));doc.close();
    mountInDocument(doc,helper);
    check(find('.uos-display-mode').hidden&&!find('h1 img')&&find('h1').textContent===model.title.slice(0,100),'empty or unsafe title');
    check(find('[data-title] [data-fx~="outline"] .uos-title-ink')?.textContent==='<'&&
      style('[data-title]').getPropertyValue('--uos-cover-reveal').trim()==='10','restore saved design '+w);
    check(find('[data-uos]').dataset.mobileLayout==='wide','restore wide layout '+w);
    check(rect('[data-subtitle]').bottom<rect('[data-opening-count]').top,'long text '+w);
    check(find('[data-count-value]').textContent==='00','empty count');
    find('[data-uos]').__uosDispose();
  }
  return widths.join(', ');
}

// Start at the host entry point: direct mountInDocument tests cannot catch
// Tavern replacing the first message or an attached iframe losing its document.
function exerciseAuthorLifecycle(mountAuthorSelector){
  const check=(ok,label)=>{if(!ok)throw Error('author lifecycle: '+label)};
  const chat=document.createElement('div');chat.id='chat';
  chat.innerHTML='<div class="mes" mesid="0"><div class="mes_text_container"><div class="mes_text">原始选择页</div></div></div>';
  document.body.append(chat);
  const card={avatar:'lifecycle.png',data:{first_mes:'<UniversalOpeningSelector/>',alternate_greetings:['正式开场']}};
  const ctx={characters:[card],characterId:0,chatId:'initial'};
  window.SillyTavern={getContext:()=>ctx};
  let last=0,swipe=0,pending=false;
  const helper={getLastMessageId:()=>last,getCharWorldbookNames:()=>({primary:null,additional:[]}),
    getChatMessages:()=>pending?[]:[{role:'assistant',swipe_id:swipe,swipes:[card.data.first_mes,'正式开场']}]};
  const api=mountAuthorSelector(document,helper,{showSetupHints:true});
  const frame=()=>chat.querySelector('iframe[data-uos-author-frame]');
  const live=()=>chat.querySelectorAll('iframe[data-uos-author-frame]').length===1&&
    frame().contentDocument.querySelector('[data-uos-mounted="1"] .uos-masthead')&&frame().getBoundingClientRect().height>=420;
  const text=()=>chat.querySelector('.mes_text');
  try{
    check(live(),'initial mount');
    const initial=frame();
    const input=initial.contentDocument.querySelector('.uos-search input');
    input.value='草稿';
    text().innerHTML='<p>刷新后的选择页</p>';api.scan();
    check(frame()===initial&&live()&&input.isConnected&&input.value==='草稿','preserve on body rewrite');
    text().replaceWith(text().cloneNode(true));api.scan();
    check(live()&&frame()===initial&&getComputedStyle(text()).display==='none','replace text element');
    pending=true;api.scan();
    check(frame()===initial&&live(),'incomplete snapshot');
    pending=false;api.scan();
    initial.contentDocument.body.replaceChildren();api.scan();
    check(frame()!==initial&&live(),'empty iframe recovery');
    const mes=chat.querySelector('.mes');
    mes.replaceWith(mes.cloneNode(true));api.scan();
    check(live(),'cloned message leaves exactly one live frame');
    frame().remove();api.scan();check(live(),'removed frame recovery');
    swipe=1;text().textContent='正式开场';api.scan();
    check(!frame()&&getComputedStyle(text()).display!=='none'&&text().textContent==='正式开场','reveal latest host content');
    swipe=0;ctx.chatId='fresh';api.scan();check(live(),'new chat');
    pending=true;ctx.chatId='different';api.scan();check(!frame(),'no snapshot reuse across chats');
    pending=false;api.scan();check(live(),'entry restored');
    last=1;api.scan();check(!frame(),'continued chat');
    last=0;api.scan();check(live(),'return to first message');
  }finally{api.close()}
  check(!frame()&&getComputedStyle(text()).display!=='none','unmount');
  chat.remove();
}

function exercisePlayer(mountPlayerSelector){
  function check(ok,name){if(!ok)throw Error('player '+name+' at '+innerWidth)}
  const chat=document.createElement('div');chat.id='chat';
  chat.innerHTML='<article class="mes" mesid="0"></article>';document.body.append(chat);
  const card={avatar:'settings-test.png',data:{name:'测试',first_mes:'天台',alternate_greetings:['教室'],extensions:{}}};
  const helper={getLastMessageId:()=>0,getChatMessages:()=>[{role:'assistant',swipe_id:0,swipes:['天台','教室']}],setChatMessages(){},getCharWorldbookNames:()=>({})};
  window.SillyTavern={getContext:()=>({characters:[card],characterId:0})};
  const api=mountPlayerSelector(document,helper);
  try{
    document.querySelector('.uos-user-trigger').click();
    const page=document.querySelector('.uos-user-panel'),get=selector=>page.querySelector(selector);
    const head=get('.uos-masthead'),cards=page.querySelectorAll('.uos-grid .uos-card-shell');
    check(head.querySelector('h1').textContent==='选择故事的起点'&&get('[data-count-value]').textContent==='02','ordinary cover');
    check(head.offsetHeight>300&&getComputedStyle(head).display==='flex','scoped cover styles');
    check(get('.uos-user-close').getBoundingClientRect().left>=get('.uos-actions').getBoundingClientRect().right-1,'toolbar clearance');
    check(page.scrollWidth<=page.clientWidth+2,'no horizontal page overflow '+page.scrollWidth+'/'+page.clientWidth);
    check(cards.length===2&&cards[0].querySelector('.uos-card').disabled&&!cards[1].querySelector('.uos-card').disabled,'current opening');
    check(cards[0].querySelector('.uos-card-preview-button').offsetHeight>0&&cards[0].querySelector('.uos-opening-favorite').offsetWidth>0,'card controls');
    if(innerWidth<=600){
      check(cards[1].offsetLeft>cards[0].offsetLeft,'two columns');
      page.dataset.mobileLayout='wide';
      check(cards[1].offsetTop>cards[0].offsetTop&&cards[0].offsetWidth>page.clientWidth*.8,'wide layout');
      page.dataset.mobileLayout='two';
    }
    const query=get('[aria-label="搜索开场"]');query.value='教室';query.dispatchEvent(new Event('input'));
    check(page.querySelectorAll('.uos-card-shell').length===1&&get('.uos-card-shell .uos-number').textContent==='02','original index');
    query.value='';query.dispatchEvent(new Event('input'));
    document.querySelector('[aria-controls="uos-player-settings"]').click();
    const settings=document.querySelector('#uos-player-settings'),q=s=>settings.querySelector(s);
    const wide=innerWidth>=880;
    check(settings.offsetHeight>0&&settings.dataset.section===(wide?'theme':'home'),'initial route');
    const verify=key=>{
      const main=q('.sw-main');
      check(main.clientWidth>0&&main.scrollWidth<=main.clientWidth+2,key+' width '+main.scrollWidth+'/'+main.clientWidth);
    };
    verify('settings');
    if(!wide)q('.sw-home .sw-banner').click();
    q('.sw-themes [data-swatch=ancient]').click();
    check(document.querySelector('.uos-user-panel').dataset.theme==='ancient','theme');
    q('.sw-appearance .sw-link').click();
    check(settings.querySelectorAll('.sw-theme:not([hidden])').length===17,'all themes');
    if(!wide)q('.sw-back').click();
    q('.sw-layout [data-value=gallery]').click();
    check(document.querySelector('.uos-user-panel').dataset.layout==='gallery','layout');
    q((wide?'.sw-nav':'.sw-jumps')+' [data-section=edits]').click();
    const input=q('.sw-edit-box input');
    input.value='新标题';input.dispatchEvent(new Event('input',{bubbles:true}));
    check(q('.sw-list-sample strong').textContent==='新标题','live card');
    const box=q('.sw-edit-box'),names=box.querySelectorAll('input')[1],toggle=box.querySelectorAll('.sw-link')[1];
    names.value='白露、杨帆';names.dispatchEvent(new Event('input',{bubbles:true}));
    toggle.click();toggle.click();check(names.value==='白露、杨帆','restore hidden names');
    const pick=q('.sw-entry-edit select');pick.selectedIndex=1;pick.onchange();
    check(q('.sw-edit-box').hidden&&input.value==='新标题','retain unsaved');
    verify('edit');
    q('.sw-local-bar .sw-primary').click();
    check(document.querySelector('.uos-user-list').textContent.includes('新标题')&&!Object.keys(card.data.extensions).length,'local only');
  }finally{api.close();chat.remove()}
}

const dir=mkdtempSync(join(tmpdir(),'uos-cover-'));
try{
  await build({stdin:{resolveDir:process.cwd(),contents:`
    import {THEME_IDS} from './src/themes.js';
    import {buildAuthorHtml} from './src/author-template.js';
    import {mountInDocument} from './src/selector.js';
    import {mountAuthorSelector} from './src/author.js';
    import {mountPlayerSelector} from './src/player.js';
    try {
      (${exercisePlayer.toString()})(mountPlayerSelector);
      if(innerWidth>=880){
        (${exerciseAuthorLifecycle.toString()})(mountAuthorSelector);
        document.title='PASS '+(${exercise.toString()})(buildAuthorHtml,mountInDocument,THEME_IDS);
      }else document.title='PASS player mobile';
    }
    catch(e){document.title='FAIL '+e.message+' '+e.stack?.slice(0,350)}
  `},bundle:true,outfile:join(dir,'check.js')});
  const page=join(dir,'index.html');
  writeFileSync(page,'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="img-src data:; connect-src \'none\'"><title>not executed</title><body><script src="check.js"></script>');
  for(const size of ['320,800','390,900','1360,1060']){
  const html=execFileSync(process.env.UOS_CHROMIUM_EXECUTABLE||'google-chrome',
    ['--headless','--window-size='+size,'--disable-gpu','--disable-background-networking','--user-data-dir='+join(dir,'profile'),'--dump-dom',pathToFileURL(page).href],
    {encoding:'utf8',timeout:45000,maxBuffer:4*1024*1024,stdio:['ignore','pipe','pipe']});
  const title=html.match(/<title>([^<]*)<\/title>/)?.[1];
  assert.match(title||'',/^PASS /);
  assert.match(title,!size.startsWith('1360')?/player mobile/:/1280/);
  console.log('Settings passed',size,title.slice(5));
  }
}finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
