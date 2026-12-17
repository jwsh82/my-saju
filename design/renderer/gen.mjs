import fs from 'fs';
const A=process.argv[2]||'png', P=process.argv[3]||'t/png'; // asset folders
const order=['sky','far','blue','mist1','hillA','hillB','mist2','hillC','peak','mist3','right','left','fore'];
const ly=(n,m,st='',dir=A)=>`<div class="ly" style="background-image:url(${dir}/${n}_${m}.png);${st}"></div>`;
const head=t=>`<!doctype html><meta charset=utf8><title>${t}</title><link rel=stylesheet href=base.css>`;
const nav=`<nav><b>My Saju</b><div><span>About</span><span>Experience</span><span>Skills</span><span>Projects</span><span>Contact</span></div></nav>`;
// hero: p = scroll progress 0..1, every layer lifts at its own speed
const speed={sky:.04,far:.10,blue:.15,mist1:.17,hillA:.21,hillB:.29,mist2:.33,hillC:.42,peak:.50,mist3:.56,right:.74,left:.80,fore:1.0};
const hero=(p=0,navOn=1)=>{const s=p*900;let h='';for(const n of order){
  h+=ly(n,'night',`transform:translateY(${-s*speed[n]}px)`);
  if(n==='sky')h+=`<div class="title" style="top:${282+s*.08}px">My Saju</div>`;
  if(n==='fore')h+=`<div style="position:absolute;left:0;right:0;top:${1290-s}px;height:1200px;background:linear-gradient(transparent,var(--rock) 180px)"></div>`;
  if(n==='right')h+=`<div class="lamp" style="left:1415px;top:${772-s*speed.right}px"></div>`;}
  h+=`<div style="position:absolute;left:0;right:0;bottom:0;height:420px;background:linear-gradient(transparent,rgba(18,14,21,.55) 60%,var(--rock))"></div>`;
  h+=`<div style="position:absolute;left:0;right:0;top:${700-s*.6}px;text-align:center;font-size:25px;opacity:${Math.max(0,1-p*3.4)}">Your name, and what you do in one line</div>`;
  h+=`<div class="cue" style="top:${892-s*.6}px;opacity:${Math.max(0,1-p*3.4)}"></div>`;return `<section class="scene" style="height:1000px">${h}${navOn?nav:''}</section>`;};
const pk=['sky','pkfar','mist1','pkmid','mist2','pknear','mist3'];
const range=mix=>pk.map(n=>{const d=n.startsWith('pk')?P:A;const b=n.startsWith('mist');return ly(n,'night','',d)+ly(n,'dawn',`opacity:${mix}${b?';':''}`,d)}).join('');
const label=(x,y,t,top,size=24)=>`<div style="position:absolute;left:${x}px;top:${top+38}px;width:1px;height:${y-top-46}px;background:linear-gradient(rgba(236,231,240,.85),rgba(236,231,240,.25))"></div><div style="position:absolute;left:${x-120}px;width:240px;text-align:center;top:${top}px;font:400 ${size}px/1.3 Seravek;white-space:nowrap">${t}</div>`;
const about=`<section class="scene" style="height:940px;background:var(--rock)">
 <div style="position:absolute;left:170px;top:110px;width:440px;height:580px;background:linear-gradient(170deg,#4d4761,#2b2536 70%);border-radius:3px"><div style="position:absolute;left:0;right:0;top:250px;text-align:center;color:#cfc5d8;font-size:22px">Your photo</div></div>
 ${ly('hillC','night','top:-190px;filter:brightness(.62)')}
 <div style="position:absolute;inset:auto 0 0 0;height:360px;background:linear-gradient(transparent,var(--rock) 78%)"></div>
 <div style="position:absolute;left:760px;top:130px;width:660px"><h2>About me</h2>
 <p style="margin-top:28px;font-size:25px;line-height:1.55;color:#dcd5e2">Two or three sentences about who you are, what you are good at, and what kind of work you want next. Written in your own voice.</p>
 <div style="display:grid;grid-template-columns:150px 1fr;row-gap:10px;margin-top:38px;color:var(--soft)"><span>Based in</span><span style="color:var(--frost)">Your city</span><span>Works as</span><span style="color:var(--frost)">Your profession</span><span>Languages</span><span style="color:var(--frost)">Languages you speak</span></div></div></section>`;
