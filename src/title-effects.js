// Each entry belongs to a grapheme position, never a string match. An absent
// list follows the automatic suffix; an explicitly empty list means plain text.
export const TITLE_EFFECTS=Object.freeze({
  tint:'主题色',gradient:'渐变',glow:'柔光',outline:'描边',arc:'弧线',spark:'星芒'
});
const keys=Object.keys(TITLE_EFFECTS);
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null;
export const titleLetters=value=>segmenter?Array.from(segmenter.segment(value),part=>part.segment):Array.from(value);

export function titleParts(title){
  const chars=titleLetters(title);
  const cut=Math.max(Math.floor(chars.length/2),chars.length-4);
  if(chars.length<3)return ['',title];
  const prefix=chars.slice(0,cut).join(''),tail=chars.slice(cut).join('');
  if(/[a-z0-9]$/i.test(prefix)&&/^[a-z0-9]/i.test(tail)){
    const word=title.match(/\s(\S+)$/u);
    return word?[title.slice(0,-word[1].length),word[1]]:['',title];
  }
  return [prefix,tail];
}

export function normalizeTitleEffects(raw){
  if(!Array.isArray(raw))return undefined;
  return Array.from(raw.slice(0,100),row=>Array.isArray(row)?keys.filter(key=>row.slice(0,keys.length).includes(key)):[]);
}

export function titleRows(title,raw){
  const letters=titleLetters(title),effects=normalizeTitleEffects(raw);
  if(effects)return letters.map((_,i)=>effects[i]||[]);
  const start=titleLetters(titleParts(title)[0]).length;
  return letters.map((_,i)=>i<start?[]:['tint','arc','spark']);
}

// Preserve the two unchanged ends when text is inserted or removed. Replaced
// positions inherit their prior formatting, newly inserted ones start plain.
export function rebaseTitleEffects(before,after,raw){
  const a=titleLetters(before),b=titleLetters(after),rows=titleRows(before,raw);
  let left=0,right=0;
  while(left<a.length&&left<b.length&&a[left]===b[left])left++;
  while(right<Math.min(a.length,b.length)-left&&a[a.length-1-right]===b[b.length-1-right])right++;
  return b.map((_,i)=>i>=b.length-right?rows[i+a.length-b.length]:i<a.length-right?rows[i]:[]);
}

export function titleRuns(title,raw){
  const rows=titleRows(title,raw),runs=[];
  titleLetters(title).forEach((letter,i)=>{
    const effects=rows[i].join(' '),last=runs.at(-1);
    if(last&&last.effects===effects)last.text+=letter;
    else runs.push({text:letter,effects});
  });
  return runs;
}

export function paintTitle(node,title,raw){
  const signature=JSON.stringify([title,raw]);
  if(node.__uosTitleSignature===signature)return;
  if(node.dataset)node.dataset.autoTitle=String(!Array.isArray(raw));
  node.replaceChildren();
  for(const run of titleRuns(title,raw)){
    const span=node.ownerDocument.createElement('span');
    span.className='uos-title-run';
    span.dataset.fx=run.effects;
    if(run.effects.includes('gradient')){
      const ink=node.ownerDocument.createElement('span');
      ink.className='uos-title-ink';ink.textContent=run.text;span.append(ink);
    }else span.textContent=run.text;
    node.append(span);
  }
  node.__uosTitleSignature=signature;
}
