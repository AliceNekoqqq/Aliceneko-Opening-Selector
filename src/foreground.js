export const effects = {petal:'樱花',firefly:'萤火虫',snow:'飘雪',rain:'细雨',star:'星尘',leaf:'落叶'};

export function startForeground(root, design) {
  const doc = root.ownerDocument, view = doc.defaultView;
  const motion = view.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = doc.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3';
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => canvas.remove();
  root.append(canvas);
  let frame, previous = 0, elapsed = 0, width, height, particles = [];
  function resize() {
    width = root.clientWidth;
    height = Math.min(root.clientHeight,view.innerHeight || 900);
    if (!width || !height) return;
    const ratio = Math.min(view.devicePixelRatio || 1,1.5,1600/Math.max(width,height));
    canvas.width = Math.ceil(width*ratio);
    canvas.height = Math.ceil(height*ratio);
    canvas.style.height = height+'px';
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const count = Math.min(width<550 ? 28 : 65,Math.ceil(width*height/23000*design.amount));
    particles = Array.from({length:count},(_,i)=>({
      x:Math.random()*width, y:Math.random()*(height+40), phase:Math.random()*6.28,
      size:0.5+Math.random(), type:design.effects[i%design.effects.length]
    }));
  }
  function draw(p) {
    const t = elapsed*p.size, phase = p.phase+t;
    const glow = p.type==='firefly' || p.type==='star';
    const speed = {rain:240,snow:24,leaf:36,petal:32}[p.type];
    ctx.save();
    if (glow) {
      const drift = p.type==='star'? 2 : 19;
      ctx.translate(p.x+drift*Math.sin(phase),p.y+drift*Math.cos(phase*0.63));
      ctx.globalAlpha = 0.5+0.37*Math.sin(phase*1.8);
      ctx.shadowBlur = 9;
      ctx.shadowColor = ctx.fillStyle = p.type==='star'?'#ffefd0':'#dfff77';
      ctx.beginPath();ctx.arc(0,0,p.size*2,0,Math.PI*2);ctx.fill();
    } else {
      const y = (p.y+t*speed)%(height+40)-20;
      ctx.translate(p.x+(p.type==='rain'?-y*0.09:22*Math.sin(phase)),y);
      ctx.globalAlpha = 0.62;
      ctx.scale(p.size,p.size);
      if (p.type==='rain') {
        ctx.rotate(0.09);ctx.fillStyle='#b9d8ed';ctx.fillRect(0,0,1,14);
      } else if (p.type==='snow') {
        ctx.fillStyle='white';ctx.beginPath();ctx.arc(0,0,2,0,6.29);ctx.fill();
      } else {
        ctx.rotate(phase*0.8);
        ctx.scale(0.25+0.75*Math.abs(Math.sin(phase)),1);
        ctx.fillStyle = p.type==='leaf'?'#e69742':'#ffadc6';
        ctx.beginPath();ctx.moveTo(0,7);
        ctx.bezierCurveTo(-6,1,-5,-8,0,-4);
        ctx.bezierCurveTo(5,-8,6,1,0,7);ctx.fill();
      }
    }
    ctx.restore();
  }
  function tick(now) {
    frame = view.requestAnimationFrame(tick);
    if (now-previous<32) return;
    elapsed += Math.min(70,now-previous)*design.speed/1000;
    previous=now;
    canvas.style.transform='translateY('+root.scrollTop+'px)';
    ctx.clearRect(0,0,width,height);
    particles.forEach(draw);
  }
  function sync() {
    view.cancelAnimationFrame(frame);
    canvas.hidden = motion.matches || doc.hidden;
    if (!canvas.hidden) frame = view.requestAnimationFrame(tick);
  }
  const observer = new view.ResizeObserver(resize);
  observer.observe(root);
  doc.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  resize();sync();
  return () => {
    observer.disconnect();
    motion.removeEventListener('change',sync);
    doc.removeEventListener('visibilitychange',sync);
    view.cancelAnimationFrame(frame);
    canvas.remove();
  };
}
