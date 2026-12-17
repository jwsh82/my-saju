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

