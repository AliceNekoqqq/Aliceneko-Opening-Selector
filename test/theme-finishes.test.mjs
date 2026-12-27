import test from 'node:test';
import assert from 'node:assert/strict';
import {THEME_IDS} from '../src/themes.js';
import {themeFinish,FINISH_CSS} from '../src/theme-finishes.js';
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(pair=>{
    const c=parseInt(pair,16)/255;
    return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
  });
  return r*.2126+g*.7152+b*.0722;
}
test('all themes have distinct finishes and legible default foreground pairs',()=>{
  const shades=new Set();
  for(const id of THEME_IDS){
    const t=themeFinish(id);
    assert.ok(FINISH_CSS.includes('[data-theme="'+id+'"]'));
    shades.add(t.shade);
    for(const [bg,fg] of [[t.shade,t.ink],[t.shade,t.accent],[t.poster,t.foil],[t.field,t.fieldInk],[t.field,t.fieldAccent]]){
      const a=luminance(bg)+.05,b=luminance(fg)+.05;
      assert.ok(Math.max(a/b,b/a)>=4.5,id+' '+bg+' '+fg);
    }
  }
  assert.equal(shades.size,THEME_IDS.length);
});
