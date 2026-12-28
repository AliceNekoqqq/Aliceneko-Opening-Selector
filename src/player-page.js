import {coverIcon,renderAuthorCover,bindCoverMenu} from './author-cover.js';
import {createAuthorOpeningCard} from './author-opening-card.js';
import {createBrandMark} from './brand-mark.js';

// The player mounts in the host dialog. Reuse the reader-facing artwork and
// typography while keeping author-only actions out of the player toolbar.
export function createPlayerCover({el,panel,session,config,cardName,count,themeSelect,layoutSelect,settingsButton,peopleButton,generateOpening,versionBadge,moduleHelp,close}){
  const symbol=(node,name,label)=>{
    node.title=label;node.setAttribute('aria-label',label);
    node.innerHTML=coverIcon(name); // Static icon paths only.
    return node;
  };
  const rail=el('div','uos-user-rail');
  rail.append(symbol(close,'close','关闭'));
  const head=el('header','uos-masthead'),art=el('div','uos-background-art uos-user-background');
  art.setAttribute('aria-hidden','true');
  const bar=el('div','uos-cover-bar'),id=el('div','uos-cover-id'),name=el('strong');
  name.dataset.cardName='';id.append(createBrandMark(el).element,name);
  const actions=el('div','uos-actions'),motion=el('div','uos-motion-slot');
  actions.setAttribute('role','group');actions.setAttribute('aria-label','选择页工具');
  const theme=el('label','uos-player-theme');
  theme.innerHTML=coverIcon('theme');theme.title='切换主题';theme.append(themeSelect);
  const more=el('details','uos-more'),menu=el('div','uos-more-panel'),help=el('div','uos-cover-help');
  more.append(symbol(el('summary'),'more','更多操作'),menu);
  const layouts=el('label','uos-player-layout','开场版式');layouts.append(layoutSelect);
  generateOpening.dataset.generateOpening='';
  versionBadge.className+=' uos-version-badge';help.append(versionBadge);
  moduleHelp.attach(help,'openings');
  menu.append(generateOpening,layouts,help);
  actions.append(symbol(peopleButton,'people','人物列表'),theme,motion,symbol(settingsButton,'settings','设置'),more);
  bar.append(id,actions);
  const bottom=el('div','uos-cover-bottom'),copy=el('div','uos-masthead-copy'),title=el('h1'),intro=el('p','uos-intro');
  title.dataset.title='';intro.dataset.subtitle='';
  copy.append(el('span','uos-kicker','STORY INDEX'),title,intro);
  const top=el('div','uos-top'),total=el('p','uos-opening-count'),value=el('b');
  total.dataset.openingCount='';value.dataset.countValue='';
  total.append(value,el('span','','个开场'));
  const modes=el('div','uos-display-mode');
  modes.setAttribute('role','group');modes.setAttribute('aria-label','开场展示模式');
  top.append(total,modes);bottom.append(copy,top);head.append(art,bar,bottom);
  panel.append(rail,head);
  renderAuthorCover(head,{
    title:typeof config.title==='string'&&config.title.trim()?config.title.slice(0,100):'选择故事的起点',
    subtitle:typeof config.subtitle==='string'?config.subtitle.slice(0,400):'',
    design:config.design,storyMap:config.storyMap,
  },count,cardName);
  session.own(bindCoverMenu(head));
  return {motion,modes};
}

export function playerCard({el,entry,author,host,current,choose,preview,favoriteButton}){
  const shell=createAuthorOpeningCard({el,entry:{...author,...entry},index:entry.index,body:entry.body,host,
    onChoose:current?null:()=>choose(entry,button),onPreview:(_,trigger)=>preview(entry.index,trigger),favoriteButton});
  const button=shell.querySelector('.uos-card');
  button.className+=' uos-user-card uos-user-select';
  button.setAttribute('aria-label',(current?'当前开场':'进入开场')+' '+(entry.index+1)+' · '+entry.title);
  shell.dataset.current=String(current);
  if(current){
    button.setAttribute('aria-current','true');
    shell.querySelector('.uos-number').append(el('span','uos-current-caption','当前'));
  }
  const actions=shell.querySelector('.uos-card-actions');
  if(actions){
    actions.className+=' uos-user-card-actions';
    actions.querySelector('.uos-card-preview-button').className+=' uos-user-preview-button';
  }
  return shell;
}
