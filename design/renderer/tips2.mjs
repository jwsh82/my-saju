import fs from 'fs';
const load=(f,W,H,S)=>{const b=fs.readFileSync(f);return x=>{const px=Math.round((x+80)*S);for(let y=0;y<H;y++)if(b[(y*W+px)*4+3]>128)return +(y/S).toFixed(1);return null}};
const c=load('crag/raw/left_night.rgba',4576,3899,2.6);console.log('cliff',JSON.stringify(Array.from({length:30},(_,i)=>[60+i*18,c(60+i*18)])));
for(const n of ['pkfar','pkmid','pknear']){const t=load(`hi/raw/${n}_night.rgba`,2640,2250,1.5);const a=[];for(let x=-70;x<1670;x+=2)a.push([x,t(x)]);const r=[];for(const [x,y] of a){if(a.filter(([q])=>Math.abs(q-x)<=70).every(([,b])=>b>=y)&&!r.some(([q])=>Math.abs(q-x)<70))r.push([x,y])}console.log(n,JSON.stringify(r))}
