import fs from 'node:fs/promises';
import {families,notes,ipa} from '../data-source/curated.mjs';
let ec,wn;
try{ec=JSON.parse(await fs.readFile('data-source/ecdict.json','utf8'));wn=JSON.parse(await fs.readFile('data-source/wordnet.json','utf8'));}
catch{const previous=JSON.parse(await fs.readFile('dist/data/index.json','utf8'));const shards=await Promise.all('abcdefghijklmnopqrstuvwxyz'.split('').map(c=>fs.readFile('dist/data/'+c+'.json','utf8').then(JSON.parse)));ec=Object.assign({},...shards);wn={words:Object.fromEntries(Object.entries(ec).map(([w,r])=>[w,{p:r.p,g:r.g}])),graph:previous.graph};for(const r of Object.values(ec))if(!r.t)delete r.t;}
await fs.mkdir('dist/data',{recursive:true});
const map={};
for(const [root,fam] of Object.entries(families))for(const w of fam.items)map[w.w]=root;
const shards={};let index=[];let aliases={};
for(const w of new Set([...Object.keys(ec),...Object.keys(wn.words),...Object.keys(map)])){
 const e=ec[w]??{},n=wn.words[w]??{};if(!shards[w[0]])shards[w[0]]={};
 shards[w[0]][w]={t:e.t??'',i:ipa[w]??e.i??'',p:n.p??[],g:n.g??'',f:e.f??999999,x:e.x??''};
 index.push(w);
 for(const chunk of(e.x??'').split('/')){let[k,v]=chunk.split(':');if(!v)continue;if(['p','d','i','3','r','t','s'].includes(k))for(const form of v.split(','))if(/^[a-z-]+$/.test(form)&&form!==w&&!aliases[form])aliases[form]=w;}
}
index.sort();
for(const [letter,dict]of Object.entries(shards))await fs.writeFile('dist/data/'+letter+'.json',JSON.stringify(dict));
const data={index,graph:wn.graph,aliases,curated:families,curatedMap:map,notes,stats:{entries:index.length,chinese:Object.values(ec).filter(r=>r.t).length,relations:Object.keys(wn.graph).length,curated:Object.keys(families).length}};
await fs.writeFile('dist/data/index.json',JSON.stringify(data));
console.log(JSON.stringify(data.stats));
