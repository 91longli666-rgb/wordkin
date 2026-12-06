import fs from 'node:fs/promises';

const revisions = {
  ecdict: '39cfb9672c0906b63569e0453c2e6abfb9ab182a',
  wordnet: '9e5cbc56523450c50d6655c8ba47bcb9fabf7935'
};
const sources = [
  ['ECDICT', 'https://raw.githubusercontent.com/skywind3000/ECDICT/' + revisions.ecdict + '/ecdict.csv'],
  ...['a','v','r','n'].map((pos,i) => [pos,'https://raw.githubusercontent.com/moos/wordnet-db/' + revisions.wordnet + '/dict/data.' + ['adj','verb','adv','noun'][i]])
];
async function download([name,url]) {
  const response = await fetch(url, {signal: AbortSignal.timeout(120000)});
  if (!response.ok) throw new Error(name + ': HTTP ' + response.status);
  const text = await response.text();
  console.log('Read ' + name + ': ' + Buffer.byteLength(text) + ' bytes');
  return [name,text];
}
const downloaded = Object.fromEntries(await Promise.all(sources.map(download)));
const synsets = new Map(), words = new Map(), graph = new Map();
for (const pos of ['a','v','r','n']) {
  for (const line of downloaded[pos].split('\n')) {
    if (!/^\d{8} /.test(line)) continue;
    const [raw,gloss] = line.split(' | '), t = raw.trim().split(/\s+/);
    const count = parseInt(t[3],16), lemmas = [];
    let p = 4;
    for (let i=0; i<count; i++) {
      const w = t[p].toLowerCase().replace(/\([a-z]+\)$/,'');
      lemmas.push(w); p += 2;
      if (/^[a-z][a-z-]{1,28}$/.test(w)) {
        const row = words.get(w) || {p:[],g:''};
        if (!row.p.includes(pos)) row.p.push(pos);
        if (!row.g) row.g = gloss?.split(';')[0] ?? '';
        words.set(w,row);
      }
    }
    const pointerCount = +t[p++], pointers = [];
    for (let i=0; i<pointerCount; i++) {pointers.push(t.slice(p,p+4)); p += 4;}
    synsets.set(pos + ':' + t[0], {words:lemmas,pointers});
  }
}
function edge(a,b) {
  if (a===b || !words.has(a) || !words.has(b)) return;
  if (!graph.has(a)) graph.set(a,new Set());
  if (!graph.has(b)) graph.set(b,new Set());
  graph.get(a).add(b); graph.get(b).add(a);
}
const negative = (a,b) => ['un','in','im','il','ir','non','dis'].some(p => a===p+b || b===p+a || a===p+'-'+b || b===p+'-'+a);
for (const synset of synsets.values()) {
  for (const [symbol,offset,pos,sourceTarget] of synset.pointers) {
    if (!['+','\\','!'].includes(symbol)) continue;
    const target = synsets.get((pos==='s'?'a':pos) + ':' + offset);
    if (!target) continue;
    const a = synset.words[parseInt(sourceTarget.slice(0,2),16)-1];
    const b = target.words[parseInt(sourceTarget.slice(2),16)-1];
    if (!a || !b || (symbol==='!' && !negative(a,b))) continue;
    edge(a,b);
  }
}
function csvLine(text) {
  const fields = []; let field = '', quoted = false;
  for (let i=0; i<text.length; i++) {
    const c = text[i];
    if (c==='"') {if (quoted && text[i+1]==='"') {field+='"'; i++;} else quoted=!quoted;}
    else if (c===',' && !quoted) {fields.push(field); field='';}
    else field+=c;
  }
  fields.push(field); return fields;
}
const ecdict = {};
for (const line of downloaded.ECDICT.split('\n')) {
  const t = csvLine(line), w = t[0]?.toLowerCase();
  if (!/^[a-z][a-z-]{1,28}$/.test(w) || !t[3]) continue;
  if (words.has(w) || +t[5]>0 || t[6]==='1' || /\b(ielts|cet4|cet6|toefl|gre)\b/.test(t[7]??'') || (+t[8]>0 && +t[8]<=35000)) {
    ecdict[w] = {t:t[3].replace(/\\n/g,'\n').replace(/\\r/g,'').slice(0,850),i:t[1],f:+t[8]||+t[9]||999999,x:t[10]??''};
  }
}
if (Object.keys(ecdict).length < 80000 || graph.size < 30000) throw new Error('Upstream data did not meet expected coverage.');
await fs.mkdir('data-source',{recursive:true});
await fs.writeFile('data-source/ecdict.json',JSON.stringify(ecdict));
await fs.writeFile('data-source/wordnet.json',JSON.stringify({words:Object.fromEntries(words),graph:Object.fromEntries([...graph].map(([w,neighbors])=>[w,[...neighbors]]))}));
console.log(JSON.stringify({entries:Object.keys(ecdict).length,relations:graph.size,revisions}));

