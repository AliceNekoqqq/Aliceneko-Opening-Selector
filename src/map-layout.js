export const SIZE={x:80,y:44};

export function arrange(nodes,links,mode='tree') {
  if (!nodes.length) return;
  const neighbors=new Map(nodes.map(n=>[n.id,[]]));
  const degree=new Map(nodes.map(n=>[n.id,0]));
  for (const {from,to} of links) {
    neighbors.get(from).push(to);
    degree.set(to,degree.get(to)+1);
  }
  if (mode==='orbit') {
    const score=n=>neighbors.get(n.id).length+degree.get(n.id);
    const center=nodes.reduce((a,b)=>score(a)>=score(b)?a:b);
    center.x=center.y=0;
    const rest=nodes.filter(n=>n!==center);
    const radius=Math.max(257,rest.length*214/(2*Math.PI));
    rest.forEach((n,i)=>{
      const angle=i*2*Math.PI/rest.length;
      n.x=Math.round(radius*Math.cos(angle));
      n.y=Math.round(radius*0.74*Math.sin(angle));
    });
    return;
  }
  const rank=new Map(), queue=[];
  function add(id,level) {
    if (rank.has(id)) return;
    rank.set(id,level);
    queue.push(id);
  }
  for (const n of nodes) if (!degree.get(n.id)) add(n.id,0);
  let cursor=0;
  function drain() {
    while(cursor<queue.length) {
      const id=queue[cursor++];
      for (const child of neighbors.get(id)) add(child,rank.get(id)+1);
    }
  }
  drain();
  for (const n of nodes) if (!rank.has(n.id)) {add(n.id,0);drain()}
  const levels=[];
  for (const node of nodes) (levels[rank.get(node.id)]??=[]).push(node);
  levels.forEach((group,row)=>group.forEach((node,column)=>{
    const offset=column-(group.length-1)/2;
    node.x=mode==='timeline'?row*316:offset*220;
    node.y=mode==='timeline'?offset*144:row*188;
  }));
}

export function bounds(nodes) {
  if(!nodes.length) return {x:0,y:0,width:400,height:300};
  const xs=nodes.map(n=>n.x), ys=nodes.map(n=>n.y);
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
  return {x:(left+right)/2,y:(top+bottom)/2,width:right-left+208,height:bottom-top+140};
}

// Intersect a ray with the node's border, leaving room for the arrow tip.
function port(node,control) {
  const dx=control.x-node.x, dy=control.y-node.y;
  const scale=1/Math.max(Math.abs(dx)/(SIZE.x+5),Math.abs(dy)/(SIZE.y+5),0.001);
  return {x:node.x+dx*scale,y:node.y+dy*scale};
}

export function routes(nodes,links) {
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const counts=new Map(), occupied=[];
  return links.map(link=>{
    const a=byId.get(link.from), b=byId.get(link.to);
    const key=JSON.stringify([a.id,b.id].sort());
    const index=counts.get(key)||0;
    counts.set(key,index+1);
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
    const sign=a.id<b.id?1:-1;
    const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    let result;
    for(let i=index;i<index+12;i++){
      const bend=Math.ceil(i/2)*(i%2?1:-1)*sign*108;
      const c={x:mid.x-dy/len*bend,y:mid.y+dx/len*bend};
      const start=port(a,c),end=port(b,c);
      const x=(start.x+2*c.x+end.x)/4, y=(start.y+2*c.y+end.y)/4;
      result={x,y,d:'M '+start.x+' '+start.y+' Q '+c.x+' '+c.y+' '+end.x+' '+end.y};
      if(occupied.some(p=>Math.abs(x-p.x)<102&&Math.abs(y-p.y)<30)) continue;
      if(nodes.some(n=>Math.abs(x-n.x)<114&&Math.abs(y-n.y)<57)) continue;
      break;
    }
    occupied.push(result);
    return result;
  });
}
