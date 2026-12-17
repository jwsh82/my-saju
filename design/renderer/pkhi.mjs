import { createRequire } from 'module'; const require=createRequire('/Users/jwsho7/app-showcase/'); const sharp=require('sharp'); import fs from 'fs';
for(const m of ['night','dawn'])for(const n of ['pkfar','pkmid','pknear'])await sharp(fs.readFileSync(`hi/raw/${n}_${m}.rgba`),{raw:{width:2640,height:2250,channels:4}}).png().toFile(`hi/png/${n}_${m}.png`);
