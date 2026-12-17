// Layered mountain renderer: every ridge is its own eroded heightfield, raymarched to RGBA.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#include <dispatch/dispatch.h>
typedef struct {float x,y,z;} v3;
static inline v3 V(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline v3 mul(v3 a,float s){return V(a.x*s,a.y*s,a.z*s);}
static inline v3 had(v3 a,v3 b){return V(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline v3 norm(v3 a){return mul(a,1.f/sqrtf(dot(a,a)));}
static inline v3 mixv(v3 a,v3 b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float sstep(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float lerp(float a,float b,float t){return a+(b-a)*t;}
static inline uint32_t hu(int x,int y,int s){uint32_t h=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)s*2246822519u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2654435761u;return h^(h>>15);}
static inline float hf(int x,int y,int s){return (hu(x,y,s)&0xffffff)/16777216.f;}
static float gn(float x,float y,int s){ // gradient noise -1..1
  int ix=(int)floorf(x),iy=(int)floorf(y);float fx=x-ix,fy=y-iy;
  float u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10);float g[4];
  for(int k=0;k<4;k++){int dx=k&1,dy=k>>1;float a=hf(ix+dx,iy+dy,s)*6.2831853f;g[k]=cosf(a)*(fx-dx)+sinf(a)*(fy-dy);}
  return 1.5f*lerp(lerp(g[0],g[1],u),lerp(g[2],g[3],u),v);}
static float fbm(float x,float y,int o,int s){float a=.5f,r=0;for(int i=0;i<o;i++){r+=a*gn(x,y,s+i);float nx=.8f*x*2.03f-.6f*y*2.03f;y=.6f*x*2.03f+.8f*y*2.03f;x=nx;a*=.5f;}return r;}
static float ridged(float x,float y,int o,int s){float a=.5f,r=0,w=1;for(int i=0;i<o;i++){float n=1-fabsf(gn(x,y,s+i));n*=n;n*=w;w=clampf(n*1.8f,0,1);r+=a*n;float nx=.8f*x*2.07f-.6f*y*2.07f;y=.6f*x*2.07f+.8f*y*2.07f;x=nx;a*=.5f;}return r;}

enum {GW=1600,GH=800};
typedef struct {const char*name;float z0,z1,halfw;int kind,seed;float drops;float trees;float snow;} Layer;
// kind: 0 far range,1 hills,2 left peak,3 right crag,4 left crag,5 foreground
static Layer L[]={
 {"far",  60,78, 54, 0,11,.12f,0,0},
 {"blue", 31,42, 29, 1,23,.2f,0,0},
 {"hillA",18,25, 17.5f, 1,37,.25f,0,0},
 {"hillB",10.5f,15.f,10.5f,1,41,.3f,.4f,0},
 {"hillC",5.6f,8.6f,6.2f,1,59,.3f,1.f,0},
 {"peak", 5.2f,9.4f,6.6f,2,71,.22f,0,1},
 {"right",2.5f,5.0f,3.6f,3,83,.16f,0,.30f},
 {"left", 1.9f,4.1f,3.0f,4,97,.16f,0,.30f},
 {"pkfar",23,35, 25, 6,131,.2f,0,1},
 {"pkmid",12,19, 13, 7,149,.2f,0,.9f},
 {"pknear",6.4f,10.5f, 7.4f, 8,167,.25f,.8f,.0f},
 {"fore", .75f,1.5f,1.15f,5,113,.15f,0,0},
};
enum{NL=sizeof(L)/sizeof(L[0])};
static const float CAM=2.6f;
static float *H,*AO;static Layer C;static float cellx,cellz;

static float shape(float x,float z){
  float zc=(C.z0+C.z1)*.5f,zw=(C.z1-C.z0)*.5f,u=(z-zc)/zw,s=x/C.halfw; // s -1..1 , u -1..1
  float endf=1-sstep(.62f,1.f,fabsf(u));
  float wx=x+.12f*C.halfw*fbm(x/C.halfw*3,z/C.halfw*3,3,C.seed+50),wz=z+.12f*C.halfw*fbm(x/C.halfw*3+9,z/C.halfw*3,3,C.seed+60);
  if(C.kind==0){float q=6.5f/C.halfw;float r=ridged(wx*q,wz*q*.35f,7,C.seed);float big=.5f+.9f*fbm(x*1.7f/C.halfw+4,2,2,C.seed+5);return 1.0f+endf*(.55f+2.9f*powf(r,1.35f)*(.45f+.75f*big));}
  if(C.kind==1){float q=(C.seed==59?2.5f:C.seed==41?3.0f:3.8f)/C.halfw;float r=.80f*powf(ridged(wx*q,wz*q*.5f,7,C.seed),1.3f)*1.25f+.22f*(.5f+fbm(wx*q*.8f,wz*q*.8f,6,C.seed+7));
    float big=.5f+1.0f*fbm(x*1.5f/C.halfw+C.seed,1,2,C.seed+9);
    float base= C.seed==23?1.05f: C.seed==37?.86f: C.seed==41?.80f:.66f, top= C.seed==23?2.05f: C.seed==37?1.62f: C.seed==41?1.30f:1.08f;
    float bowl=(.50f+.75f*big)*(1+.35f*s*s); if(C.seed==59) bowl=(.60f+.30f*big)+.75f*s*s;
    return .35f+endf*(base-.35f+top*r*bowl);}
  if(C.kind>=6){ // named summits for the skills panorama: x, z offset, height
    static const float P6[][3]={{-13.5f,.1f,4.1f},{-7.2f,-.1f,5.05f},{-.6f,.15f,4.35f},{5.6f,-.05f,5.5f},{12.2f,.1f,4.5f},{19,0,3.9f},{-20,0,3.6f}};
    static const float P7[][3]={{-6.2f,0,3.0f},{-2.5f,.1f,2.62f},{1.7f,-.1f,2.95f},{6.0f,.05f,3.15f},{-10.5f,0,2.7f},{10.5f,0,2.6f}};
    static const float P8[][3]={{-3.9f,0,2.30f},{-.7f,.05f,2.02f},{2.6f,0,2.26f},{6.2f,0,2.4f},{-6.8f,0,2.2f}};
    const float(*P)[3]=C.kind==6?P6:C.kind==7?P7:P8;int n=C.kind==6?7:C.kind==7?6:5;float sl=C.kind==6?.60f:C.kind==7?.58f:.52f;
    float ww=.10f*(C.kind==6?3.f:C.kind==7?1.8f:1.f);float acc=0;float k=C.kind==6?2.6f:C.kind==7?4.2f:6.f;
    float mx=x+ww*4*fbm(x*.9f/(ww*10),z*.9f/(ww*10),4,C.seed+1),mz=z+ww*4*fbm(x*.9f/(ww*10)+7,z*.9f/(ww*10),4,C.seed+2);
    for(int i=0;i<n;i++){float dx=mx-P[i][0],dz=mz-(zc+P[i][1]*zw);float ang=atan2f(dz,dx);float spur=1+.16f*cosf(3*ang+i*1.7f)+.08f*cosf(5*ang+i);float d=hypotf(dx,dz)*spur;acc+=expf(k*(P[i][2]-sl*d-.06f*d*d/(ww*10)));}
    float m=logf(acc+expf(k*.5f))/k;float q=C.kind==6?.42f:C.kind==7?.75f:1.1f;float r=ridged(wx*q,wz*q,8,C.seed);
    return lerp(.4f,m,endf)-.12f*(C.kind==6?2.2f:1.3f)+ (C.kind==6?.95f:C.kind==7?.55f:.34f)*r*endf*sstep(.4f,1.6f,m);}
  if(C.kind==2){ // snowy peak on the left
    float px=-2.95f,pz=7.4f;float d=hypotf((x-px)*1.0f,(z-pz)*.9f);float cone=2.55f-.60f*d-.10f*d*d*.4f;
    float px2=-4.3f;float d2=hypotf(x-px2,(z-7.0f));float c2=2.60f-.5f*d2; cone=fmaxf(cone,c2);
    cone=fmaxf(cone,.2f);float r=ridged(wx*.85f,wz*.85f,7,C.seed);return cone-.52f+1.02f*r*sstep(.2f,1.6f,cone)+.05f;}
  if(C.kind==3){ // right crag: high at right edge, falling to the middle
    float t=clampf((x+.10f)/2.75f,0,1.3f);float ridge=1.20f+1.88f*powf(t,1.12f)-.50f*fabsf(u)*(.4f+t);
    float left=sstep(-.75f,.35f,x);ridge=lerp(.3f,ridge,left);
    float r=ridged(wx*1.05f,wz*1.05f,8,C.seed);return endf*(ridge-.42f+.80f*r*(.35f+.65f*left));}
  if(C.kind==4){ // left crag, the biggest mass
    float t=clampf((-x+.22f)/2.05f,0,1.3f);float ridge=1.30f+1.52f*powf(t,1.05f)-.5f*fabsf(u)*(.4f+t);
    float rt=1-sstep(-.10f,.85f,x);ridge=lerp(.3f,ridge,rt);
    float r=ridged(wx*1.25f,wz*1.25f,8,C.seed);return endf*(ridge-.40f+.82f*r*(.3f+.7f*rt));}
  // foreground lip
  {float r=ridged(wx*2.1f,wz*2.1f,8,C.seed+4);float hump=.085f*expf(-powf((x+.13f)/.22f,2))+.16f*sstep(.22f,.75f,fabsf(x+.02f));return endf*(2.175f+hump+.15f*r)+(1-endf)*1.7f;}
}
static inline int cl(int v,int a,int b){return v<a?a:v>b?b:v;}
static float sampleM(const float*M,float x,float z){
  float gx=(x+C.halfw)/cellx,gz=(z-C.z0)/cellz;gx=clampf(gx,0,GW-1.001f);gz=clampf(gz,0,GH-1.001f);
  int ix=(int)gx,iz=(int)gz;float fx=gx-ix,fz=gz-iz;
  // smooth bicubic-ish weights hide the grid
  const float*a=M+iz*GW+ix;
  return lerp(lerp(a[0],a[1],fx),lerp(a[GW],a[GW+1],fx),fz);}
static void erodeG(float*H,int GW,int GH,float cellx,int n){
  float K=cellx*170.f;for(int i=0;i<GW*GH;i++)H[i]/=K;
  uint32_t st=C.seed*7919+1;
  #define RND() (st=st*1664525u+1013904223u,((st>>8)&0xffffff)/16777216.f)
  for(int d=0;d<n;d++){float px=RND()*(GW-3)+1,py=RND()*(GH-3)+1,dx=0,dy=0,sp=1,wa=1,sed=0;
    for(int k=0;k<48;k++){int ix=(int)px,iy=(int)py;float u=px-ix,v=py-iy;float*a=H+iy*GW+ix;
      float gx=(a[1]-a[0])*(1-v)+(a[GW+1]-a[GW])*v,gy=(a[GW]-a[0])*(1-u)+(a[GW+1]-a[1])*u;
      float h0=lerp(lerp(a[0],a[1],u),lerp(a[GW],a[GW+1],u),v);
      dx=dx*.06f-gx*.94f;dy=dy*.06f-gy*.94f;float l=hypotf(dx,dy);if(l<1e-9f)break;dx/=l;dy/=l;px+=dx;py+=dy;
      if(px<3||py<3||px>GW-5||py>GH-5)break;
      int jx=(int)px,jy=(int)py;float uu=px-jx,vv=py-jy;float*b=H+jy*GW+jx;float h1=lerp(lerp(b[0],b[1],uu),lerp(b[GW],b[GW+1],uu),vv);
      float dh=h1-h0;float cap=fmaxf(-dh,.01f)*sp*wa*4.f;
      if(sed>cap||dh>0){float dep=dh>0?fminf(dh,sed):(sed-cap)*.3f;sed-=dep;a[0]+=dep*(1-u)*(1-v);a[1]+=dep*u*(1-v);a[GW]+=dep*(1-u)*v;a[GW+1]+=dep*u*v;}
      else{float er=fminf((cap-sed)*.3f,-dh);if(ix>2&&iy>2&&ix<GW-4&&iy<GH-4){float ws=0,w[25];int q=0;for(int yy=-2;yy<=2;yy++)for(int xx=-2;xx<=2;xx++){float ww=fmaxf(0,2.5f-hypotf(xx-u,yy-v));w[q++]=ww;ws+=ww;}q=0;for(int yy=-2;yy<=2;yy++)for(int xx=-2;xx<=2;xx++)H[(iy+yy)*GW+ix+xx]-=er*w[q++]/ws;}sed+=er;}
      sp=sqrtf(fmaxf(0,sp*sp-dh*4.f));wa*=.985f;}}
  for(int i=0;i<GW*GH;i++)H[i]*=K;}
static void erode(int n){ // carve big gullies on a coarse grid, then a light fine pass
  for(int lv=8;lv>=2;lv/=2){int w=GW/lv,h=GH/lv;float*c=malloc(sizeof(float)*w*h),*c0=malloc(sizeof(float)*w*h);
    for(int j=0;j<h;j++)for(int i=0;i<w;i++){float a=0;for(int y=0;y<lv;y++)for(int x=0;x<lv;x++)a+=H[(j*lv+y)*GW+i*lv+x];c[j*w+i]=c0[j*w+i]=a/(lv*lv);}
    erodeG(c,w,h,cellx*lv,(int)(w*h*(lv==8?.9f:lv==4?.55f:.35f)));
    for(int i=0;i<w*h;i++)c[i]-=c0[i];
    for(int j=0;j<GH;j++)for(int i=0;i<GW;i++){float gx=clampf((i+.5f)/lv-.5f,0,w-1.001f),gz=clampf((j+.5f)/lv-.5f,0,h-1.001f);int ix=gx,iz=gz;float fx=gx-ix,fz=gz-iz;fx=fx*fx*(3-2*fx);fz=fz*fz*(3-2*fz);float*a=c+iz*w+ix;H[j*GW+i]+=lerp(lerp(a[0],a[1],fx),lerp(a[w],a[w+1],fx),fz);}
    free(c);free(c0);}
  erodeG(H,GW,GH,cellx,n);}
static void blur(const float*s,float*d,int r){float*t=malloc(sizeof(float)*GW*GH);
  for(int y=0;y<GH;y++){float a=0;for(int x=-r;x<=r;x++)a+=s[y*GW+cl(x,0,GW-1)];for(int x=0;x<GW;x++){t[y*GW+x]=a/(2*r+1);a+=s[y*GW+cl(x+r+1,0,GW-1)]-s[y*GW+cl(x-r,0,GW-1)];}}
  for(int x=0;x<GW;x++){float a=0;for(int y=-r;y<=r;y++)a+=t[cl(y,0,GH-1)*GW+x];for(int y=0;y<GH;y++){d[y*GW+x]=a/(2*r+1);a+=t[cl(y+r+1,0,GH-1)*GW+x]-t[cl(y-r,0,GH-1)*GW+x];}}free(t);}

static float treeH(float x,float z,float*id){ // conifers as little cones, km
  const float c=.016f;int ix=(int)floorf(x/c),iz=(int)floorf(z/c);float best=0;*id=0;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){int a=ix+i,b=iz+j;float r=hf(a,b,901);if(r<.16f)continue;
    float cx=(a+.15f+.7f*hf(a,b,902))*c,cz=(b+.15f+.7f*hf(a,b,903))*c;float ht=.011f+.017f*hf(a,b,904)*hf(a,b,905);float rad=.0062f+.003f*r;
    float d=hypotf(x-cx,z-cz);float h=ht*(1-d/rad);if(h>best){best=h;*id=r;}}
  return best;}
static float height(float x,float z,float lod,float*tree){
  float h=sampleM(H,x,z);*tree=0;
  if(C.kind>=2){float f=C.kind==5?26.f:C.kind==2?6.f:C.kind==6?1.6f:C.kind==7?3.2f:C.kind==8?5.f:12.f;float a=C.kind==5?.013f:C.kind==2?.05f:C.kind==6?.16f:C.kind==7?.085f:C.kind==8?.04f:.030f;int o=lod<.0012f?6:4;
    float wob=.06f*gn(x*f*.35f,z*f*.35f,77);float r=ridged((x+wob)*f*.7f+h*f*.5f,(z-wob)*f*.7f,o,300+C.seed)-.45f;h+=a*1.15f*r; h+=a*.30f*fbm(x*f*2.1f+z*f,h*f*4.f-x*f*1.1f,4,500);}
  else h+=.006f*C.halfw*.3f*fbm(x*18/C.halfw,z*18/C.halfw,4,400);
  if(C.trees>0){float id;float m=sstep(-.25f,.15f,fbm(x*1.3f,z*1.3f,3,700)+.18f);if(m>.05f){float t=treeH(x,z,&id)*m*(C.trees<1?.9f:1);h+=t;*tree=t>0?.35f+id*.65f:.2f;}}
  return h;}
typedef struct {v3 fogFar,fogMid,fogNear,amb,key,kd,glow;float beta,hb,exposure;} Mood;
static Mood M[2];
static v3 srgb(int r,int g,int b){v3 c=V(r/255.f,g/255.f,b/255.f);return V(powf(c.x,2.2f),powf(c.y,2.2f),powf(c.z,2.2f));}
static void moods(){
  // night with a mauve afterglow
  M[0].fogFar=srgb(158,140,164);M[0].fogMid=srgb(88,108,130);M[0].fogNear=srgb(74,67,82);
  M[0].amb=V(.026f,.027f,.042f);M[0].key=V(.25f,.205f,.265f);M[0].kd=norm(V(.50f,.42f,.36f));M[0].glow=srgb(205,165,180);M[0].beta=.020f;M[0].hb=.30f;M[0].exposure=1;
  // first sun
  M[1].fogFar=srgb(246,196,158);M[1].fogMid=srgb(190,142,140);M[1].fogNear=srgb(134,100,112);
  M[1].amb=V(.085f,.075f,.11f);M[1].key=V(2.3f,1.15f,.55f);M[1].kd=norm(V(.42f,.20f,.62f));M[1].glow=srgb(255,206,150);M[1].beta=.022f;M[1].hb=.30f;M[1].exposure=1;}

int main(int ac,char**av){
  float S=ac>1?atof(av[1]):1;int SS=ac>2?atoi(av[2]):1;const char*only=ac>3?av[3]:"";
  moods();int W=(int)(1760*S),Hh=(int)(1500*S);float F=1537*S,cx=W*.5f,hy=530*S;
  H=malloc(sizeof(float)*GW*GH);AO=malloc(sizeof(float)*GW*GH);float*B=malloc(sizeof(float)*GW*GH);
  for(int li=0;li<NL;li++){C=L[li];if(*only&&!strstr(only,C.name))continue;cellx=2*C.halfw/(GW-1);cellz=(C.z1-C.z0)/(GH-1);
    dispatch_apply(GH,dispatch_get_global_queue(0,0),^(size_t j){for(int i=0;i<GW;i++)H[j*GW+i]=shape(-C.halfw+i*cellx,C.z0+j*cellz);});
    erode((int)(GW*GH*C.drops));
    blur(H,B,6);blur(H,AO,28);for(int i=0;i<GW*GH;i++){float a=(H[i]-B[i])/(cellx*7),b=(H[i]-AO[i])/(cellx*30);AO[i]=clampf(.62f+.55f*a+.5f*b,.12f,1.25f);}
    uint8_t*out[2];for(int m=0;m<2;m++)out[m]=calloc(W*(size_t)Hh,4);uint8_t**op=out;
    dispatch_apply(Hh,dispatch_get_global_queue(0,0),^(size_t py){for(int px=0;px<W;px++){
      v3 acc[2]={{0,0,0},{0,0,0}};float cov=0;
      for(int s=0;s<SS*SS;s++){float sx=px+((s%SS)+.5f)/SS,sy=py+((s/SS)+.5f)/SS;
        v3 d=V((sx-cx)/F,-(sy-hy)/F,1);float z=C.z0*1.0005f,prev=z;int hit=0;float tr=0,pz=1.f/F; // march in z
        for(int k=0;k<2600&&z<C.z1;k++){float y=CAM+d.y*z,x=d.x*z;float h=sampleM(H,x,z);float gap=y-h;float margin=C.trees>0?.035f:(C.kind==6?.30f:C.kind==7?.16f:C.kind==8?.09f:C.kind>=2?.07f:.02f*C.halfw*.3f);
          if(gap>margin){prev=z;z+=fmaxf(pz*z*.8f,(gap-margin*.7f)*(C.kind>=2?.22f:.42f));continue;}
          h=height(x,z,pz*z,&tr);gap=y-h;if(gap<0){hit=1;break;}prev=z;z+=fmaxf(pz*z*(C.kind>=2?.28f:.45f),gap*(C.kind>=2?.2f:.35f));}
        if(!hit)continue;
        for(int k=0;k<7;k++){float m=(prev+z)*.5f;float t2;if(CAM+d.y*m<height(d.x*m,m,pz*m,&t2))z=m;else prev=m;}
        float x=d.x*z,y=CAM+d.y*z;float e=fmaxf(pz*z*.9f,cellx*.35f),t2;
        float h0=height(x,z,pz*z,&tr);v3 n=norm(V(h0-height(x+e,z,pz*z,&t2),e,h0-height(x,z+e,pz*z,&t2)));
        float E=cellx*3;v3 N=norm(V(sampleM(H,x-E,z)-sampleM(H,x+E,z),2*E,sampleM(H,x,z-E)-sampleM(H,x,z+E)));
        float ao=sampleM(AO,x,z);
        float f1=fbm(x*9,z*9+y*14,4,810),f2=fbm(x*40,y*60+z*20,3,820);
        v3 alb=mixv(V(.115f,.105f,.112f),V(.21f,.185f,.175f),clampf(.5f+f1*.9f+f2*.5f,0,1));
        if(C.kind==1||C.kind==0)alb=V(.055f,.062f,.058f);
        if(C.trees>0)alb=mixv(V(.045f,.052f,.046f),V(.020f,.030f,.026f),tr);
        if(C.snow>0){float sn=sstep(.60f,.80f,N.y*.55f+n.y*.45f+.30f*f1+.10f*f2+.10f*(ao-.6f))*sstep(C.kind==6?2.3f:C.kind==7?1.75f:1.55f,C.kind==6?3.5f:C.kind==7?2.5f:2.15f,y+.25f*f1)*C.snow;alb=mixv(alb,V(.78f,.80f,.86f),clampf(sn,0,1));}
        float dist=z*sqrtf(1+d.x*d.x+d.y*d.y);
        for(int m=0;m<2;m++){Mood*mo=&M[m];
          float sh=1;{float st=cellx*2.5f,t=st*1.5f;for(int k=0;k<46;k++){float sx2=x+mo->kd.x*t,sz=z+mo->kd.z*t,sy2=y+mo->kd.y*t;if(sz>C.z1||sz<C.z0||fabsf(sx2)>C.halfw)break;float g=sy2-sampleM(H,sx2,sz);sh=fminf(sh,clampf(.5f+g/(t*.10f),0,1));if(sh<=0)break;t+=st*(1+k*.10f);}}
          float nl=fmaxf(0,dot(n,mo->kd));float up=.5f+.5f*n.y;
          v3 c=had(alb,add(mul(mo->amb,up*ao*1.5f),mul(mo->key,nl*sh*(.35f+.65f*ao))));
          // light wrapping around the rim from the glowing horizon
          float rim=powf(clampf(1-fmaxf(0,-dot(n,norm(d))),0,1),3)*clampf(n.z*.6f+.5f,0,1);c=add(c,mul(had(alb,mo->glow),rim*ao*(m?.55f:.16f)));
          // aerial perspective + valley mist
          float yc=CAM,dy=yc-y;float hi=fabsf(dy)<1e-3f?expf(-(yc-.95f)/mo->hb):mo->hb*(expf(-(y-.95f)/mo->hb)-expf(-(yc-.95f)/mo->hb))/dy;
          float mist=.5f+.9f*(.5f+fbm(x/C.halfw*2.5f,z/C.halfw*4+y,3,840));
          float od=mo->beta*dist*(1+.0f)+clampf(hi,0,50)*dist*.42f*mist;float T=expf(-od);
          v3 fog=mixv(mo->fogNear,mo->fogMid,sstep(7,24,dist));fog=mixv(fog,mo->fogFar,sstep(42,100,dist)*.75f);
          float ctr=expf(-powf((sx/S-880)/620,2));fog=mul(fog,.72f+.42f*ctr);
          if(m==1){float sun=expf(-powf((sx/S-1040)/330,2));fog=add(fog,mul(mo->glow,.26f*sun*sstep(4,40,dist)));}
          c=add(mul(c,T),mul(fog,1-T));acc[m]=add(acc[m],c);}
        cov++;}
      if(cov>0)for(int m=0;m<2;m++){v3 c=mul(acc[m],1.f/cov);uint8_t*o=op[m]+4*(py*W+px);float dn=(hf(px,py,77+m)+hf(px,py,79+m)-1)*.9f;
        float q[3]={c.x,c.y,c.z};for(int k=0;k<3;k++)o[k]=(uint8_t)clampf(powf(q[k],1/2.2f)*255+dn+.5f,0,255);o[3]=(uint8_t)(255*cov/(SS*SS)+.5f);}
    }});
    for(int m=0;m<2;m++){char fn[200];snprintf(fn,200,"raw/%s_%s.rgba",C.name,m?"dawn":"night");FILE*f=fopen(fn,"wb");fwrite(out[m],4,W*(size_t)Hh,f);fclose(f);free(out[m]);}
    fprintf(stderr,"%s ok\n",C.name);}
  printf("%d %d\n",W,Hh);}
