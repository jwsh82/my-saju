import { createRequire } from 'module'; const require=createRequire('/Users/jwsho7/app-showcase/'); const sharp=require('sharp');
let y=0;const c=[];for(let i=0;i<7;i++){const m=await sharp(`p${i}.png`).metadata();const b=await sharp(`p${i}.png`).resize(1600).png().toBuffer();c.push({input:b,left:0,top:y});y+=Math.round(m.height*1600/m.width);}
await sharp({create:{width:1600,height:y,channels:3,background:'#120e15'}}).composite(c).png().toFile('o_page.png');
for(const [k,a,h] of [[0,700,2300],[1,2960,2100],[2,5000,1700]])await sharp('o_page.png').extract({left:0,top:a,width:1600,height:Math.min(h,y-a)}).resize(1000).png().toFile(`v_${k}.png`);
await sharp('p0.png').resize(1500).toFile('v_hero.png');await sharp('o_depth.png').resize(1500).toFile('v_depth.png');console.log(y)

await sharp('p0.png').extract({left:2400,top:960,width:800,height:420}).toFile('v_zoom.png');