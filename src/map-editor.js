import {mapOpenings} from './story-map.js';
import {createCanvas} from './map-canvas.js';

export function createMapEditor({el,map,getItems,changed,getTheme=()=> 'archive'}) {
  const section=el('section','uos-graph-settings');
  let board;
  section.isUploading=()=>board?.isUploading()||false;
  section.refreshMap=()=>{
    const openings=mapOpenings(getItems());
    if (board) {board.updateOpenings(openings);board.setTheme?.(getTheme())}
    else {
      board=createCanvas({doc:section.ownerDocument,map,openings,changed,editable:true,theme:getTheme()});
      section.append(board);
    }
  };
  return section;
}
