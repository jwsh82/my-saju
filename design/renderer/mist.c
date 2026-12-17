#include "common.h"
// soft mist sheets that sit between ridges; alpha only, coloured per mood
int main(int ac,char**av){float S=atof(av[1]);int W=1760*S,Hh=1500*S;
 static const struct {const char*n;float y,up,down,amt,sc;int seed;float nc[3],dc[3];} T[]={
  {"mist1",596,26,70,.62f,1.0f,11,{118,126,146},{238,184,158}},
  {"mist2",690,44,110,.72f,.8f,23,{104,104,124},{214,160,148}},
  {"mist3",880,90,420,.85f,.6f,37,{58,51,64},{160,118,124}}};
 for(int t=0;t<3;t++)for(int m=0;m<2;m++){uint8_t*o=malloc(W*(size_t)Hh*4);
  dispatch_apply(Hh,dispatch_get_global_queue(0,0),^(size_t py){for(int px=0;px<W;px++){float x=px/S,y=py/S;
    float wy=y+34*T[t].sc*fbm(x*.0035f*T[t].sc,y*.004f,4,T[t].seed+9);float d=wy-T[t].y;float p=d<0?expf(-d*d/(T[t].up*T[t].up)):expf(-d*d/(T[t].down*T[t].down));
    float n=.5f+.8f*fbm(x*.0042f*T[t].sc+t*7,y*.015f*T[t].sc,6,T[t].seed);float a=T[t].amt*p*sstep(.12f,.95f,n);
    float ctr=.80f+.28f*expf(-powf((x-(m?1000:860))/480,2));uint8_t*q=o+4*(py*W+px);const float*c=m?T[t].dc:T[t].nc;for(int k=0;k<3;k++)q[k]=clampf(c[k]*ctr,0,255);
    q[3]=clampf(a*255+hf(px,py,t)-.5f+.5f,0,255);}});
  char fn[99];snprintf(fn,99,"raw/%s_%s.rgba",T[t].n,m?"dawn":"night");FILE*f=fopen(fn,"wb");fwrite(o,4,W*(size_t)Hh,f);fclose(f);free(o);}
 return 0;}
