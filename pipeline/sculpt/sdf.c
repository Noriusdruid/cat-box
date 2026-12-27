// Sculpting kernel: evaluates a stack program of soft shapes, traces previews, extracts meshes.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <pthread.h>
#define NT 128
enum{ELL=1,LOFT=2,CONE=3,WEDGE=4, UNI=10,SUB=11,INT=12,UNIX=13};
typedef struct{int type;int n;float M[12];float k,k2,x0,x1;float s0,s1;float T[NT][6];}Op; // T: uLo,uHi,vLo,vHi,p
static Op*P;static int NP;
void set_prog(Op*p,int n){free(P);P=malloc(sizeof(Op)*n);memcpy(P,p,sizeof(Op)*n);NP=n;}
int op_size(){return sizeof(Op);}
static inline float smin(float a,float b,float k){if(k<=0)return a<b?a:b;float h=k-fabsf(a-b);if(h<=0)return a<b?a:b;h/=k;return (a<b?a:b)-h*h*k*.25f;}
static float prim(const Op*o,float x,float y,float z){
  float a=o->M[0]*x+o->M[1]*y+o->M[2]*z+o->M[3],b=o->M[4]*x+o->M[5]*y+o->M[6]*z+o->M[7],c=o->M[8]*x+o->M[9]*y+o->M[10]*z+o->M[11];
  if(o->type==ELL){ // rows already scaled by nothing; radii in k,k2,x0 ; exponent x1
    float rx=o->k,ry=o->k2,rz=o->x0;float qx=a/rx,qy=b/ry,qz=c/rz;float r=sqrtf(qx*qx+qy*qy+qz*qz);
    float g=sqrtf(qx*qx/(rx*rx)+qy*qy/(ry*ry)+qz*qz/(rz*rz));if(g<1e-6f)return -fminf(rx,fminf(ry,rz));return r*(r-1)/g;}
  if(o->type==CONE){ // capsule along local a from 0..x0, radii k,k2 ; flatten c by x1
    float t=a/o->x0;t=t<0?0:t>1?1:t;float r=o->k+(o->k2-o->k)*t;float da=a-t*o->x0;c*=o->x1;return sqrtf(da*da+b*b+c*c)-r;}
  if(o->type==WEDGE){ // almond opening: local a=corner axis, b=up, c=front. half-angles k(up) k2(low), half length x0, reach x1
    float r=sqrtf(b*b+c*c),ph=atan2f(b,c),A=o->x0,q=1-(a/A)*(a/A);float f=q>0?powf(q,.72f):0;float mid=.5f*(o->k-o->k2),hf=.5f*(o->k+o->k2);
    float d=r*(fabsf(ph-mid*f)-hf*f);float ea=fabsf(a)-A;if(ea>0)d=sqrtf(d*d+ea*ea);float s=sqrtf(a*a+r*r)-o->x1;return fmaxf(d,s);}
  // LOFT along local a, cross-section (b,c)
  float s=a,ex=0;if(s<o->s0){ex=o->s0-s;s=o->s0;}if(s>o->s1){ex=s-o->s1;s=o->s1;}
  float f=(s-o->s0)/(o->s1-o->s0)*(NT-1);int i=(int)f;if(i>NT-2)i=NT-2;f-=i;const float*A=o->T[i],*B=o->T[i+1];
  float uL=A[0]+(B[0]-A[0])*f,uH=A[1]+(B[1]-A[1])*f,vL=A[2]+(B[2]-A[2])*f,vH=A[3]+(B[3]-A[3])*f,p=A[4]+(B[4]-A[4])*f;
  // T stores centre(u),half lo/hi packed: uL=centre-lo etc; centre given by k-mix: midpoint
  float eg=A[5]+(B[5]-A[5])*f;float um=.5f*(uL+uH),vm=.5f*(vL+vH);float hu=.5f*(uH-uL),hv=.5f*(vH-vL);if(hu<.3f)hu=.3f;if(hv<.3f)hv=.3f;
  float u=b-um,v=c-vm;{float w=u/hu;w=w<-1?-1:w>1?1:w;v/=1+eg*w;}float q=powf(powf(fabsf(u)/hu,p)+powf(fabsf(v)/hv,p),1.f/p);float L=sqrtf(u*u+v*v);
  float d=q<1e-4f?-fminf(hu,hv):L*(1-1/q);if(q<1){float dm=-(1-q)*fminf(hu,hv);if(dm>d)d=dm;}
  if(ex>0){d=d>0?sqrtf(d*d+ex*ex):fmaxf(d,ex);}
  return d;}
