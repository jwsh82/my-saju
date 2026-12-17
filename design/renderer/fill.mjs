import { createRequire } from 'module'; const require=createRequire('/Users/jwsho7/app-showcase/'); const sharp=require('sharp'); import fs from 'fs';
// close small gaps just under each skyline
for(const m of ['night','dawn'])for(const n of ['far','blue','hillA','hillB','hillC','pkfar','pkmid','pknear']){const f=`hi/png/${n}_${m}.png`;const {data:d,info:{width:W,height:H}}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});let c=0;
 for(let x=0;x<W;x++){let y=0;while(y<H&&d[(y*W+x)*4+3]<200)y++;for(let g=0;g<6;g++){let a=y;while(a<H&&d[(a*W+x)*4+3]>=200)a++;if(a>=H)break;let b=a;while(b<H&&d[(b*W+x)*4+3]<200)b++;if(b>=H||b-a>40)break;for(let k=a;k<b;k++){for(let q=0;q<3;q++)d[(k*W+x)*4+q]=d[(b*W+x)*4+q];d[(k*W+x)*4+3]=255;c++}y=b;}}
 if(c){await sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(f+'.tmp');fs.renameSync(f+'.tmp',f);}console.log(n,m,c);}
let t=0;for(const f of fs.readdirSync('hi/png').filter(f=>f.endsWith('.png'))){t+=(await sharp('hi/png/'+f).resize(2200).webp({quality:78,alphaQuality:85}).toBuffer()).length}console.log('all layers webp MB',(t/1e6).toFixed(2),fs.readdirSync('hi/png').length);
