import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeMap,mapOpenings} from '../src/story-map.js';
import {arrange,bounds,routes} from '../src/map-layout.js';
import {THEME_IDS} from '../src/themes.js';
import {themeBackgroundCandidates} from '../src/theme-backgrounds.js';

test('an opening binding follows its original body after manual reordering',()=>{
  const first={id:1,body:'第一条正文'},second={id:2,body:'第二条正文'};
  const [key]=mapOpenings([first,second]).keys();
  assert.equal(mapOpenings([second,first]).get(key),first);
  assert.equal(mapOpenings([{...first,body:'已修改'},second]).has(key),false);
});

test('round trip preserves positions and links, and filters invalid endpoints',()=>{
  const map=normalizeMap({
    nodes:[{id:'lead',x:-100,y:450,title:'主角',shape:'person'},{id:'npc',title:'钟表匠'}],
    links:[{from:'lead',to:'npc',label:'寻找',mutual:true},{from:'npc',to:'missing'}],
  });
  assert.equal(map.nodes[1].key,'');
  assert.equal(map.links.length,1);
  assert.deepEqual(normalizeMap(JSON.parse(JSON.stringify(map))),map);
  assert.equal(map.nodes[0].x,-100);
  assert.equal(map.nodes[0].y,450);
});

test('all layouts and curved routes handle loops and parallel links',()=>{
  const map=normalizeMap({
    nodes:['a','b','c'].map(id=>({id})),
    links:[{from:'a',to:'b'},{from:'b',to:'c'},{from:'c',to:'a'},{from:'a',to:'b'}],
  });
  for(const mode of ['tree','timeline','orbit']){
    arrange(map.nodes,map.links,mode);
    assert.equal(new Set(map.nodes.map(n=>[n.x,n.y].join(','))).size,3);
    assert.ok(Number.isFinite(bounds(map.nodes).width));
    const paths=routes(map.nodes,map.links);
    assert.ok(paths.every(path=>Number.isFinite(path.x)&&Number.isFinite(path.y)));
    assert.notEqual(paths[0].d,paths[3].d);
  }
});

