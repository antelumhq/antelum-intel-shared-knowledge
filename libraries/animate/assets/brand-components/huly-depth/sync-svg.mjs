import fs from 'node:fs';
const graphics=Object.fromEntries(['task','calendar','check','bell'].map(k=>[k,fs.readFileSync(new URL(k+'.svg',import.meta.url),'utf8')]));
const p=new URL('huly-depth.js',import.meta.url),source=fs.readFileSync(p,'utf8');
const start=source.indexOf('const graphics=')+'const graphics='.length,end=source.indexOf(';const clamp',start);
if(start<15||end<start)throw Error('Missing embedded graphics');
fs.writeFileSync(p,source.slice(0,start)+JSON.stringify(graphics)+source.slice(end));
console.log('Embedded SVG parts updated.');
