// Crops every rendered layer to the part that can ever be seen and writes web images.
import { createRequire } from 'module'; const require=createRequire('/Users/jwsho7/app-showcase/'); const sharp=require('sharp'); import fs from 'fs';
const OUT=process.env.HOME+'/my-saju/images/', S=1.5;
// name: [x0,x1,y0,y1] on the 1600x1000 frame (image spans x -80..1680, y 0..1500)
const C={sky:[-80,1680,0,640],far:[-80,1680,500,690],blue:[-80,1680,515,790],hillA:[-80,1680,535,860],hillB:[-80,1680,600,1010],hillC:[-80,1680,700,1200],peak:[-80,1000,535,1200],right:[640,1680,515,1260],left:[-80,960,450,1260],fore:[-80,1680,780,1260],pkfar:[-80,1680,370,800],pkmid:[-80,1680,470,920],pknear:[-80,1680,590,1330],mist1:[-80,1680,460,900],mist2:[-80,1680,520,1100],mist3:[-80,1680,620,1500]};
let total={};const sizes={};
for(const m of ['night','dawn']){fs.mkdirSync(OUT+m,{recursive:true});for(const [n,[x0,x1,y0,y1]] of Object.entries(C)){
  const box={left:Math.round((x0+80)*S),top:Math.round(y0*S),width:Math.round((x1-x0)*S),height:Math.round((y1-y0)*S)};
  const buf=await sharp(`hi/png/${n}_${m}.png`).extract(box).png().toBuffer();const mist=n.startsWith('mist'),sky=n==='sky';
  for(const [suf,k] of mist?[['',.36]]:[['',1],['-s',.667]]){const f=`${OUT}${m}/${n}${suf}.webp`;
    await sharp(buf).resize(Math.round(box.width*k)).webp({quality:sky?96:mist?74:93,alphaQuality:mist?80:92,smartSubsample:true,effort:6}).toFile(f);const b=fs.statSync(f).size;total[m+(suf||'')]=(total[m+(suf||'')]||0)+b;sizes[`${m}/${n}${suf}`]=Math.round(b/1024);}}}
// the cliff for Experience, rendered larger
{const W=4576,H=3899,k=2.6;const b=sharp(fs.readFileSync('crag/raw/left_night.rgba'),{raw:{width:W,height:H,channels:4}}).extract({left:0,top:Math.round(520*k),width:Math.round(800*k),height:Math.round(740*k)});
 const p=await b.linear([.95,.95,.95,1],[0,0,0,0]).png().toBuffer();await sharp(p).webp({quality:92,alphaQuality:95,effort:6}).toFile(OUT+'cliff.webp');await sharp(p).resize(1040).webp({quality:78,alphaQuality:90}).toFile(OUT+'cliff-s.webp');}
// a dim ridge that passes in front of the photo, and one behind the projects
for(const [n,src,k,y0,y1] of [['ridge-about','hillC',[.60,.58,.64],700,1150],['ridge-projects','hillB',[.50,.50,.56],600,1050]]){const p=await sharp(`hi/png/${src}_night.png`).extract({left:0,top:Math.round(y0*S),width:2640,height:Math.round((y1-y0)*S)}).linear([...k,1],[0,0,0,0]).png().toBuffer();await sharp(p).resize(1980).webp({quality:78,alphaQuality:90}).toFile(OUT+n+'.webp');}
// film grain tile hides banding in the dark gradients
{const N=160,d=Buffer.alloc(N*N*4);let s=7;for(let i=0;i<N*N;i++){s=(s*1664525+1013904223)>>>0;const v=(s>>>8)&255;const w=v>127?255:0;d[i*4]=d[i*4+1]=d[i*4+2]=w;d[i*4+3]=Math.abs(v-127)/9;}await sharp(d,{raw:{width:N,height:N,channels:4}}).png({compressionLevel:9}).toFile(OUT+'grain.png');}
console.log(JSON.stringify(sizes));console.log(total);for(const f of fs.readdirSync(OUT))if(f.includes('.'))console.log(f,Math.round(fs.statSync(OUT+f).size/1024)+'K');