float sdf(float x,float y,float z){ z=fabsf(z);float st[16];int n=0;
  for(int i=0;i<NP;i++){const Op*o=&P[i];
    if(o->type<UNI){st[n++]=prim(o,x,y,z);continue;}
    float b=st[--n],a=st[n-1];
    if(o->type==UNI)st[n-1]=smin(a,b,o->k);
    else if(o->type==SUB)st[n-1]=-smin(-a,b,o->k);
    else if(o->type==INT)st[n-1]=-smin(-a,-b,o->k);
    else {float t=(x-o->x0)/(o->x1-o->x0);t=t<0?0:t>1?1:t;t=t*t*(3-2*t);st[n-1]=smin(a,b,o->k+(o->k2-o->k)*t);}
  } return st[0];}
static inline void grad(float x,float y,float z,float*g,float e){g[0]=(sdf(x+e,y,z)-sdf(x-e,y,z))/(2*e);g[1]=(sdf(x,y+e,z)-sdf(x,y-e,z))/(2*e);g[2]=(sdf(x,y,z+e)-sdf(x,y,z-e))/(2*e);}
void eval_pts(const float*p,int n,float*d){for(int i=0;i<n;i++)d[i]=sdf(p[3*i],p[3*i+1],p[3*i+2]);}
// Newton projection + normals
typedef struct{float*p,*nr;int a,b;int it;}Pj;
static void*pjw(void*v){Pj*j=v;for(int i=j->a;i<j->b;i++){float*p=j->p+3*i,g[3];for(int t=0;t<j->it;t++){float d=sdf(p[0],p[1],p[2]);grad(p[0],p[1],p[2],g,.25f);float m=g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+1e-6f;float s=d/m;float mx=1.0f/sqrtf(m);if(s>mx)s=mx;if(s<-mx)s=-mx;p[0]-=s*g[0];p[1]-=s*g[1];p[2]-=s*g[2];}
  if(j->nr){grad(p[0],p[1],p[2],g,.5f);float m=1/sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+1e-9f);for(int c=0;c<3;c++)j->nr[3*i+c]=g[c]*m;}}return 0;}
void project(float*p,float*nr,int n,int it){pthread_t t[2];Pj j[2]={{p,nr,0,n/2,it},{p,nr,n/2,n,it}};for(int i=0;i<2;i++)pthread_create(&t[i],0,pjw,&j[i]);for(int i=0;i<2;i++)pthread_join(t[i],0);}
// Orthographic / perspective preview. cam: origin o, dirs r(ight) u(p) f(orward), out: depth, normal
typedef struct{const float*c;int w,h,a,b;float*out;}Rj;
static void*rw(void*v){Rj*j=v;const float*c=j->c;for(int y=j->a;y<j->b;y++)for(int x=0;x<j->w;x++){float*o=j->out+4*(y*j->w+x);float sx=(x-j->w*.5f)*c[12],sy=(j->h*.5f-y)*c[12];
   float p[3],d[3];for(int k=0;k<3;k++){p[k]=c[k]+(sx*c[3+k]+sy*c[6+k]);d[k]=c[9+k];}
   if(c[13]>0){for(int k=0;k<3;k++){d[k]=c[9+k]*c[13]+sx*c[3+k]+sy*c[6+k];p[k]=c[k]-c[9+k]*c[13];}float m=1/sqrtf(d[0]*d[0]+d[1]*d[1]+d[2]*d[2]);for(int k=0;k<3;k++)d[k]*=m;}
   float t=0;int hit=0;for(int i=0;i<260&&t<c[14];i++){float s=sdf(p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t);if(s<.06f){hit=1;break;}t+=s*.55f;}
   if(hit){float g[3];grad(p[0]+d[0]*t,p[1]+d[1]*t,p[2]+d[2]*t,g,.4f);float m=1/sqrtf(g[0]*g[0]+g[1]*g[1]+g[2]*g[2]+1e-9f);o[0]=t;o[1]=g[0]*m;o[2]=g[1]*m;o[3]=g[2]*m;}else{o[0]=-1;o[1]=o[2]=o[3]=0;}}return 0;}
