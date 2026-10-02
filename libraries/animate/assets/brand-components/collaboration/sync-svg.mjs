import fs from 'node:fs';
const file=new URL('huly-layers.js',import.meta.url),source=fs.readFileSync(file,'utf8'),start=source.indexOf('const graphics=')+'const graphics='.length,end=source.indexOf(',definitions=',start);
if(start<15||end<start)throw Error('Graphics marker missing');
const graphics=JSON.parse(source.slice(start,end));
for(const key of Object.keys(graphics['collaboration']))graphics['collaboration'][key]=fs.readFileSync(new URL(key+'.svg',import.meta.url),'utf8');
fs.writeFileSync(file,source.slice(0,start)+JSON.stringify(graphics)+source.slice(end));
console.log('Updated editable collaboration SVG parts in local runtime.');
