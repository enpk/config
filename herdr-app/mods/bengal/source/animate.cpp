// Offline cel renderer. Input art uses a 627 px square per pose.
// Run from the bengal folder with libpng installed. See README.
#include <png.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
constexpr double pi=3.141592653589793;
constexpr int S=627,N=392;
struct Point {
    double x,y;
    Point operator+(Point b)const{return {x+b.x,y+b.y};}
    Point operator-(Point b)const{return {x-b.x,y-b.y};}
    Point operator*(double v)const{return {x*v,y*v};}
    double dot(Point b)const{return x*b.x+y*b.y;}
    Point normal()const{return {-y,x};}
};
double ramp(double a,double b,double x){
    double t=clamp((x-a)/(b-a),0.,1.);
    return t*t*(3-2*t);
}
double bell(double t,double c,double w){return ramp(w,0,abs(t-c));}
Point rotate(Point p,Point pivot,double angle){
    Point v=p-pivot;
    return pivot+v*cos(angle)+v.normal()*sin(angle);
}
struct Color {
    double r,g,b,a;
    Color operator+(Color c)const{return {r+c.r,g+c.g,b+c.b,a+c.a};}
    Color operator*(double k)const{return {r*k,g*k,b*k,a*k};}
};
Color mix(Color a,Color b,double w){return a*(1-w)+b*w;}
struct Sheet {
    vector<Color> data;
    Sheet(const char* path){
        png_image im{}; im.version=PNG_IMAGE_VERSION;
        if(!png_image_begin_read_from_file(&im,path)||im.width!=2*S||im.height!=2*S)abort();
        im.format=PNG_FORMAT_RGBA;
        vector<unsigned char> raw(PNG_IMAGE_SIZE(im));
        if(!png_image_finish_read(&im,nullptr,raw.data(),0,nullptr))abort();
        for(size_t i=0;i<raw.size();i+=4){
            double a=raw[i+3]/255.;
            data.push_back({a*raw[i],a*raw[i+1],a*raw[i+2],a});
        }
    }
    Color sample(int pose,Point p)const{
        if(p.x<0||p.y<0||p.x>=S-1||p.y>=S-1)return {};
        int x=p.x,y=p.y,i=(pose/2*S+y)*2*S+pose%2*S+x;
        return mix(mix(data[i],data[i+1],p.x-x),mix(data[i+2*S],data[i+2*S+1],p.x-x),p.y-y);
    }
};
const Sheet openEye("poses.png"),closed("source/rest.png");
struct Head {Point neck,ear,farEar,eye;};
const Head heads[]={
    {{418,343},{416,259},{483,234},{463,287}},
    {{457,434},{488,381},{543,364},{537,424}},
    {{424,333},{416,261},{514,226},{485,280}},
    {{416,316},{394,210},{493,165},{476,200}}
};
// A chain of equal-length bones follows the rump, curves around the paws,
// then flexes in a wave. Motion starts at the tip and travels back.
struct Tail {
    vector<Point> joint;
    vector<double> radius;
    int pose;
    Tail(int p,double t):pose(p){
        bool hunt=p==1,loaf=p>=2;
        Point root=hunt?Point{103,296}:loaf?Point{99,368}:Point{74,425};
        joint.push_back(root);
        double flick=bell(t,.31,.19)+.74*bell(t,.79,.135);
        double sweep=bell(t,.39,.26)+.65*bell(t,.84,.15);
        int count=hunt?34:loaf?32:24;
        for(int i=0;i<count;i++){
            double u=double(i)/count;
            double angle=hunt?2.02-2.13*ramp(.17,.76,u):
                         loaf?1.99-1.95*ramp(.01,.52,u):1.85-1.85*ramp(.0,.55,u);
            angle+=.055*sin(2*pi*(t-u*.2))*ramp(.2,.65,u);
            angle-=(hunt?.50:.36)*ramp(.49,.79,u)*sweep;
            angle-=(hunt?1.12:1.02)*ramp(.65,.99,u)*flick;
            angle+=.13*ramp(.78,1,u)*bell(t,.56,.14);
            joint.push_back(joint.back()+Point{cos(angle),sin(angle)}*10);
            radius.push_back((hunt?32:27)-7*u);
        }
    }
    void draw(vector<Color>& frame){
        // Sweep the banded fur around the chain with a round cross section.
        // Keep the coat attached to arc length even when the tip curls up.
        vector<double> depth(S*S,1.0);
        for(int i=0;i<(int)radius.size();i++){
            Point a=joint[i],b=joint[i+1],axis=(b-a)*.1;
            double r=radius[i];
            for(int y=max(0,int(a.y-44));y<min(S,int(a.y+45));y++)
            for(int x=max(0,int(a.x-44));x<min(S,int(a.x+45));x++){
                Point dp=Point{double(x),double(y)}-a;
                double along=dp.dot(axis),across=dp.dot(axis.normal());
                double s=i*10+clamp(along,0.,10.);
                double extra=along-clamp(along,0.,10.);
                double edge=sin(3.7*x+5.4*y)*.8+sin(1.3*x-2.3*y)*.58;
                double d=sqrt(across*across+extra*extra)/(r+edge);
                int k=y*S+x;
                if(d>=depth[k])continue;
                depth[k]=d;
                double length=radius.size()*10.;
                double u=clamp((s+max(0.,extra))/length,0.,1.);
                double v=across/r;
                // Sample longitudinal fur from the loaf's original tail.
                double tx=122+u*183,ty=482+v*17+5*sin(pi*u);
                Color fur=openEye.sample(2,{tx,ty});
                double light=1.06-.24*d*d-.08*v;
                if(u>.88)light*=1-.3*ramp(.88,1,u);
                double opacity=ramp(1,.91,d)*ramp(.025,.135,u);
                if(fur.a>0) frame[k]=mix(base[k],{fur.r*light/ fur.a,fur.g*light/fur.a,fur.b*light/fur.a,1},opacity);
            }
        }
    }
    vector<Color> base;
};
void save(const vector<Color>& frame,int pose,int n){
    png_image im{}; im.version=PNG_IMAGE_VERSION; im.format=PNG_FORMAT_RGBA;
    im.width=im.height=N;
    vector<unsigned char> pix;
    auto byte=[](double x){return (unsigned char)clamp(x+.5,0.,255.);};
    for(int y=0;y<N;y++)for(int x=0;x<N;x++){
        Color c{};
        for(int j=0;j<3;j++)for(int i=0;i<3;i++){
            int a=(x*3+i)*S/(N*3),b=(y*3+j)*S/(N*3);
            c=c+frame[b*S+a];
        }
        if(c.a<.28){pix.insert(pix.end(),{0,0,0,0});continue;}
        pix.insert(pix.end(),{byte(c.r/c.a),byte(c.g/c.a),byte(c.b/c.a),byte(c.a*255/9)});
    }
    char file[80];snprintf(file,sizeof file,"frames/%d-%02d.png",pose,n);
    if(!png_image_write_to_file(&im,file,0,pix.data(),0,nullptr))abort();
}
void draw(int pose,int n,int count){
    bool hunt=pose==1,roar=pose==3,loaf=pose==2;
    double t=double(n)/count;
    double breath=.5-.5*cos(t*4*pi);
    double listen=bell(t,.32,.22)+.55*bell(t,.8,.14);
    double blink=bell(t,.565,.052)+bell(t,.91,.042);
    double twitch=bell(t,.18,.065)+.56*bell(t,.27,.046)+.75*bell(t,.715,.058);
    double call=roar?ramp(0,4,n)*ramp(count-1,count-6,n):0;
    double pitch=roar?.16*(1-call):loaf?.045*breath:-(hunt?.105:.095)*listen+.055*blink;
    const auto &h=heads[pose];
    vector<Color> frame(S*S);
    for(int y=80;y<556;y++) for(int x=0;x<S;x++){
        Point p{double(x),double(y)};
        // Shoulder rotation tapers into the neck. Feet never participate.
        double neck=ramp(hunt?345:296,hunt?458:407,x)*ramp(hunt?493:455,hunt?413:340,y);
        // The muzzle and whiskers are rigid even beyond the cheek.
        if(hunt) neck=max(neck,ramp(456,519,x));

        p=rotate(p,h.neck,-pitch*neck);
        p.y+=neck*((hunt?12:7)*listen+4*breath-5*blink);
        p.x-=neck*(hunt?2:1)*listen;
        double rib=bell(x,hunt?320:300,hunt?155:171)*ramp(hunt?424:477,hunt?315:327,y);
        p.y+=rib*breath*(loaf?9:7);
        if(hunt) p.y+=bell(x,190,134)*ramp(391,236,y)*listen*8;
        auto ear=[&](Point root,double angle){
            double weight=bell(p.x,root.x,74)*ramp(root.y+14,root.y-24,p.y);
            p=rotate(p,root,angle*weight);
        };
        ear(h.ear,.60*twitch+.12*listen);
        ear(h.farEar,-.46*bell(t,.225,.08)-.16*bell(t,.76,.08));
        Color col=closed.sample(pose,p);
        if(p.x>h.eye.x-52 && p.y>h.eye.y-42 && p.y<h.eye.y+48){
            double patch=ramp(h.eye.x-52,h.eye.x-18,p.x)*bell(p.y,h.eye.y,45);
            patch*=ramp(h.eye.x+75,h.eye.x+48,p.x);
            if(!loaf&&!roar)col=mix(col,openEye.sample(pose,p),patch*(1-blink));
        }
        if(roar){
            double jaw=ramp(433,478,p.x)*ramp(322,276,p.y)*ramp(143,185,p.y);
            col=mix(col,openEye.sample(pose,p),call*jaw);
        }
        frame[y*S+x]=col;
    }
    Tail tail(pose,roar?0:t);
    tail.base=frame;
    tail.draw(frame);
    save(frame,pose,n);
}
int main(int argc,char** argv){
    if(argc<2)return 1;
    int p=atoi(argv[1]),count=p==3?16:64;
    if(p==4){
        Sheet steps("source/steps.png");
        for(int i=0;i<4;i++){
            vector<Color> pixels(S*S);
            for(int y=0;y<S;y++)for(int x=0;x<S;x++)
                pixels[y*S+x]=steps.sample(i,{double(x),double(y)});
            save(pixels,4,i);
        }
        return 0;
    }
    if(argc>2)draw(p,atoi(argv[2]),count);
    else for(int i=0;i<count;i++)draw(p,i,count);
}
