import { createRequire } from 'module'; const require=createRequire('/Users/jwsho7/app-showcase/'); const sharp=require('sharp'); import fs from 'fs';
const S=+process.argv[2], W=Math.trunc(1760*S), H=Math.trunc(1500*S); const names=['sky','far','blue','mist1','hillA','hillB','mist2','hillC','peak','mist3','right','left','fore'];
const dim={night:{fore:.46,left:.74,right:.78,peak:.92},dawn:{fore:.42,left:.8,right:.8}};
for(const m of ['night','dawn']){ const ls=[]; for(const n of names){ const b=fs.readFileSync(`raw/${n}_${m}.rgba`); const k=dim[m][n]??1; await sharp(b,{raw:{width:W,height:H,channels:4}}).linear([k,k,k,1],[0,0,0,0]).png({compressionLevel:6}).toFile(`png/${n}_${m}.png`); if(n!=='sky'&&!n.startsWith('pk')) ls.push({input:`png/${n}_${m}.png`}); }
 const full=await sharp(`png/sky_${m}.png`).composite(ls).png().toBuffer(); await sharp(full).extract({left:Math.round(80*S),top:0,width:Math.round(1600*S),height:Math.round(1000*S)}).png().toFile(`comp_${m}.png`); }
