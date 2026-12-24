import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {normalizeMap,mapOpenings} from '../src/story-map.js';
import {arrange,bounds,routes} from '../src/map-layout.js';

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
  assert.match(canvasStyle,/\.frame\.embedded\{height:clamp\(240px,42dvh,520px\)/);
});