const canvasSource=fs.readFileSync(new URL('../src/map-canvas.js',import.meta.url),'utf8');
const canvasStyle=fs.readFileSync(new URL('../src/map-style.js',import.meta.url),'utf8');
test('story-map zoom is button-driven and touch controls remain usable on phones',()=>{
  assert.doesNotMatch(canvasSource,/stage\.onwheel|pinch/);
  assert.match(canvasSource,/button\('−',\(\)=>magnify\(0\.82\)/);
  assert.match(canvasSource,/button\('＋',\(\)=>magnify\(1\.22\)/);
  assert.match(canvasStyle,/@container\(max-width:580px\)\{[\s\S]*?\.foot button\{min-width:44px;min-height:44px/);
});

const storyMapSource=fs.readFileSync(new URL('../src/story-map.js',import.meta.url),'utf8');
test('player story-map mode embeds the graph while author entry remains optional',()=>{
  assert.match(storyMapSource,/presentation==='embedded'/);
  assert.match(storyMapSource,/uos-story-map-trigger/);
  assert.match(storyMapSource,/wrap\.append\(board\)/);
  assert.match(storyMapSource,/wrap\.dispose=\(\)=>board\.dispose/);
  assert.match(canvasSource,/frame\.classList\.toggle\('embedded',compact\)/);
  assert.match(canvasStyle,/\.frame\.embedded:not\(\.full\)\{height:clamp\(240px,42dvh,520px\)/);
});

test('fullscreen escapes embedded height and the author iframe, then restores both',()=>{
  const authorSource=fs.readFileSync(new URL('../src/author.js',import.meta.url),'utf8');
  assert.match(canvasStyle,/\.frame\.full\{[^}]*height:100dvh/);
  assert.match(canvasSource,/owner\.dataset\.uosGraphFullscreen=''/);
  assert.match(canvasSource,/raiseLayer\(owner\)/);
  assert.match(canvasSource,/raiseLayer\(frame\)/);
  assert.match(canvasSource,/owner\.style\.cssText=previousStyle/);
  assert.match(canvasSource,/host\.dispose=\(\)=>\{\s*restoreFullscreen\?\.\(\)/);
  assert.match(authorSource,/frame\.hasAttribute\('data-uos-graph-fullscreen'\)/);
});

const authorSelectorSource=fs.readFileSync(new URL('../src/selector.js',import.meta.url),'utf8');
const authorCss=fs.readFileSync(new URL('../src/selector.css',import.meta.url),'utf8');
test('author opening page has a persistent card / graph switch and embeds the story map',()=>{
  for(const feature of ['uos_author_display_mode_','createAuthorDisplaySwitch','setAuthorDisplayMode','presentation:\'embedded\'','authorMapView.updateOpenings','grid.before(authorMapView)'])assert.ok(authorSelectorSource.includes(feature),feature);
  assert.match(authorCss,/\.uos-display-mode:before/);
  assert.match(authorCss,/\.uos-display-mode\[data-mode=map\]:before/);
  assert.match(authorCss,/data-display-mode=map/);
});
test('embedded graph refreshes its opening bindings and refits after becoming visible',()=>{
  assert.match(storyMapSource,/wrap\.updateOpenings=next=>board\.updateOpenings/);
  assert.match(storyMapSource,/wrap\.refresh=\(\)=>board\.refresh/);
  assert.match(canvasSource,/host\.refresh=\(\)=>view\.requestAnimationFrame\(fit\)/);
});

const mapEditorSource=fs.readFileSync(new URL('../src/map-editor.js',import.meta.url),'utf8');
const authorMapSource=fs.readFileSync(new URL('../src/selector.js',import.meta.url),'utf8');
const playerMapSource=fs.readFileSync(new URL('../src/player.js',import.meta.url),'utf8');
test('all current themes have a dedicated graph skin and live theme propagation',()=>{
  assert.equal(THEME_IDS.length,17);
  for(const theme of THEME_IDS)assert.ok(canvasStyle.includes(':host([data-theme='+theme+'])'),'missing graph skin: '+theme);
  assert.match(canvasSource,/host\.dataset\.theme=THEME_IDS\.includes\(theme\)/);
  assert.match(canvasSource,/host\.setTheme=next=>/);
  assert.match(storyMapSource,/wrap\.setTheme=next=>/);
  assert.match(mapEditorSource,/getTheme=\(\)=> 'archive'/);
  assert.match(authorMapSource,/authorMapView\?\.setTheme\?\.\(value\)/);
  assert.match(playerMapSource,/mapView\?\.setTheme\?\.\(select\.value\)/);
});

test('desktop graph mode uses a taller canvas and a wider player panel',()=>{
  assert.match(canvasStyle,/@container\(min-width:581px\)\{\s*\.frame\.embedded:not\(\.full\)\{height:clamp\(420px,50cqw,570px\)/);
  assert.match(playerMapSource,/@media\(min-width:800px\)\{dialog\.uos-user-overlay:has\(\.uos-user-panel\[data-display-mode=map\]\)\{width:min\(940px,/);
});

test('story-map backdrops reuse the full theme backgrounds and respect custom images',()=>{
  for(const theme of THEME_IDS){
    assert.equal(themeBackgroundCandidates(theme).length,3);
    assert.ok(themeBackgroundCandidates(theme).every(url=>url.endsWith('/assets/theme-background-'+theme+'.webp')));
  }
  assert.match(canvasSource,/const theme=map\.background\?'':host\.dataset\.theme/);
  assert.match(canvasSource,/stage\.append\(backdrop,world,empty\)/);
  assert.match(canvasStyle,/\.map-backdrop\{[^}]*pointer-events:none/);
  assert.match(canvasStyle,/\.map-backdrop img\{[^}]*object-fit:cover/);
});
