import {brandMarkMarkup} from './brand-mark.js';

// Only fixed UI strings and vector paths enter the template. Card data stays in text nodes.
const paths={
  people:'M2 20v-1a6.2 5 0 0 1 12.4 0v1M11.9 7.6a3.7 3.7 0 1 1-7.4 0a3.7 3.7 0 1 1 7.4 0M16 4.8a3.5 3.5 0 0 1 0 6.7M17 14q5 .8 5 6',
  theme:'M12 2.5a9.5 9.5 0 0 0 0 19c3.8 0-.6-5.6 4.2-5.6 4.1 0 5.3-2.1 5.3-5.2C21.5 6.2 17 2.5 12 2.5zM6.8 12h.5M9.2 7.9h.5M14.6 7.5h.5M17.5 11.1h.5',
  settings:'M3 7h2M10 7h11M3 17h11M19 17h2M10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M19 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  more:'M4 12h1M11.5 12h1M19 12h1',
  cards:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  map:'M14.8 5.3a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0M8 18a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0M21.6 18a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 1 1 5.6 0M12 8v4H5.2v3.2M12 12h6.8v3.2'
};
const icon=name=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="${name==='more'?3:1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const tool=(name,attr,label)=>`<button type="button" data-${attr} aria-label="${label}" title="${label}">${icon(name)}</button>`;

export function authorCoverMarkup(){
  return `<header class="uos-masthead">
  <div class="uos-background-art" aria-hidden="true"></div>
  <div class="uos-cover-bar">
    <div class="uos-cover-id">${brandMarkMarkup()}<strong data-card-name></strong></div>
    <div class="uos-actions" role="group" aria-label="选择页工具">
      ${tool('people','people-list','人物列表')}${tool('theme','theme-button','切换主题')}
      <div class="uos-motion-slot"></div>
      ${tool('settings','settings-button','作者设置')}
      <details class="uos-more">
        <summary title="更多 · 生成开场白与帮助" aria-label="更多 · 生成开场白与帮助">${icon('more')}</summary>
        <div class="uos-more-panel">
          <button type="button" data-generate-opening>＋ 生成开场白</button>
          <div class="uos-cover-help"><small class="uos-version-badge"></small></div>
        </div>
      </details>
    </div>
  </div>
  <div class="uos-cover-bottom">
    <div class="uos-masthead-copy">
      <span class="uos-kicker">STORY INDEX</span>
      <h1 data-title></h1>
      <p class="uos-intro" data-subtitle></p>
    </div>
    <div class="uos-top">
      <p class="uos-opening-count" data-opening-count><b data-count-value></b> 个开场</p>
      <div class="uos-display-mode" data-mode="cards" role="group" aria-label="开场白展示模式" hidden>
        <button type="button" class="uos-display-mode-option" data-mode="cards" aria-pressed="true">${icon('cards')}卡片模式</button>
        <button type="button" class="uos-display-mode-option" data-mode="map" aria-pressed="false">${icon('map')}图谱模式</button>
      </div>
    </div>
    <p class="uos-status uos-top-status" data-top-status role="status"></p>
  </div>
</header>`;
}

// Keep the accent short, including for custom titles with emoji or long Latin words.
export function titleParts(title){
  const chars=typeof Intl.Segmenter==='function'
    ? Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(title),item=>item.segment)
    : Array.from(title);
  const cut=Math.max(Math.floor(chars.length/2),chars.length-4);
  if(chars.length<3)return ['',title];
  const prefix=chars.slice(0,cut).join(''),tail=chars.slice(cut).join('');
  if(/[a-z0-9]$/i.test(prefix)&&/^[a-z0-9]/i.test(tail)){
    const word=title.match(/\s(\S+)$/u);
    return word?[title.slice(0,-word[1].length),word[1]]:['',title];
  }
  return [prefix,tail];
}

export function renderAuthorCover(root,model,count,cardName){
  const heading=root.querySelector('[data-title]');
  if(heading.textContent!==model.title){
    const [prefix,tail]=titleParts(model.title);
    heading.textContent=prefix;
    const accent=root.ownerDocument.createElement('span');
    accent.textContent=tail;
    heading.append(accent);
  }
  root.querySelector('[data-card-name]').textContent=cardName||'';
  root.querySelector('[data-subtitle]').textContent=model.subtitle==='选择一个开场，故事将从那里继续。'?'':model.subtitle;
  root.querySelector('[data-count-value]').textContent=String(count).padStart(2,'0');
  root.querySelector('[data-opening-count]').setAttribute('aria-label',`共 ${count} 个开场`);
  root.querySelector('.uos-display-mode').hidden=!model.storyMap?.nodes?.length;
}

export function bindCoverMenu(root){
  const menu=root.querySelector('.uos-more'),doc=root.ownerDocument;
  const dismiss=event=>{
    if(menu.open&&(!menu.contains(event.target)||event.target.closest('button')))menu.open=false;
  };
  const escape=event=>{
    if(menu.open&&event.key==='Escape'){
      menu.open=false;
      menu.querySelector('summary').focus();
    }
  };
  doc.addEventListener('click',dismiss,true);
  doc.addEventListener('keydown',escape);
  return ()=>{doc.removeEventListener('click',dismiss,true);doc.removeEventListener('keydown',escape)};
}