// experience: newest job sits highest on the ridge
const k=1.62, RX=x=>x*k-60, RY=y=>(y-538)*k+150;
const ridge=[[106,640],[302,694],[400,866],[497,927]];
const jobs=[['Now','Current role','Company name'],['Year','Role before that','Company name'],['Year','Earlier role','Company name'],['Year','First role','Company name']];
const exp=`<section class="scene" style="height:1100px;background:var(--rock)">
 <div style="position:absolute;inset:0;background:radial-gradient(820px 430px at 46% 43%,#2a253d,transparent 100%)"></div>
 <div class="ly" style="background-image:url(${A}/left_night.png);left:${RX(-80)}px;top:${RY(0)}px;width:${1760*k}px;height:${1500*k}px;filter:brightness(1.25)"></div>
 <div style="position:absolute;inset:auto 0 0 0;height:320px;background:linear-gradient(transparent,var(--rock))"></div>
 <h2 style="position:absolute;left:940px;top:60px">Experience</h2>
 ${ridge.map(([x,y],i)=>{const X=RX(x),Y=RY(y)-4;const ty=[236,428,620,812][i];return `<div class="lamp" style="left:${X}px;top:${Y}px"></div>
 <svg style="position:absolute;left:0;top:0" width=1600 height=1180><path d="M${X+14} ${Y} L 905 ${ty+20}" stroke="#f4bd86" stroke-opacity=".34" fill="none"/></svg>
 <div style="position:absolute;left:940px;top:${ty}px;width:560px"><div style="display:flex;gap:26px;align-items:baseline"><span style="color:var(--lamp);width:54px">${jobs[i][0]}</span><h3>${jobs[i][1]}</h3></div><p style="margin:6px 0 0 80px;color:var(--soft)">${jobs[i][2]}. One or two lines on what you did and what changed because of it.</p></div>`}).join('')}</section>`;
const skills=`<section class="scene" style="height:920px">${range(.34)}
 <div style="position:absolute;inset:0 0 auto 0;height:260px;background:linear-gradient(var(--rock),transparent)"></div>
 <div style="position:absolute;inset:auto 0 0 0;height:330px;background:linear-gradient(transparent,var(--rock))"></div>
 <h2 style="position:absolute;left:100px;top:96px">Skills</h2>
 <p style="position:absolute;left:100px;top:182px;width:430px;color:#d9d1e0">The closer the peak, the more I use it.</p>
 ${label(404,420,'Skill nine',318,21)}${label(776,467,'Skill eight',318,21)}${label(1100,390,'Skill seven',310,21)}${label(1372,468,'Skill six',318,21)}
 ${label(170,512,'Skill five',262,25)}${label(980,522,'Skill four',262,25)}${label(1500,545,'Skill three',262,25)}
 ${label(674,682,'Skill two',196,32)}${label(1256,610,'Skill one',196,32)}</section>`;
const shot=(x,y,w,h,t,c,z)=>`<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;z-index:${z}"><div style="height:${h}px;background:${c};border-radius:3px;display:grid;place-items:center;color:#cdc3d6;box-shadow:0 40px 80px rgba(5,3,8,.6)">Project image</div><h3 style="margin-top:20px">${t}</h3><p style="color:var(--soft);font-size:19px">What it is, and your part in it.</p></div>`;
const projects=`<section class="scene" style="height:1130px;background:var(--rock)">
 <h2 style="position:absolute;left:100px;top:60px">Projects</h2>
 ${ly('hillB','night','top:-260px;filter:brightness(.55);opacity:.7')}<div style="position:absolute;inset:auto 0 0 0;height:760px;background:linear-gradient(transparent,var(--rock) 80%)"></div>
 ${shot(100,190,830,600,'Project one','linear-gradient(160deg,#5a4a63,#2d2636)',3)}${shot(1010,90,490,320,'Project two','linear-gradient(160deg,#3f5063,#232735)',2)}${shot(1010,590,490,320,'Project three','linear-gradient(160deg,#634a50,#31242e)',2)}</section>`;