void render(const float*c,int w,int h,float*out){pthread_t t[4];Rj j[4];for(int i=0;i<4;i++){j[i]=(Rj){c,w,h,h*i/4,h*(i+1)/4,out};pthread_create(&t[i],0,rw,&j[i]);}for(int i=0;i<4;i++)pthread_join(t[i],0);}
// Surface nets on a sparse grid
typedef struct{float*D;int nx,ny,nz;const float*o;float h;int a,b;}Gj;
#define ID(x,y,z) ((size_t)(x)*g->ny*g->nz+(size_t)(y)*g->nz+(z))
static void*gw(void*v){Gj*g=v;const int B=12;for(int bx=g->a;bx<g->b;bx+=B)for(int by=0;by<g->ny;by+=B)for(int bz=0;bz<g->nz;bz+=B){
  int ex=bx+B<g->nx?bx+B:g->nx,ey=by+B<g->ny?by+B:g->ny,ez=bz+B<g->nz?bz+B:g->nz;float R=B*g->h*.87f;
  float cd=sdf(g->o[0]+(bx+B*.5f)*g->h,g->o[1]+(by+B*.5f)*g->h,g->o[2]+(bz+B*.5f)*g->h);
  if(fabsf(cd)>R*2.6f){for(int x=bx;x<ex;x++)for(int y=by;y<ey;y++)for(int z=bz;z<ez;z++)g->D[ID(x,y,z)]=cd;continue;}
  for(int x=bx;x<ex;x++)for(int y=by;y<ey;y++)for(int z=bz;z<ez;z++)g->D[ID(x,y,z)]=sdf(g->o[0]+x*g->h,g->o[1]+y*g->h,g->o[2]+z*g->h);}return 0;}
int nets(const float*o,float h,int nx,int ny,int nz,float**V,int*nv,int**F,int*nf){
  float*D=malloc(sizeof(float)*(size_t)nx*ny*nz);int*I=malloc(sizeof(int)*(size_t)nx*ny*nz);
  Gj J={D,nx,ny,nz,o,h,0,nx};Gj*g=&J;pthread_t t[2];Gj j[2];int mid=(nx/24)*12;j[0]=J;j[0].b=mid;j[1]=J;j[1].a=mid;for(int i=0;i<2;i++)pthread_create(&t[i],0,gw,&j[i]);for(int i=0;i<2;i++)pthread_join(t[i],0);
  int cap=1<<20,n=0;float*W=malloc(cap*12);
  for(int x=0;x<nx-1;x++)for(int y=0;y<ny-1;y++)for(int z=0;z<nz-1;z++){float c[8];int m=0;for(int i=0;i<8;i++){c[i]=D[ID(x+(i&1),y+((i>>1)&1),z+((i>>2)&1))];if(c[i]<0)m|=1<<i;}
    if(m==0||m==255){I[ID(x,y,z)]=-1;continue;}float s[3]={0,0,0};int k=0;
    for(int i=0;i<8;i++)for(int a=0;a<3;a++){int q=i|(1<<a);if(q==i)continue;if((c[i]<0)!=(c[q]<0)){float f=c[i]/(c[i]-c[q]);float e[3]={i&1,(i>>1)&1,(i>>2)&1};e[a]+=f;s[0]+=e[0];s[1]+=e[1];s[2]+=e[2];k++;}}
    if(n>=cap){cap*=2;W=realloc(W,cap*12);}W[3*n]=o[0]+(x+s[0]/k)*h;W[3*n+1]=o[1]+(y+s[1]/k)*h;W[3*n+2]=o[2]+(z+s[2]/k)*h;I[ID(x,y,z)]=n++;}
  int cf=1<<20,m=0;int*Q=malloc(cf*16);
  for(int x=1;x<nx-1;x++)for(int y=1;y<ny-1;y++)for(int z=1;z<nz-1;z++){int s0=D[ID(x,y,z)]<0;
    int nb[3]={D[ID(x+1,y,z)]<0,D[ID(x,y+1,z)]<0,D[ID(x,y,z+1)]<0};
    for(int a=0;a<3;a++)if(nb[a]!=s0){if(m>=cf){cf*=2;Q=realloc(Q,cf*16);}int q[4];
      if(a==0){q[0]=I[ID(x,y-1,z-1)];q[1]=I[ID(x,y,z-1)];q[2]=I[ID(x,y,z)];q[3]=I[ID(x,y-1,z)];}
      if(a==1){q[0]=I[ID(x-1,y,z-1)];q[1]=I[ID(x-1,y,z)];q[2]=I[ID(x,y,z)];q[3]=I[ID(x,y,z-1)];}
      if(a==2){q[0]=I[ID(x-1,y-1,z)];q[1]=I[ID(x,y-1,z)];q[2]=I[ID(x,y,z)];q[3]=I[ID(x-1,y,z)];}
      if(!s0){int tt=q[1];q[1]=q[3];q[3]=tt;}for(int k=0;k<4;k++)Q[4*m+k]=q[k];m++;}}
  free(D);free(I);*V=W;*nv=n;*F=Q;*nf=m;return 0;}
void freep(void*p){free(p);}
