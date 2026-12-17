#include "common.h"
static v3 srgb(float r,float g,float b){return V(powf(r/255,2.2f),powf(g/255,2.2f),powf(b/255,2.2f));}
static v3 ramp(const float (*st)[4],int n,float t){for(int i=0;i<n-1;i++)if(t<=st[i+1][0]){float u=clampf((t-st[i][0])/(st[i+1][0]-st[i][0]),0,1);u=u*u*(3-2*u)*.5f+u*.5f;return mixv(srgb(st[i][1],st[i][2],st[i][3]),srgb(st[i+1][1],st[i+1][2],st[i+1][3]),u);}return srgb(st[n-1][1],st[n-1][2],st[n-1][3]);}
int main(int ac,char**av){float S=atof(av[1]);int W=1760*S,Hh=1500*S;uint8_t*out[2];
 static const float N0[][4]={{-400,5,11,28},{0,9,19,44},{150,26,36,70},{290,60,58,98},{400,104,90,128},{480,150,124,148},{535,190,156,166},{700,120,130,145}};
 static const float D0[][4]={{-400,38,52,92},{0,62,78,122},{170,112,112,150},{310,178,146,158},{420,224,170,152},{495,240,196,162},{535,248,212,176},{700,240,190,150}};
 for(int m=0;m<2;m++){uint8_t*o=out[m]=malloc(W*(size_t)Hh*4);v3*I=malloc(sizeof(v3)*W*Hh);
  dispatch_apply(Hh,dispatch_get_global_queue(0,0),^(size_t py){for(int px=0;px<W;px++){float x=px/S,y=py/S;
    v3 c=m?ramp(D0,8,y):ramp(N0,8,y);float nx=(x-880)/880;
    if(m==0){ // warm shoulders left and right, cool core, like a fading afterglow
      float sh=sstep(.35f,1.1f,fabsf(nx+.05f))*sstep(150,430,y);c=mixv(c,srgb(138,88,94),sh*.42f);
      // airglow curtains
      float u=x/1760;float cur=.5f+.5f*fbm(u*9,y*.0006f,4,31);float cur2=.5f+.5f*fbm(u*26,y*.0005f+4,3,37);float cc=powf(clampf(cur*.75f+cur2*.35f-.18f,0,1),2.2f);
      {float lift=expf(-powf((x-850)/520,2))*expf(-powf((y-455)/170,2));c=add(c,mul(srgb(176,164,196),lift*.34f));}float vert=sstep(60,400,y)*(1-sstep(520,560,y)*.3f);float ctr=expf(-powf((x-840)/560,2));
      c=add(c,mul(srgb(196,170,206),cc*vert*(.16f+.95f*ctr)));
      // milky way
      float ax=x-640,ay=y-40;float al=ax*.36f+ay*.93f,ac2=ax*.93f-ay*.36f;ac2+=30*fbm(al*.004f,2,3,41);float band=expf(-powf(ac2/120,2)),core=expf(-powf(ac2/46,2));
      float cl1=.5f+.9f*fbm(x*.008f,y*.008f,6,43);float dust=sstep(.05f,.45f,fbm(x*.011f+5,y*.007f,6,47)+.35f*core-.12f);
      float fade=1-sstep(170,430,y);c=add(c,mul(srgb(92,112,186),band*clampf(cl1,0,1.3f)*fade*.55f));c=add(c,mul(srgb(176,170,206),core*clampf(cl1,0,1.3f)*(1-.75f*dust)*fade*.34f));
    } else {float sx=x-1040,sy=y-520;float r=sqrtf(sx*sx+sy*sy*1.7f);c=add(c,add(mul(srgb(255,226,190),.75f*expf(-r/85)),mul(srgb(255,190,130),.30f*expf(-r/300))));
      float cl1=fbm(x*.0028f,y*.013f,6,61);float cloud=sstep(.02f,.40f,cl1)*sstep(60,210,y)*(1-sstep(400,500,y));v3 cc=mixv(srgb(168,128,150),srgb(255,196,150),sstep(120,430,y)*.8f+.4f*expf(-r/300));c=mixv(c,cc,cloud*.55f);}
    I[py*W+px]=c;}});
  // stars
  uint32_t st=99;
  #define R() (st=st*1664525u+1013904223u,((st>>8)&0xffffff)/16777216.f)
  int n=m?160:9500;for(int i=0;i<n;i++){float x=R()*1760,y=R()*520;float a=R(),b=R(),cc=R();
    float ax=x-640,ay=y-40;float ac2=ax*.93f-ay*.36f;float dens=.40f+.9f*expf(-powf(ac2/150,2));if(R()>dens)continue;
    float mag=.03f+.22f*powf(a,5)+.75f*powf(a,60)+(a>.9985f?1.2f:0);float vis=1-sstep(260,505,y);if(m)vis*=.35f*(1-sstep(60,240,y));mag*=vis;if(mag<.004f)continue;
    v3 col=cc<.3f?V(1,.86f,.74f):cc<.7f?V(.95f,.96f,1):V(.74f,.84f,1);float sg=(.46f+.34f*powf(a,90))*fmaxf(S,.85f);float X=x*S,Y=y*S;int r=ceilf(sg*4);
    for(int j=-r;j<=r;j++)for(int k=-r;k<=r;k++){int xx=(int)X+k,yy=(int)Y+j;if(xx<0||yy<0||xx>=W||yy>=Hh)continue;float dx=xx+.5f-X,dy=yy+.5f-Y;float g=expf(-(dx*dx+dy*dy)/(2*sg*sg));I[yy*W+xx]=add(I[yy*W+xx],mul(col,mag*g));}(void)b;}
  for(int p=0;p<W*Hh;p++){float q[3]={I[p].x,I[p].y,I[p].z};int x=p%W,y=p/W;float dn=(hf(x,y,5+m)+hf(x,y,6+m)-1)*1.4f;for(int k=0;k<3;k++)o[p*4+k]=clampf(powf(q[k]<.7f?q[k]:.7f+.3f*(1-expf(-(q[k]-.7f)/.3f)),1/2.2f)*255+dn+.5f,0,255);o[p*4+3]=255;}
  char fn[99];snprintf(fn,99,"raw/sky_%s.rgba",m?"dawn":"night");FILE*f=fopen(fn,"wb");fwrite(o,4,W*(size_t)Hh,f);fclose(f);}
 return 0;}
