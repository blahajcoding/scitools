import {curveBetween} from './map-tools.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export const clamp = v => Math.max(0, Math.min(10, Number(v) || 0));
export function wrap(text, max = 26) {
  const lines = []; let line = '';
  for (const word of String(text).split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) { lines.push(line); line = ''; }
    for (let i = 0; i < word.length; i += max) {
      const chunk = word.slice(i, i + max);
      if (i) { if (line) lines.push(line); line = chunk; }
      else line += (line ? ' ' : '') + chunk;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
const textLines = (lines, x, y, size = 16, anchor = 'start', color = '#26343b', lineHeight = size * 1.4) => `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${color}" font-family="Arial, sans-serif" font-size="${size}">${lines.map((s, i) => `<tspan x="${x}" y="${y + i * lineHeight}">${esc(s)}</tspan>`).join('')}</text>`;
// Card text wraps by rendered width: measured with canvas in the browser, conservative Arial estimates elsewhere.
const GLYPH = [[/[ijl.,:;'|!]/, .28], [/[ ftrI()[\]\-]/, .34], [/[ckvxyzsJ"]/, .52], [/[mw]/, .84], [/[MW]/, .95], [/[CDGHNOQRU&]/, .73], [/[A-Z]/, .68], [/[0-9a-z]/, .57]];
const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
const estimate = (s, size) => [...String(s)].reduce((w, c) => w + size * (c.codePointAt(0) > 0x2e7f ? 1 : (GLYPH.find(([r]) => r.test(c))?.[1] ?? 1.05)), 0);
export const textWidth = (s, size) => { if (!ctx) return estimate(s, size); ctx.font = `${size}px Arial, sans-serif`; return Math.max(ctx.measureText(String(s)).width, estimate(s, size) * .9); };
export function wrapWidth(text, maxWidth, size) {
  const lines = []; let line = '';
  const fits = s => textWidth(s, size) <= maxWidth;
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const joined = line ? line + ' ' + word : word;
    if (fits(joined)) { line = joined; continue; }
    if (line) lines.push(line);
    line = '';
    for (const c of word) { if (line && !fits(line + c)) { lines.push(line); line = ''; } line += c; }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}
const wrapParagraphs = (text, maxWidth, size) => String(text).replace(/\s+$/, '').split(/\r?\n/).flatMap(p => wrapWidth(p, maxWidth, size));
const svg = (w,h,body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`;
export function radarSVG(title, variables, experiments, {showTitle = true} = {}) {
  if (variables.length < 3) throw new Error('Add at least three variables');
  const n = variables.length;
  const series=experiments?.length?experiments:[{name:'Experiment 1',color:'#167b78',values:Object.fromEntries(variables.map((v,i)=>[v.id??i,v.value]))}];
  const color=e=>/^#[0-9a-f]{6}$/i.test(e.color)?e.color:'#167b78';
  const value=(e,v,i)=>clamp(e.values?.[v.id??i]);
  const dashes=['','9 4','3 3','12 4 3 4'];
  // Grow the chart rather than silently dropping axes or crowding labels.
  const labelLines = variables.map(v => wrap(v.label || 'Untitled', 22));
  const labelHeight = Math.max(...labelLines.map(lines => (lines.length + 1) * 23));
  const radius = Math.max(220, n * Math.max(17, labelHeight / (2 * Math.PI)));
  const longest = Math.max(...labelLines.flat().map(l => l.length));
  const margin = Math.max(200, longest * 9 + 60);
  const titleLines = showTitle ? wrap(title || 'Radar chart', 65) : [];
  const size = (radius + margin) * 2, cx = size / 2, cy = size / 2 + (showTitle ? 30 + (titleLines.length - 1) * 34 : 0);
  const p = (i,r) => {const a = i * Math.PI * 2 / n - Math.PI / 2; return [cx + Math.cos(a)*r,cy + Math.sin(a)*r];};
  let out = `<rect width="100%" height="100%" fill="white"/>${showTitle ? textLines(titleLines, cx, 45, 24, 'middle', '#26343b', 34) : ''}`;
  for (let level = 2; level <= 10; level += 2) {
    out += `<polygon points="${variables.map((_,i) => p(i,radius*level/10).join(',')).join(' ')}" fill="none" stroke="#d9e0e4"/>`;
    out += textLines([String(level)],cx+8,cy-radius*level/10-5,12);
  }
  variables.forEach((v,i) => {
    const [x,y] = p(i,radius), [lx,ly] = p(i,radius+38);
    out += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#d9e0e4"/>`;
    const dx = lx-cx, anchor = Math.abs(dx)<1 ? 'middle' : dx>0 ? 'start' : 'end';
    out += textLines(series.length===1?[...labelLines[i], `${value(series[0],v,i).toFixed(1)} / 10`]:labelLines[i],lx,ly-(labelLines[i].length*18)/2,16,anchor);
  });
  series.forEach((e,j)=>{
    const c=color(e),dash=dashes[j%dashes.length];
    out+=`<polygon points="${variables.map((v,i)=>p(i,radius*value(e,v,i)/10).join(',')).join(' ')}" fill="${c}" fill-opacity="0.08" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>`;
    variables.forEach((v,i)=>{const [x,y]=p(i,radius*value(e,v,i)/10);out+=`<circle cx="${x}" cy="${y}" r="4" fill="${c}"><title>${esc(e.name||'Untitled experiment')}: ${esc(v.label)} = ${value(e,v,i)}</title></circle>`;});
  });
  let legendY=cy+size/2+30;
  series.forEach((e,j)=>{
    const lines=wrap(e.name||'Untitled experiment',Math.max(20,Math.floor((size-240)/9)));
    out+=`<line x1="80" y1="${legendY-5}" x2="120" y2="${legendY-5}" stroke="${color(e)}" stroke-width="4" stroke-dasharray="${dashes[j%dashes.length]}"/>${textLines(lines,140,legendY,16)}`;
    legendY+=Math.max(36,lines.length*23+12);
  });
  return svg(size,legendY+28,out);
}
// Export card layout. Line heights match the rendered tspans so text never spills past a card.
export const CARD_WIDTH = 280;
const CARD = {padX: 20, padY: 18, gap: 10};
const TITLE = {size: 18, lineHeight: 24}, NOTE = {size: 13, lineHeight: 19}, SOURCE = {size: 11, lineHeight: 16};
const INNER = CARD_WIDTH - 2 * CARD.padX;
const baseline = (top, f) => top + (f.lineHeight - f.size) / 2 + f.size * 0.82;
export function cardLayout(node, includeResearch = true) {
  const title = wrapWidth(node.title || 'Untitled', INNER, TITLE.size);
  const notes = includeResearch && String(node.notes || '').trim() ? wrapParagraphs(node.notes, INNER, NOTE.size) : [];
  const source = includeResearch && String(node.source || '').trim() ? wrapWidth(node.source, INNER, SOURCE.size) : [];
  const blocks = [];
  let y = CARD.padY;
  for (const [lines, font, color] of [[title, TITLE, '#26343b'], [notes, NOTE, '#26343b'], [source, SOURCE, '#426a70']]) {
    if (!lines.length) continue;
    if (blocks.length) y += CARD.gap;
    blocks.push({lines, font, color, y: baseline(y, font)});
    y += lines.length * font.lineHeight;
  }
  return {blocks, height: Math.ceil(y + CARD.padY)};
}
export function nodeHeight(node, includeResearch = true) { return cardLayout(node, includeResearch).height; }
export function mapSVG(title,nodes,edges,{research=true,showTitle=true}={}) {
  if (!nodes.length) return svg(800,500,'<rect width="100%" height="100%" fill="white"/>');
  const layouts=new Map(nodes.map(n=>[n.id,cardLayout(n,research)]));
  const box=n=>({x:n.x,y:n.y,width:CARD_WIDTH,height:layouts.get(n.id).height});
  const pad=40, minX=Math.min(...nodes.map(n=>n.x))-pad, maxX=Math.max(...nodes.map(n=>n.x+CARD_WIDTH))+pad;
  const titleLines=showTitle?wrap(title||'Mind map',Math.min(70,Math.max(16,Math.floor((maxX-minX-60)/13)))):[];
  const titleHeight=showTitle?28+titleLines.length*34+20:0;
  const minY=Math.min(...nodes.map(n=>n.y))-pad-titleHeight, maxY=Math.max(...nodes.map(n=>n.y+layouts.get(n.id).height))+pad;
  let body=`<rect x="${minX}" y="${minY}" width="${maxX-minX}" height="${maxY-minY}" fill="white"/><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#819198"/></marker></defs>`;
  if(showTitle)body+=textLines(titleLines,minX+30,minY+28+baseline(0,{size:24,lineHeight:34}),24,'start','#26343b',34);
  edges.forEach(e=>{
    const a=nodes.find(n=>n.id===e.from),b=nodes.find(n=>n.id===e.to);if(!a||!b)return;
    const d=curveBetween(box(a),box(b));if(d)body+=`<path d="${d}" fill="none" stroke="#819198" stroke-width="2" marker-end="url(#arrow)"/>`;
  });
  nodes.forEach(n=>{
    const {blocks,height}=layouts.get(n.id);
    body+=`<rect x="${n.x}" y="${n.y}" width="${CARD_WIDTH}" height="${height}" rx="10" fill="${/^#[0-9a-f]{6}$/i.test(n.color)?n.color:'#e7f3ef'}" stroke="#b3c6c1"/>`;
    for(const b of blocks)body+=textLines(b.lines,n.x+CARD.padX,n.y+b.y,b.font.size,'start',b.color,b.font.lineHeight);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${maxX-minX}" height="${maxY-minY}" viewBox="${minX} ${minY} ${maxX-minX} ${maxY-minY}" role="img">${body}</svg>`;
}