const edu=`<section class="scene" style="height:560px;background:var(--rock)"><div style="position:absolute;left:100px;top:40px;width:640px"><h2 style="font-size:46px">Education</h2>${[['Course or degree','School, year'],['Course or degree','School, year']].map(r=>`<div style="margin-top:30px"><h3 style="font-size:26px">${r[0]}</h3><span style="color:var(--soft)">${r[1]}</span></div>`).join('')}</div>
 <div style="position:absolute;left:860px;top:40px;width:640px"><h2 style="font-size:46px">Certificates</h2>${[['Certificate name','Given by, year'],['Certificate name','Given by, year'],['Certificate name','Given by, year']].map(r=>`<div style="margin-top:30px"><h3 style="font-size:26px">${r[0]}</h3><span style="color:var(--soft)">${r[1]}</span></div>`).join('')}</div></section>`;
const contact=`<section class="scene" style="height:1000px">${order.map(n=>ly(n,'dawn')).join('')}
 <div style="position:absolute;inset:0 0 auto 0;height:520px;background:linear-gradient(var(--rock),rgba(30,24,44,.62) 30%,rgba(40,28,48,.34) 62%,transparent)"></div>
 <div style="position:absolute;left:0;right:0;top:150px;text-align:center"><h2 style="font-size:116px;color:#fff8ef">Let’s talk</h2>
 <div style="margin-top:34px;display:flex;gap:18px;justify-content:center;font-size:21px"><span style="background:#2a1d2b;color:#fdf1e4;padding:14px 30px;border-radius:30px">Email me</span><span style="border:1.5px solid #2a1d2b;color:#2a1d2b;padding:13px 30px;border-radius:30px">Download my CV</span></div></div>
 <div style="position:absolute;left:64px;right:64px;bottom:34px;display:flex;justify-content:space-between;font-size:18px;color:#e9dccf"><span>My Saju</span><span><span style="margin-left:30px">LinkedIn</span><span style="margin-left:30px">GitHub</span><span style="margin-left:30px">Your city</span></span></div></section>`;
fs.writeFileSync('hero.html',head('hero')+hero());
fs.writeFileSync('page.html',head('page')+hero()+about+exp+skills+projects+edu+contact);
// layer breakdown
const groups=[['Stars and sky','4%',['sky']],['Title','8%',['T']],['Far ranges','10 to 15%',['far','blue','mist1']],['Hills and mist','20 to 40%',['hillA','hillB','mist2','hillC']],['Crags','50 to 80%',['peak','mist3','right','left']],['Foreground rock','100%',['fore']]];
const ex=groups.map((g,i)=>{const X=64+i*196,Y=150+i*22;return `<div style="position:absolute;left:${X}px;top:${Y}px;width:800px;height:500px;transform:perspective(2200px) rotateY(48deg);transform-origin:0 50%;z-index:${i}"><div style="width:800px;height:500px;overflow:hidden;position:relative;${i?'background:rgba(150,135,170,.05);':''}outline:1px solid rgba(236,231,240,.30)"><div style="position:absolute;left:0;top:0;width:1600px;height:1000px;transform:scale(.5);transform-origin:0 0;overflow:hidden">${g[2].map(n=>n==='T'?`<div class="title" style="top:282px">My Saju</div>`:ly(n,'night')).join('')}</div></div></div>`}).join('');
fs.writeFileSync('depth.html',head('depth')+`<section class="scene" style="height:1400px;background:#171320">
 <h2 style="position:absolute;left:64px;top:44px;font-size:46px">How the scene comes apart</h2>${ex}
 ${groups.map((g,i)=>`<div style="position:absolute;left:${72+i*196}px;top:${690+i*22}px;width:186px"><div style="font-size:21px">${g[0]}</div><div style="color:var(--lamp);font-size:18px">moves ${g[1]}</div></div>`).join('')}
 <h2 style="position:absolute;left:64px;top:905px;font-size:46px">The first scroll</h2>
 ${[0,.4,.8].map((p,i)=>`<div style="position:absolute;left:${64+i*500}px;top:990px;width:472px;height:295px;overflow:hidden;border-radius:3px"><div style="transform:scale(.295);transform-origin:0 0;width:1600px;height:1000px">${hero(p,i==0)}</div></div><div style="position:absolute;left:${64+i*500}px;top:1300px;color:var(--soft);font-size:19px">${['You arrive','The ridges rise and cover the name','The rock closes in and About begins'][i]}</div>`).join('')}</section>`);
[['hero',hero()],['about',about],['exp',exp],['skills',skills],['projects',projects],['edu',edu],['contact',contact]].forEach(([n,h],i)=>fs.writeFileSync(`s${i}.html`,head(n)+h));
