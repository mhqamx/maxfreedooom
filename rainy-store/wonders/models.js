import * as T from 'three';
import { mountSculpture } from 'statues';
import { buildMasonry, cutStone } from 'khufu';
import { khufuGround } from 'khufu-ground';

// 米制原型经各页等比缩放为独立展件。四组网格分别对应展台和三条资料，便于点选和释放。
export function studyModel(id, mode='outside', sculpture, landscape=false) {
  const root=new T.Group(), sets=Array.from({length:4},()=>({v:[],n:[],c:[]}));
  const pi=Math.PI, tau=2*pi, {sin,cos}=Math, V=(...a)=>new T.Vector3(...a);
  let layer=0, seed=47, points=[], pose;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const ivory=0xeedcb5, chalk=0xffefd2, stone=0xc9ae82, shadow=0x96714e, brass=0xc98c44,
        dark=0x3b3933, wood=0x654533, tile=0x99523c, blue=0x275467, soil=0x99734d, gold=0xe8b451;
  const shapes=new Map();
  function shape(name,create){if(!shapes.has(name))shapes.set(name,create());return shapes.get(name)}
  const rot=new T.Quaternion(),mat=new T.Matrix4(),norm=new T.Matrix3(),p=V(),n=V(),color=new T.Color();
  function stamp(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0,q) {
    const a=sets[layer], pos=g.attributes.position, ns=g.attributes.normal;
    mat.compose(V(x,y,z),q||rot.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(w,h,d)); norm.getNormalMatrix(mat);
    color.set(c);
    for(let i=0;i<(g.index?.count||pos.count);i++){
      const j=g.index?g.index.getX(i):i;
      p.fromBufferAttribute(pos,j).applyMatrix4(mat);n.fromBufferAttribute(ns,j).applyNormalMatrix(norm);
      a.v.push(p.x,p.y,p.z);a.n.push(n.x,n.y,n.z);a.c.push(color.r,color.g,color.b);
    }
  }
  const cube=shape('box',()=>new T.BoxGeometry());
  function box(x,y,z,w,h,d,c,ry,rz,rx){
    if(id==='khufu'&&mode!=='section'&&y>.07){
      const block=shape('stone/'+[w,h,d].join('/'),()=>cutStone(w,h,d));
      stamp(block,x,y,z,1,1,1,c,ry,rz,rx);
    }else stamp(cube,x,y,z,w,h,d,c,ry,rz,rx);
  }
  function drum(sides,taper){return shape('c'+sides+'/'+taper,()=>new T.CylinderGeometry(taper,1,1,sides))}
  function cyl(x,y,z,r,h,c,top=r,sides=16,ry=0){stamp(drum(sides,top/r),x,y,z,r,h,r,c,ry)}
  function oval(x,y,z,w,h,d,c,ry=0,rz=0,rx=0,detail=0){stamp(shape('o'+detail,()=>new T.DodecahedronGeometry(1,detail)),x,y,z,w,h,d,c,ry,rz,rx)}
  function rod(a,b,r,c,r2=r,sides=8){
    const from=V(...a),to=V(...b),dir=to.clone().sub(from),mid=from.lerp(to,.5);
    stamp(drum(sides,r2/r),mid.x,mid.y,mid.z,r,dir.length(),r,c,0,0,0,rot.setFromUnitVectors(V(0,1,0),dir.normalize()));
  }
  function tri(A,B,C,c){
    const s=sets[layer]; color.set(c);
    n.crossVectors(V(...B).sub(V(...A)),V(...C).sub(V(...A))).normalize();
    for(const v of [A,B,C]){s.v.push(...v);s.c.push(color.r,color.g,color.b);s.n.push(n.x,n.y,n.z)}
  }
  function line(a,b,count,run){for(let i=0;i<count;i++)run(a+(b-a)*i/(count-1),i)}
  function frame(w,d,nx,nz,run){
    line(-w/2,w/2,nx,x=>{for(const s of [-1,1])run(x,s*d/2)});
    line(-d/2,d/2,nz,(z,i)=>{if(i&&i!==nz-1)for(const s of [-1,1])run(s*w/2,z)});
  }
  function base(w,d,c,sea=false){
    layer=0;
    box(0,-.48,0,w-.2,.2,d-.2,0x112630);box(0,-.345,0,w,.08,d,brass);
    box(0,-.19,0,w+.06,.245,d+.06,0x283b42);box(0,-.055,0,w+.1,.07,d+.1,0x9b7443);
    box(0,-.01,0,w,.075,d,c);
    // 边框和铆钉属于博物馆底座，和被复原的主体区分。
    for(const s of [-1,1]){
      box(0,.035,s*(d/2-.07),w-.12,.018,.022,gold);
      box(s*(w/2-.07),.035,0,.022,.018,d-.12,gold);
      for(const t of [-1,1])cyl(s*(w/2-.18),.04,t*(d/2-.18),.05,.02,brass);
    }
    if(id==='khufu')return; // 吉萨地表的碎石按台地标高落位。
    for(let i=0;i<(sea?165:106);i++){
      const x=(rand()-.5)*(w-.75),z=(rand()-.5)*(d-.75);
      if(sea)box(x,.037,z,.1+rand()*.46,.008,.012+rand()*.021,[0x598681,0x98b7a1,0x285563][i%3],-.09);
      else if(Math.abs(z)>d*.38||Math.abs(x)>w*.38)oval(x,.026,z,.02+rand()*.13,.012+rand()*.035,.025+rand()*.08,i%2?stone:shadow,rand()*3);
    }
  }
  function shaft(x,y,z,h,r,c=ivory,ionic=true){
    const cap=h*.075;
    cyl(x,y+cap*.28,z,r*1.54,cap*.55,stone,r*1.45);
    cyl(x,y+cap*.74,z,r*1.28,cap*.4,c);
    cyl(x,y+h*.48,z,r,h*.82,c,r*.87,16);
    cyl(x,y+h*.9,z,r*.92,h*.05,stone,r*1.3);
    box(x,y+h*.956,z,r*2.95,h*.07,r*2.65,c);
    if(ionic)for(const s of [-1,1]){
      rod([x+s*r*1.09,y+h*.94,z-r*1.22],[x+s*r*1.09,y+h*.94,z+r*1.22],r*.44,stone,r*.44,10);
      cyl(x,y+h*.084,z,r*1.17,h*.022,chalk,r*1.13,12);
    }
  }
  function cypress(x,y,z,s){
    cyl(x,y+.26*s,z,.055*s,.55*s,wood);
    oval(x,y+.84*s,z,.245*s,.82*s,.26*s,0x345c42);
    oval(x,y+1.05*s,z,.19*s,.73*s,.195*s,0x547545);
  }
  function palm(x,y,z,s){
    rod([x,y,z],[x+.12*s,y+1.33*s,z],s*.059,wood,s*.035);
    for(let k=0;k<10;k++){
      const a=k*2.4,b=[x+.12*s,y+1.33*s,z],d=(.47+rand()*.3)*s;
      const m=[b[0]+cos(a)*d*.55,b[1]+(.1+rand()*.18)*s,b[2]+sin(a)*d*.55];
      const c=[b[0]+cos(a)*d,m[1]-rand()*.35*s,b[2]+sin(a)*d], col=[0x366147,0x6e833e,0x859849][k%3];
      for(const t of [-1,1]){
        const l=[m[0]-sin(a)*t*s*.125,m[1]-.055*s,m[2]+cos(a)*t*s*.125];
        tri(b,m,l,col);tri(m,c,l,col);
      }
    }
  }
  // 金字塔共用一组米制控制值，三种视图只改变展示层和剖切方式。
  function pyramid(){
    const w=8.6,m=w/230.363,h=146.5*m,y0=.204;
    if(mode==='section'){passages(w,h,m);return}
    const rough=mode==='core';
    if(!landscape){
      base(14.42,11.72,0xb98a55);
      // 把展台向东扩出祭殿和附属金字塔的位置，几何和标注使用同一坐标系。
      for(let i=0;i<sets[0].v.length;i+=3)sets[0].v[i]+=1.01;
    }
    // 延伸的砂床单独合批，取景范围只按原有建筑和台地计算。
    if(landscape)sets.push({v:[],n:[],c:[]});
    const apron=(a,b,c,col)=>{layer=4;tri(a,b,c,col);layer=0};
    khufuGround({tri,rand,apron:landscape?apron:null});
    // 石材的偏色以相邻几块为一组。提亮崩口，贴近灰缝的下沿和墙脚逐渐压暗。
    const tint=new T.Color(),warm=new T.Color();
    function tone(c,light,sand=0){
      return tint.set(c).lerp(warm.set(0xd5b78a),sand).multiplyScalar(light).getHex();
    }
    // 直接写入原有的合批缓冲，同一块石料的面复用法线计算向量。
    const ab=V(),ac=V();
    function face(a,b,c,col,da=1,db=1,dc=1){
      const group=sets[layer];
      p.fromArray(a);
      n.crossVectors(ab.fromArray(b).sub(p),ac.fromArray(c).sub(p)).normalize();
      const {r,g,b:blue}=color.set(col);
      group.v.push(...a,...b,...c);
      group.c.push(r*da,g*da,blue*da,r*db,g*db,blue*db,r*dc,g*dc,blue*dc);
      group.n.push(n.x,n.y,n.z,n.x,n.y,n.z,n.x,n.y,n.z);
    }
    // 每块石料独立取四角断面。长边偶有偏心斫口，沿缝收进一圈，再过渡到不平的表面。
    function slab(x,z,top,w,d,h,c,angle=0,wear=1){
      const U=w/2,V=d/2,cs=cos(angle),sn=sin(angle);
      const lip=Math.min(.0054*wear,w*.082,d*.082,h*.18);
      const at=(u,v,y)=>[x+cs*u+sn*v,y,z+cs*v-sn*u];
      const lower=[],edge=[],rim=[],cap=[];
      const corner=[[-U,-V],[-U,V],[U,V],[U,-V]];
      for(let j=0;j<4;j++){
        const [a,b]=corner[j],[u,v]=corner[(j+1)%4];
        const len=Math.abs(u-a)+Math.abs(v-b),cut=lip/len;
        const chipped=rand()<.42;
        const push=(t,loss=0)=>{
          const px=a+(u-a)*t,pz=b+(v-b)*t;
          const r=lip*(.60+rand()*.79+loss);
          const inset=(q,y)=>at(px*(1-q/U),pz*(1-q/V),y);
          lower.push(inset(lip*.44,top-h));
          edge.push(inset(0,top-lip*(.92+rand()*.87+loss*.8)));
          rim.push(inset(r,top-lip*(.41*rand()+loss*.22)));
          cap.push(.86+.14*rand()-.072*loss);
        };
        push(cut*(.44+rand()*(chipped?2.8:.68)));
        if(wear>=1&&len>.108&&rand()<.52){
          const t=.25+.50*rand();
          push(t-cut*1.9);push(t,.9+rand()*1.55);push(t+cut*1.9);
        }
        push(1-cut*(.45+rand()*.98));
      }
      const center=[x,top,z],foot=[x,top-h,z];
      for(let j=0;j<rim.length;j++){
        const k=(j+1)%rim.length;
        face(lower[j],lower[k],edge[k],c,.58,.58,.94);
        face(lower[j],edge[k],edge[j],c,.58,.94,.94);
        face(edge[j],edge[k],rim[k],c,.83,.83,cap[k]);
        face(edge[j],rim[k],rim[j],c,.83,cap[k],cap[j]);
        face(rim[j],rim[k],center,c,cap[j],cap[k]);
        if(top>.27)face(lower[k],lower[j],foot,c,.61,.61,.61);
      }
    }
    // 先定整行两端再分缝，交错搭砌。角部以实长收口，避免重复铺面。
    function split(span,count,odd,run){
      let start=-span/2;
      for(let i=1;i<=count;i++){
        const end=i===count?span/2:span*((i+(odd?.32:-.12)+(rand()-.5)*.53)/count-.5);
        run((start+end)/2,end-start,i);
        start=end;
      }
    }
    function course(x,z,bottom,top,len,depth,count,rows,col,angle=0,wear=1){
      const height=(top-bottom)/rows;
      // 内衬退进石皮，缝底透出低明度的石粉层。
      stamp(cube,x,(bottom+top)/2,z,len-.014,top-bottom-.012,depth-.014,tone(col,.39),angle);
      for(let j=0;j<rows;j++){
        const y=bottom+(j+1)*height,light=.88+.12*(j+1)/rows;
        split(len,count,j%2,(u,l)=>{
          const drift=(rand()-.5)*.002;
          const quartz=tone(col,light*(.9+rand()*.14+.043*sin(9*u+j)),rand()*.08);
          slab(x+u*cos(angle)+drift*sin(angle),z-u*sin(angle)+drift*cos(angle),
            y-.0003-rand()*.0011,l-.0014,depth,height-.0017,quartz,angle,wear);
        });
      }
    }
    // 缝边小簇沉积。碎片底面略沉入承托面，风蚀面沿局部方向倾斜。
    function grit(x,y,z,size,count){
      for(let j=0;j<count;j++){
        const a=rand()*tau,dx=x+(rand()-.5)*size*6,dz=z+(rand()-.5)*size*4;
        const rad=size*(.21+.72*rand()**2),col=tone(0xd1b68b,.68+.38*rand());
        const cap=[dx,y+rad*(.26+.37*rand()),dz],base=[];
        for(let k=0;k<5;k++){
          const u=a+tau*(k+.28*rand())/5;
          base.push([dx+rad*cos(u),y-.0035,dz+rad*.66*sin(u)]);
        }
        for(let k=0;k<5;k++)face(base[k],cap,base[(k+1)%5],col,.75,1,.75);
      }
    }
    // 附塔坐标与高度沿用原型。东侧小室嵌接基台，基台边线以下只砌外露部分。
    function littlePyramid(x,z,b) {
      const dy=b*.625;
      box(x,.144,z,b+.155,.232,b+.155,stone);
      buildMasonry(root,{width:b,height:dy,base:.26,x,z,small:true});
      const center=x+b/2+.12;
      course(center+.039,z,.127,.26,.55,.153,4,2,0xb9a078,pi/2);
      course(center,z,.26,.325,.55,.232,4,1,0xc8ae86,pi/2);
      course(center+.01,z,.325,.364,.589,.257,4,1,0xe1cdad,pi/2);
    }
    for(let i=0;i<3;i++)littlePyramid(6.94,1.03+i*1.73,1.54-i*.069);
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=6.53+j*.69,z=-4.78+i*1.03;
      course(x,z,.084,.341,.781,.557,4,3,0xb2926b,pi/2,.89);
      // 旧版的中央色块改成比周边盖石略高的单块嵌石，四周压顶错缝。
      for(const s of [-1,1]){
        course(x+s*.175,z,.341,.386,.73,.134,4,1,0xd2b791,pi/2,.92);
        slab(x,z+s*.265,.386,.214,.198,.045,0xd1b58c);
      }
      slab(x,z,.39,.212,.328,.049,0xa28869);
    }
    function wall(x,z,len,angle){
      course(x,z,.0715,.334,len,.097,Math.ceil(len/.229),3,0xc4a881,angle,.74);
      course(x,z,.334,.377,len,.13,Math.ceil(len/.307),1,0xdfc9a3,angle,.86);
    }
    for(const s of [-1,1]){
      wall(0,s*4.83,9.77,0);wall(4.83,s*2.969,3.59,pi*.5);
      wall(6.94,s*5.37,2.12,0);
    }
    wall(-4.83,0,9.525,pi/2);
    layer=1;
    box(0,.105,0,9.52,.14,9.52,shadow);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      for(let r=0;r<3;r++){
        const d=4.386+r*.142;
        split(2*d,34+2*r,r%2,(u,l)=>{
          const x=u+.071,px=x*cos(a)+sin(a)*d,pz=d*cos(a)-sin(a)*x;
          const c=tone(0xd9c29f,.89+.13*rand()+.048*cos(x*4+r*.9),rand()*.12);
          slab(px,pz,.202+rand()*.006,l-.002,.14,.033,c,a);
          if(rand()<.18)grit(px,.201,pz,.013,6);
        });
      }
    }
    // 南侧封盖船坑沿用原有盖板数量，东侧坑底沿船形收窄，连续坑壁覆盖分段交界。
    for(const s of [-1,1]){
      const x=s*1.893;
      box(x,.157,5.178,1.739,.092,.331,wood);
      split(1.68,21,false,(u,l)=>slab(x+u,5.178,.249+.004*rand(),l-.002,.33,.048,
        tone(0xdbc4a1,.87+rand()*.18)));
      for(let i=-14;i<=14;i++){
        const z=s*2.261+i*.063,span=.235*(1-(i/15)**2);
        slab(5.17,z,.101,span,.062,.052,0x573b28,0,.57);
        for(const t of [-1,1])slab(5.17+t*(span/2+.032),z,.174+rand()*.006,.064,.062,.118,
          tone(0xbca17a,.87+.16*rand()),0,.89);
      }
    }
    layer=2;
    buildMasonry(root,{width:w,height:h,base:y0,core:rough});
    layer=3;
    // 东侧祭殿仍用原来的院落、柱廊与祭室轮廓。基台和黑色庭院石板分层，独立分块。
    course(5.26,0,.0595,.2165,1.926,2.214,9,2,0xb99d78);
    stamp(cube,5.431,.221,0,1.17,.01,1.67,0x393634);
    split(1.666,13,false,(z,d,j)=>{
      split(1.17,5+j%2,j%2,(u,w)=>{
        const edge=Math.max(Math.abs(z)/.823,Math.abs(u)/.579);
        const dust=.021+.145*edge**3+.036*rand();
        slab(5.431+u,z,.2305+rand()*.0017,w-.0014,d-.0014,.014,
          tone(0x696862,.88+.26*rand()+.09*cos(11*u+5*z),dust),0,.77);
      });
    });
    // 柱脚、独石柱和柱头从铺地上沿接至檐下。内缘横梁托住顶板，转角不重叠。
    function pier(x,z,top){
      const granite=tone(0xbf7959,.84+rand()*.22,.057*rand());
      slab(x,z,.249,.097,.097,.019,0x784f3e);
      slab(x,z,.258,.082,.082,.009,granite);
      slab(x,z,top-.032,.066,.066,top-.29,granite,0,.68);
      slab(x,z,top-.022,.078,.078,.01,0x80503f);
      slab(x,z,top,.095,.095,.022,0xb49572);
      if(rand()<.52)grit(x+.055,.231,z,.007,6);
    }
    for(const s of [-1,1]){
      course(5.299,s*1.051,.2165,.501,1.812,.11,11,5,0xc8b18f);
      for(let j=0;j<8;j++)pier(4.97+j*.141,s*.757,.458);
      for(let j=-3;j<=3;j++)pier(5.431+s*.522,j*.182,.458);
      course(5.451,s*.757,.458,.501,1.123,.102,4,1,0x995c43);
      course(5.431+s*.522,0,.458,.501,1.408,.096,5,1,0x995c43,pi/2);
      // 四段屋盖分别在柱列和横墙上落座，门楣、两侧顶板及西侧祭室顶板分缝交接。
      course(5.435,s*.919,.501,.5995,1.12,.419,8,1,0xe2d1b4);
      slab(6.099,s*1.071,.599,.2,.111,.098,0xddc5a5);
      course(4.632,s*.971,.501,.5995,.48,.314,3,1,0xd7c3a1);
      course(4.617,s*.401,.2165,.578,.771,.436,5,5,0xbca27d,pi/2);
      course(4.621,s*.41,.578,.6965,.803,.504,5,1,0xdfcaa7,pi/2);
      course(6.097,s*.587,.2165,.516,.813,.162,5,5,0xc9b08e,pi/2);
      course(6.097,s*.143,.2165,.553,.163,.071,1,4,0xb19773);
      course(6.091,s*.611,.516,.609,.806,.188,5,1,0xe7d3ae,pi/2);
      course(5.914,s*.355,.501,.609,.706,.159,4,1,0xddc8a4,pi/2);
      // 风积砂靠墙根聚拢，底缘下沉到东侧台地中。高度在 x=5.48 到 6.07 随地形渐升。
      const sandHeight=x=>{
        const t=Math.max(0,Math.min(1,(x-5.48)/.59));
        const z=s*1.141;
        return .08+.036*t*t*(3-2*t)+.006*sin(2*(x+.34*z))*cos(2*(z-.34*x));
      };
      let bank;
      for(let j=0;j<=78;j++){
        const x=4.89+1.33*j/78,base=sandHeight(x);
        const amount=Math.min(1,j/8,(78-j)/6)*(.66+.22*cos(x*17)+.25*rand());
        const drift=[[x,base+.081*amount,s*1.101],[x,base+.022*amount,s*(1.115+.049*amount)],
          [x,base-.008,s*(1.128+.15*amount)]];
        if(bank){
          for(let k=0;k<2;k++){
            const a=bank[k],b=bank[k+1],c=drift[k+1],d=drift[k];
            const shade=k?.82:.56;
            face(a,s>0?b:d,c,0xd4b585,shade,s>0?.87:shade,.91);
            face(a,c,s>0?d:b,0xd4b585,shade,.91,s>0?shade:.87);
          }
        }
        if(rand()<.27)grit(x,base+.002,s*(1.165+.082*rand()),.018,8);
        bank=drift;
      }
      for(let j=0;j<11;j++)grit(5.02+rand()*.82,.231,s*(.672+.04*rand()),.012,7);
      for(let j=0;j<5;j++)grit(4.936+rand()*.93,.597,s*(.875+.14*rand()),.012,4);
    }
    slab(6.147,0,.6315,.252,.412,.079,0xe1cead);
    // 堤道每个截面沿同一方向推进，随坡降改变高度，路面压住较窄的基座。
    const angle=Math.atan2(.018,.082),run=Math.hypot(.018,.082);
    for(let i=0;i<23;i++){
      const x=6.259+i*.082,z=-i*.018;
      slab(x,z,.303-i*.003,run-.001,.329,.152,0xb99a72,angle,.89);
      slab(x,z,.361-i*.003,run-.001,.37,.058,tone(0xe0caab,.91+rand()*.11),angle);
    }
    points=[[-1.88,.24,4.53],[1.56,h*.47+y0,w*.265],[5.3,.53,-.13]];
    pose=[.54,.455];
  }
  function passages(w,h,m){
    // 南北纵剖面统一投影到一张剖切面，通道宽度和室内净空放大展示。
    const r=w/2;
    layer=0;
    for(let i=0;i<15;i++){
      const n=11+i%4;
      for(let j=0;j<n;j++)box(-2.38,-1.456+i*.094,10.31*((j+.5)/n-.5),4.756,.0938,10.31/n-.003,[0x99724b,0x92704a,0x806043,0x72543a][(i+Math.floor(rand()*2))%4]);
    }
    for(const [y,dy,c] of [[-1.55,.079,brass],[-1.637,.124,0x273642],[-1.744,.082,0x9f753a]])box(-2.383,y,0,4.81,dy,10.52,c);
    box(-2.38,-.037,0,4.91,.068,10.44,stone);
    // 构造半座方锥与切开的基岩。外侧浅色包面石保持与主视图相同坡度。
    const S=[0,0,r],N=[0,0,-r],NW=[-r,0,-r],SW=[-r,0,r],A=[0,h,0];
    tri(S,A,SW,ivory);tri(SW,A,NW,chalk);tri(NW,A,N,ivory);tri(N,A,S,0x543824);
    const q=(z,y,x=.002)=>[x,y,z];
    for(let i=0;i<68;i++){
      const a=i/68,b=(i+1)/68, y=a*h+.003,t=b*h-.003;
      const count=Math.max(1,Math.ceil(w*(1-a)/.334));
      for(let j=0;j<count;j++){
        const l=(j+.012)/count-.5,u=(j+.988)/count-.5;
        const c=[0xbe9865,0xb7905d,0xc39b67,0xcdac7b,0xc49e6a][Math.floor(rand()*5)];
        const p0=q(l*w*(1-a),y),p1=q(l*w*(1-b),t),p2=q(u*w*(1-b),t),p3=q(u*w*(1-a),y);
        // 塔尖处上边收为一点，保留一片完整三角面。
        if(b<1)tri(p0,p1,p2,c);
        tri(p0,p2,p3,c);
      }
    }
    for(const s of [-1,1])rod([.009,0,s*r],[.009,h,0],.048,ivory,.032,6);
    const run=(z1,y1,z2,y2,r=.036)=>{
      const a=q(z1*m,y1*m,.038),b=q(z2*m,y2*m,.038);
      rod(a,b,r+.039,0x50321e,r+.039,8);a[0]=b[0]=.093;rod(a,b,r,0xffca67,r,8);
    };
    function chamber(z,y,b,height,roof){
      box(.042,(y+height*.5)*m,z*m,.093,height*m+.073,b*m+.068,0x4b2e24);
      box(.098,(y+height*.5)*m,z*m,.043,height*m,b*m,0x1c2931);
      box(.128,y*m,z*m,.054,.038,b*m,0xf8bb58);
      if(roof){
        for(const s of [-1,1])rod(q(z*m,(y+height+2.9)*m,.072),q((z+s*(b*.5+1))*m,(y+height)*m,.072),.036,ivory);
      }
    }
    layer=1;
    run(-101.8,17,-8.6,-29.3);run(-8.6,-29.3,1.36,-29.3);
    chamber(7,-31.5,12.8,6,false);
    layer=2;
    run(-74.5,3.44,-39.1,21.13);run(-39.1,21.13,-1,21.13);
    chamber(1,20.84,8.2,6.1,true);
    layer=3;
    run(-39.1,21.13,2.6,42.9,.076);run(2.6,42.9,9.6,42.9);
    for(let i=0;i<4;i++)box(.048,(45+i*.27)*m,(3.49+i*1.13)*m,.095,.111,.017,brass);
    chamber(13.9,42.9,10.6,6.15,false);
    for(let i=0;i<5;i++){
      box(.055,1.912+.09*i,13.9*m,.09,.083,.518,0x553625);
      box(.115,1.94+.09*i,13.9*m,.062,.038,.553,0xcb8c65);
    }
    for(const s of [-1,1])rod([.09,2.305,13.9*m+s*.33],[.09,2.479,13.9*m],.052,ivory);
    points=[[.17,-1.034,.236],[.16,.905,.02],[.158,1.747,.507]];pose=[1.286,.145];
  }
  function gardens(){
    base(11.2,9.4,0xac7a54);
    const leaves=[0x214d3a,0x37734e,0x688b46,0xafb954,0x768e31,0x477d49];
    // 叶片有折脊，错开伸出方向和长度，避免把各级树冠连成平面。
    function leaf(x,y,z,a,len,dy,w,c){
      const dx=cos(a),dz=sin(a),b=[x,y,z],tip=[x+dx*len,y+dy,z+dz*len];
      const m=[x+dx*len*.5,y+dy*.5+w*.63,z+dz*len*.5];
      for(const s of [-1,1]){
        const l=[m[0]+s*w*dz,m[1]-w*.62,m[2]-s*w*dx];
        tri(b,m,l,c);tri(m,tip,l,c);
      }
    }
    function foliage(x,y,z,size){
      oval(x,y,z,size,size*.76,size,leaves[Math.floor(rand()*3)]);
      for(let i=0;i<14;i++)leaf(x,y+size*.29,z,i*2.4,size*(.74+.83*rand()),size*(rand()-.25),.33*size,leaves[i%6]);
    }
    for(let j=0;j<4;j++){
      layer=1;
      const w=9.65-j*1.87,d=7.32-j*1.48,y=j*1.32+.04,z=j*-.23;
      box(0,y+.6,z,w,1.2,d,0xae6740);
      for(const side of [-1,1])for(let f=0;f<2;f++){
        const length=f?d:w,count=Math.round(length/1.08),span=length/count;
        for(let k=0;k<count;k++){
          const xx=span*(k+.5-count*.5);
          const at=(u,v,t)=>f?[side*(w/2+t),y+v,xx+u+z]:[xx+u,y+v,z+side*(d/2+t)];
          function wall(u,v,ww,hh,depth,c,t=.039){
            box(...at(u,v,t),f?depth:ww,hh,f?ww:depth,c);
          }
          // 墙内阴影与放射砌块分层，拱脚连接上下台地。
          const r=span*.29;
          wall(0,.345,r*2,.53,.024,0x402d27);
          const arc=(a,R,t)=>at(cos(a)*R,.61+sin(a)*R,t);
          for(let b=0;b<9;b++){
            const a=b*pi/9,d=(b+1)*pi/9,c=[0xd9a364,0xe4b777,0xc68850][b%3];
            tri(at(0,.61,.05),arc(a,r,.05),arc(d,r,.05),0x402d27);
            const A=arc(a,r,.144),B=arc(d,r,.144),C=arc(d,r+.105,.144),D=arc(a,r+.105,.144);
            tri(A,B,C,c);tri(C,D,A,c);
            tri(A,B,arc(d,r,.048),0x865331);tri(A,arc(d,r,.048),arc(a,r,.048),0x865331);
          }
          for(const s of [-1,1]){
            wall(s*(r+.068),.346,.14,.512,.182,0xcd894e);
            wall(s*(r+.068),.585,.206,.075,.232,0xf0c78c);
            wall(s*(r+.068),.18,.18,.085,.22,0xd7a873);
          }
          wall(0,.082,span-.014,.13,.238,0xd59553);
          wall(0,1.061,span-.018,.068,.215,0xc68e62);
          wall(0,1.152,.062,.064,.037,gold,.186);
          layer=2;
          // 悬垂枝叶避开中央水路，花色只用作展示。
          if(f||side<0||Math.abs(xx)>.67){
            const p=at(0,1.378,-.08);
            foliage(...p,.225+rand()*.12);
            for(let l=0;l<3;l++){
              const u=(l-1)*.159+(rand()-.5)*.15,h=.22+rand()*.74;
              const start=at(u,1.42,.16),mid=at(u+.035,1.27,.249),end=at(u,1.33-h,.261);
              rod(start,mid,.024,leaves[1],.018,4);rod(mid,end,.018,leaves[2],.008,4);
              for(let i=0;i<7;i++){
                const a=(f?side<0?pi:0:side*pi/2)+(i%2?1:-1)*(.6+rand()*.56);
                leaf(...at(u+.025,1.34-h*i/7,.251),a,.07+rand()*.13,-.122,.063,leaves[(l+i)%6]);
              }
              if(rand()>.63)oval(...at(u,1.35-h,.317),.05,.044,.045,l?0xe58647:0xedbe74);
            }
          }
          layer=1;
        }
      }
      box(0,y+1.15,z,w+.36,.095,d+.36,0x19636b);
      box(0,y+1.24,z,w+.46,.12,d+.46,0xebbd7d);
      box(0,y+1.31,z,w+.28,.05,d+.28,0x617139);
      layer=2;
      for(const s of [-1,1]){
        const px=s*(w/2-.51),pz=z+s*(d/2-.46),t=1+rand()*.28;
        palm(px,y+1.31,pz,t);
        for(let i=0;i<16;i++)leaf(px+.12*t,y+1.33*t+1.31,pz,2.4*i,(.62+.31*rand())*t,-.35+rand()*.69,.084,leaves[i%6]);
        cypress(s*(w/2-.43),y+1.31,z-s*(d/2-.48),.79+rand()*.28);
        const x=s*(w*.31),zz=z-s*(d*.5-.41);
        rod([x,y+1.33,zz],[x+.04,y+2.25,zz],.064,wood,.039);
        for(let k=0;k<6;k++)foliage(x+.24*sin(k*2.4),y+2.07+k*.055,zz+.22*cos(k*2.4),.217+.163*rand());
        if(j<3)cypress(s*(w/2-.32),y+1.32,z-.87*s,.75);
      }
      for(let k=0;k<23;k++){
        const s=k%2?1:-1,x=(rand()-.5)*(w-.53);
        if(Math.abs(x)<.62)continue;
        const p=z+s*(d/2-.1-rand()*.29);
        foliage(x,y+1.37,p,.093+rand()*.198);
      }
      if(j===3){
        palm(-.59,y+1.27,z,1.5);cypress(.52,y+1.31,z+.49,1.02);
        for(let k=0;k<10;k++)foliage(.53+rand()*.52,y+1.44,z-.63+rand()*.98,.22);
      }
    }
    layer=3;
    for(let j=0;j<4;j++){
      const h=1.32*(j+1)+.08, z=3.66-j*.97;
      box(.05,h,z-.32,.67,.065,1.14,0x379c9d);
      for(const s of [-1,1])box(.05+s*.405,h,z-.34,.095,.16,1.3,ivory);
      // 落水向前形成弧面，条带色差和落点泡沫交代层间高差。
      for(let k=0;k<15;k++){
        const x=.05-.33+k*.044,c=[0x66bcb6,0x54afb4,0x83d2c2,0x65bab9][k%4];
        const point=(t,u)=>[u,h+.033-1.356*t*t,z+.225+t*(.172+.006*sin(25*u))];
        for(let m=0;m<9;m++){
          const a=point(m/9,x),b=point(m/9,x+.044),d=point((m+1)/9,x),e=point((m+1)/9,x+.044);
          tri(a,d,b,c);tri(b,d,e,c);
        }
        oval(x,h-1.272,z+.399+.048*rand(),.07,.035+.065*rand(),.104,k%3?0xb5e4d4:chalk);
        if(k%2)box(x,h+.036,z-.012-.35*rand(),.013,.006,.29,0x69c6be,-.054);
        if(k%3===0)oval(x,h-1.163+rand()*.083,z+.459+.042*rand(),.019,.026,.02,0xc1e0cd);
      }
    }
    box(.05,.066,4.24,4,.055,.6,0x3c9194);
    for(const s of [-1,1]){
      box(.05,.107,4.24+s*.325,4.19,.145,.08,stone);
      box(.05+s*2.036,.107,4.24,.092,.145,.68,stone);
      for(let i=0;i<16;i++)box(.05+s*(.27+rand()*1.55),.103,4.02+rand()*.45,.12+rand()*.21,.01,.021,0x8ad1bd,.14);
    }
    points=[[-2.8,.86,3.8],[-1,6.45,-.7],[.09,2.36,3.01]];
    pose=[.57,.41];
  }
  // 两座建筑共用带凹槽的爱奥尼柱。外排保留卷涡、凹槽和柱础，内排简化以控制面数。
  function ionicColumn(x,y,z,h,r){
    const at=(i,t)=>{
      const a=i*tau/60,R=r*(1-t*.119)*(i%3===1?.926:1);
      return [x+sin(a)*R,y+h*t,z+cos(a)*R];
    };
    for(let k=0;k<60;k++){
      const a=at(k,.092),b=at(k+1,.092),c=at(k,.878),d=at(k+1,.878);
      const shade=k%3===2?chalk:ivory;
      tri(a,b,c,shade);tri(b,d,c,shade);
    }
    box(x,y+h*.017,z,r*3.02,h*.034,r*3.02,stone);
    for(const [a,b,r1,r2,c] of [[.034,.06,1.5,1.37,chalk],[.06,.084,1.24,1.13,stone],[.084,.101,1.21,1.11,chalk],[.869,.893,.91,1,stone],[.893,.92,1,1.234,chalk]]){
      cyl(x,y+h*(a+b)/2,z,r*r1,h*(b-a),c,r*r2,12);
    }
    box(x,y+h*.936,z,2.47*r,h*.046,2.06*r,stone);
    box(x,y+h*.975,z,3.02*r,h*.05,2.65*r,ivory);
    for(const s of [-1,1]){
      const u=x+s*r*1.11,v=y+h*.934;
      rod([u,v,z-r*1.228],[u,v,z+r*1.228],r*.47,ivory,r*.47,10);
      for(const t of [-1,1]){
        const spiral=(a,b)=>{
          const R=r*(.41-.028*a+b);
          return [u+s*R*sin(a),v+R*cos(a),z+t*r*1.239];
        };
        for(let k=0;k<17;k++){
          const a=k*.57,b=a+.57;
          tri(spiral(a,0),spiral(b,0),spiral(a,-.084),shadow);
          tri(spiral(a,-.084),spiral(b,-.084),spiral(b,0),shadow);
        }
      }
    }
  }
  // 以对称叶片作装饰示意，不为残缺浮雕补造人物形象。
  function palmette(x,y,z,size,angle,c){
    const pt=(u,v,w)=>[x+size*(u*cos(angle)+w*sin(angle)),y+size*v,z+size*(w*cos(angle)-u*sin(angle))];
    for(let i=-3;i<=3;i++){
      const a=i*.35,tip=pt(sin(a),cos(a),.026),ridge=pt(.53*sin(a),.53*cos(a),.16);
      for(const t of [-1,1]){
        const b=pt(.55*sin(a+.154*t),.55*cos(a+.154*t),0);
        tri(pt(0,0,0),ridge,b,c);tri(tip,ridge,b,c);
      }
    }
  }
  function temple(){
    base(7.9,13.42,0x998057);
    layer=1;
    for(let j=0;j<10;j++){
      const w=7.37-j*.101,d=12.94-j*.109,y=.05+j*.053;
      box(0,y,0,w,.055,d,j%2?ivory:0xd9c39e);
      for(const s of [-1,1])for(let i=-8;i<=8;i++){
        const p=(i+(j%2)*.5)*.68;
        if(Math.abs(p)<w/2-.08)box(p,y,s*d/2,.009,.057,.024,stone);
        if(Math.abs(p)<d/2-.08)box(s*w/2,y,p,.024,.057,.009,stone);
      }
    }
    box(0,1.68,-.3,3.11,2.28,7.42,0xa98460);
    box(0,1.497,3.424,1.44,1.89,.097,wood);
    box(0,2.489,3.51,1.77,.16,.2,brass);
    for(const s of [-1,1]){
      box(s*1.16,1.685,3.46,.84,2.27,.22,ivory);
      box(s*.71,1.49,3.54,.095,1.85,.16,brass);
      box(s*1.55,1.68,-.2,.12,2.28,7.74,ivory);
      box(s*.324,1.492,3.483,.61,1.817,.032,tile);
      for(const j of [0,1,2])box(s*.324,.824+.68*j,3.51,.614,.043,.037,brass);
      for(let j=0;j<9;j++)box(s*1.612,.745+.244*j,-.2,.014,.011,7.74,stone);
    }
    layer=2;
    // Denker 团队的外柱列假说，正面八柱、背面九柱。内圈只作空间示意。
    for(const s of [-1,1]){
      line(-2.82,2.82,s===1?8:9,x=>ionicColumn(x,.565,s*5.61,2.29,.123));
      line(-5.61,5.61,21,(z,i)=>{if(i>0&&i<20)ionicColumn(s*2.82,.565,z,2.29,.119)});
      line(-5.05,5.05,19,z=>shaft(s*2.23,.565,z,2.29,.108));
      line(-1.58,1.58,6,x=>shaft(x,.565,s*5.05,2.29,.108));
    }
    line(-2.82,2.82,8,x=>{
      cyl(x,1.01,5.61,.145,.5,stone);
      for(const y of [.789,1.238])cyl(x,y,5.61,.161,.035,chalk);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        palmette(x+.146*sin(a),.837,5.61+.146*cos(a),.134,a,chalk);
        palmette(x+.146*sin(a),1.038,5.61+.146*cos(a),.134,a,chalk);
      }
    });
    layer=3;
    for(const [y,w,h,d,c] of [[2.91,6.14,.17,11.8,ivory],[3.03,6.27,.1,11.93,stone],[3.135,6.16,.14,11.86,blue],[3.25,6.48,.12,12.13,chalk]]){
      box(0,y,0,w,h,d,c);
    }
    for(const s of [-1,1]){
      for(let j=0;j<43;j++){
        box(s*3.12,3.145,j*.278-5.84,.12,.107,.065,brass);
        if(j<42)palmette(s*3.09,3.084,j*.278-5.701,.097,s*pi/2,ivory);
      }
      const z=5.99*s;
      tri([-3.21,3.31,z],[3.21,3.31,z],[0,4.22,z],0xb4825b);
      for(const x of [-.94,0,.94]){
        box(x,3.48,z+s*.02,.27,.34,.04,dark);
        box(x,3.682,z+s*.05,.43,.066,.081,chalk);
        for(const t of [-1,1])box(x+t*.163,3.481,z+s*.05,.052,.34,.067,ivory);
      }
      for(const t of [-1,1]){
        palmette(t*.47,3.347,z+s*.013,.258,s>0?0:pi,gold);
        for(let j=0;j<4;j++)palmette(t*(1.375+j*.311),3.349,z+s*.015,.227-j*.042,s>0?0:pi,ivory);
        box(t*1.55,3.691,z+s*.034,3.227,.036,.069,blue,0,-t*.277);
      }
      palmette(0,3.759,z+s*.011,.259,s>0?0:pi,gold);
      for(let j=0;j<25;j++)box(j*.25-3,3.13,z,.062,.115,.12,brass);
      box(s*1.61,3.778,0,3.42,.099,12.2,tile,0,-s*.277);
      for(let i=0;i<78;i++){
        const p=i*.156-6.006;
        box(s*1.61,3.836,p,3.39,.027,.026,i%4?0xc07850:0xcb835b,0,-s*.277);
        if(i%2===1)palmette(s*3.267,3.327,p,.126,s*pi/2,ivory);
      }
      for(let i=1;i<=11;i++){
        const x=i*.277;
        box(s*x,4.305-x*.284,0,.027,.013,12.114,0xa65b41,0,-s*.277);
      }
      for(const t of [-1,1]){
        box(s*1.61,3.815,t*6.09,3.52,.13,.145,chalk,0,-s*.277);
        box(s*3.2,3.373,t*6.09,.249,.106,.179,stone);
        palmette(s*3.2,3.416,t*6.106,.225,t>0?0:pi,gold);
      }
      box(0,4.345,s*6.09,.326,.095,.194,ivory);
      palmette(0,4.377,s*6.09,.314,s>0?0:pi,gold);
    }
    for(let i=0;i<53;i++)box(0,4.294,(i-26)*.231,.147,.118,.225,i%3?0xdb945e:0xc67e54);
    points=[[-1.74,.45,6.03],[2.84,1.78,1.62],[0,3.94,6.14]];pose=[.72,.32];
  }
  function horses(){
    // 四匹马采用连续截面过渡到肩颈，错开前足与马首，保留驷马车剪影。
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.359,dz=.062*sin(i*2.2),lift=.046*cos(i*3);
      const rings=[[-.303,7.862,.052,.119],[-.217,7.869,.144,.186],[-.062,7.894,.148,.174],
        [.13,7.872,.151,.182],[.248,7.902,.154,.211],[.295,7.994,.123,.17],[.345,8.126+lift,.095,.153],[.417,8.233+lift,.069,.097]];
      function pt(j,k){
        const [z,y,w,h]=rings[j],a=k*tau/10,b=j<4?0:Math.min(1.26,(j-3)*.346);
        return [x+w*sin(a),y+h*cos(a)*cos(b),z+dz-h*cos(a)*sin(b)];
      }
      for(let j=0;j<rings.length-1;j++)for(let k=0;k<10;k++){
        tri(pt(j,k),pt(j,k+1),pt(j+1,k),ivory);
        tri(pt(j+1,k),pt(j,k+1),pt(j+1,k+1),ivory);
      }
      oval(x,8.2+lift,.5+dz,.085,.104,.183,chalk,0,0,.518);
      oval(x,8.107+lift,.626+dz,.066,.068,.08,ivory);
      oval(x,8.162+lift,.25+dz,.033,.196,.069,stone,0,0,.48);
      for(const s of [-1,1]){
        oval(x+s*.045,8.312+lift,.412+dz,.024,.073,.029,ivory,0,-s*.19,.13);
        oval(x+s*.075,8.229+lift,.509+dz,.011,.013,.019,shadow);
        for(const t of [-1,1]){
          const z=.055+t*.192+dz,q=s*cos(i*2.6);
          const knee=[x+s*.093,7.668,z+t*.05+q*.054],hoof=[x+s*.106,7.543,z+q*.112];
          rod([x+s*.073,7.852,z],knee,.069,ivory,.034);
          rod(knee,hoof,.034,ivory,.026);
          oval(...hoof,.043,.044,.057,stone);
        }
      }
      rod([x,7.943,dz-.232],[x,7.863,dz-.383],.034,stone,.06);
      rod([x,7.863,dz-.383],[x,7.606,dz-.477],.06,stone,.028);
      rod([x,7.702,dz+.221],[x*.48,7.721,-.586],.012,brass,.015,6);
    }
    box(0,7.799,-.601,.647,.107,.49,ivory);
    box(0,7.976,-.405,.64,.321,.088,ivory);
    for(const s of [-1,1]){
      box(s*.294,7.947,-.602,.067,.286,.448,ivory);
      const spoke=(k,r,u)=>[s*u,7.72+r*cos(k*pi/12),-.637+r*sin(k*pi/12)];
      for(let k=0;k<24;k++){
        const a=spoke(k,.223,.416),b=spoke(k+1,.223,.416);
        tri(a,b,spoke(k,.183,.416),ivory);
        tri(b,spoke(k,.183,.416),spoke(k+1,.183,.416),ivory);
        tri(a,b,spoke(k,.223,.354),stone);
        tri(spoke(k,.223,.354),spoke(k+1,.223,.354),b,stone);
        if(k%3===0)rod(spoke(k,0,.391),spoke(k,.201,.391),.016,ivory,.013,5);
      }
      rod([s*.308,7.72,-.637],[s*.439,7.72,-.637],.049,stone);
    }
  }
  function mausoleum(){
    base(8.8,9.6,0x8a8262);
    layer=1;
    for(let i=0;i<6;i++)box(0,.11+i*.13,0,7.46-i*.237,.132,8.25-i*.237,i%2?ivory:stone);
    // 按皮数错缝，收进的灰缝只在块石之间露出。
    box(0,1.92,0,5.955,2.31,6.752,0xbfa583);
    for(let i=0;i<12;i++){
      const y=.858+i*.191;
      for(const s of [-1,1])for(const side of [0,1]){
        const w=side?6.725:6,n=side?10:9,step=w/n;
        for(let k=0;k<n+i%2;k++){
          const u=(k-(i%2)*.5)*step,a=Math.max(0,u),b=Math.min(w,u+step),p=(a+b-w)/2;
          const depth=.068+.009*rand(),c=[ivory,0xe9d8b4,0xe4cda5,0xf1dfbd][Math.floor(rand()*4)];
          if(side)box(s*2.968,y,p,depth,.184,b-a-.011,c);
          else box(p,y,s*3.363,b-a-.011,.184,depth,c);
        }
      }
    }
    for(const [y,w,h,c] of [[.817,6.12,.104,stone],[.918,6.058,.102,chalk],[2.993,6.068,.07,stone],[3.11,6.18,.19,stone],[3.28,6.42,.21,ivory],[3.54,6.33,.35,shadow],[3.78,6.56,.175,chalk],[3.93,6.79,.13,stone]]){
      box(0,y,0,w,h,w+.78,c);
    }
    // 以几何纹和石雕分块提示饰带位置，人物题材留给考古残件比对。
    for(const s of [-1,1]){
      line(-3.011,3.011,23,(x,i)=>{
        box(x,3.538,s*3.559,.254,.292,.051,i%2?0xbc9268:0xd0ac78);
        palmette(x,3.407,s*3.592,.178,s>0?0:pi,chalk);
        box(x,3.272,s*3.611,.142,.098,.048,stone);
      });
      line(-3.366,3.366,26,(z,i)=>{
        box(s*3.171,3.538,z,.051,.292,.252,i%2?0xbc9268:0xd0ac78);
        palmette(s*3.203,3.407,z,.178,s*pi/2,chalk);
        box(s*3.211,3.272,z,.048,.098,.142,stone);
      });
    }
    layer=2;
    box(0,4.92,0,4.27,1.97,4.93,0xa68563);
    for(let i=0;i<10;i++)box(0,4.094+i*.184,0,4.301,.173,4.962,i%2?0xc09e75:0xc9a479);
    for(const s of [-1,1]){
      box(0,4.852,s*2.507,1.135,1.68,.07,wood);
      for(const t of [-1,1]){
        box(t*.601,4.852,s*2.519,.127,1.708,.122,ivory);
        box(t*.258,4.852,s*2.55,.477,1.619,.038,tile);
      }
      box(0,5.692,s*2.536,1.563,.157,.137,chalk);
    }
    frame(5.95,6.74,9,11,(x,z)=>ionicColumn(x,4,z,1.92,.134));
    box(0,5.97,0,6.53,.2,7.29,ivory);box(0,6.12,0,6.78,.12,7.54,stone);
    box(0,6.033,0,6.557,.058,7.344,blue);
    frame(6.599,7.38,33,37,(x,z)=>box(x,5.951,z,.093,.088,.093,stone));
    layer=3;
    for(let i=0;i<24;i++){
      const w=6.62-i*.213,d=7.34-i*.25,y=6.21+i*.05;
      box(0,y,0,w,.052,d,i%3?ivory:0xdecaab);
      for(const s of [-1,1])for(let k=-5;k<=5;k++){
        const p=k*.612+(i%2)*.306;
        if(Math.abs(p)<w*.5-.1)box(p,y+.026,s*(d*.5-.063),.008,.007,.117,stone);
        if(Math.abs(p)<d*.5-.1)box(s*(w*.5-.052),y+.026,p,.099,.007,.008,stone);
      }
    }
    box(0,7.431,0,1.94,.144,1.69,chalk);horses();
    points=[[-1.07,3.55,3.61],[2.99,4.88,1.4],[0,7.87,.47]];pose=[.57,.31];
  }
  function pharos(){
    base(8.3,8.3,0x22586a,true);
    // 小帆船、浅滩和浪线提供环境尺度，不参与古塔高度推算。
    for(const side of [-1,1]){
      const x=side*2.77,z=side*3.473;
      for(let j=-5;j<=5;j++){
        const k=j/5;
        box(x+k*.59,.14+.076*k*k,z,.123,.184,.305-.242*k*k,wood);
        box(x+k*.59,.229+.076*k*k,z,.121,.035,.317-.236*k*k,brass);
      }
      rod([x,.214,z],[x,1.033,z],.023,wood,.016,6);
      rod([x-.44,.933,z],[x+.44,.933,z],.015,wood,.015,6);
      for(let j=0;j<8;j++){
        const sail=(u,v)=>[x+(u-.5)*(.768+.134*v),.926-.481*v,z+.152*sin(pi*v)+.039*sin(u*pi)];
        for(let k=0;k<5;k++){
          const a=sail(j/8,k/5),b=sail((j+1)/8,k/5),c=sail(j/8,(k+1)/5),d=sail((j+1)/8,(k+1)/5);
          const col=j===1||j===6?0xb15c42:ivory;
          tri(a,b,c,col);tri(b,d,c,col);
        }
      }
      for(const t of [-1,1]){
        rod([x,.969,z],[x+t*.572,.26,z],.006,stone,.006,4);
        for(let i=0;i<3;i++)box(x+.55-.26*i,.066,z+t*(.183+.063*i),.445,.018,.044,0x96bcb0,.174*t);
      }
      for(let i=0;i<18;i++){
        const a=side*(2.626+rand()*.524),b=i*.328-2.764,h=.081+rand()*.361;
        oval(a,.038,b,.349,h,.301,i%3?0x88715c:0x75706a,rand()*3);
        for(let j=0;j<4;j++)oval(a+side*(.238+rand()*.141),.042,b+rand()*.237,.061+.095*rand(),.032+.026*rand(),.123,j%2?0x88b4ad:0x538d90);
      }
    }
    layer=1;
    for(let i=0;i<4;i++){
      const w=5.6-i*.28,y=.12+i*.19;
      box(0,y,0,w,.194,w,i%2?0xba9064:stone);
      for(const s of [-1,1])for(let j=-4;j<=4;j++){
        const p=(j+(i%2)*.5)*.55;
        if(Math.abs(p)>w/2-.05)continue;
        box(s*(w/2-.068),y,p,.151,.197,.016,shadow);
        box(p,y,s*(w/2-.068),.016,.197,.151,shadow);
      }
    }
    for(let i=0;i<10;i++)box(0,.065+i*.07,3.52-i*.17,1.39,.12,.235,stone);
    for(const s of [-1,1]){
      box(s*.39,1.448,1.573,.156,1.46,.2,0xa06045);
      box(s*.408,.914,1.61,.234,.242,.259,shadow);
      box(s*.39,2.069,1.609,.207,.081,.226,stone);
      box(s*.146,1.43,1.569,.277,1.367,.082,wood);
      for(let j=0;j<5;j++)box(s*.146,1.001+j*.232,1.617,.28,.037,.029,brass);
      oval(s*.079,1.425,1.637,.026,.05,.027,gold);
      rod([s*.686,.19,3.645],[s*.686,.908,1.994],.079,ivory,.079,4);
    }
    box(0,2.181,1.58,1.16,.205,.25,0xad6a4b);
    box(0,2.306,1.59,1.26,.062,.29,stone);
    layer=2;
    for(let j=0;j<20;j++){
      const y=.875+j*.229, w=3.09-j*.028;
      box(0,y,0,w,.231,w,j%2?ivory:0xe2d3b2);
      for(const s of [-1,1]){
        for(let k=-3;k<=3;k++){
          const p=(k+(j%2)*.5)*w/6;
          if(Math.abs(p)>=w/2-.015)continue;
          box(s*w*.5,y,p,.009,.223,.012,stone);
          box(p,y,s*w*.5,.012,.223,.009,stone);
        }
        if(j%3!==1)continue;
        for(let k=-1;k<=1;k++){
          const t=k*w*.283;
          for(const side of [0,1]){
            if(!side&&s===1&&!k&&j<=6)continue;
            const windowPart=(v,a,b,d,c)=>side?box(s*w*.5,y+v,t,d,b,a,c):box(t,y+v,s*w*.5,a,b,d,c);
            windowPart(0,.105,.211,.041,0x47352e);
            windowPart(-.124,.178,.043,.122,stone);
            windowPart(.125,.182,.04,.076,0xb58f66);
          }
        }
      }
    }
    for(const [y,w,h,c] of [[5.35,2.82,.128,brass],[5.48,3.08,.14,chalk],[5.61,3.22,.12,stone]])box(0,y,0,w,h,w,c);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      for(let j=-6;j<=6;j++){
        const x=cos(a)*1.52+sin(a)*j*.231,z=sin(a)*1.52-cos(a)*j*.231;
        box(x,5.78,z,.075,.27,.075,ivory);
        box(cos(a)*1.366+sin(a)*j*.205,5.334,sin(a)*1.366-cos(a)*j*.205,.094,.149,.094,stone);
      }
      box(cos(a)*1.52,5.92,sin(a)*1.52,.105,.07,3.1,ivory,-a);
      box(cos(a)*1.52,5.861,sin(a)*1.52,.106,.025,3.08,0xc48b51,-a);
    }
    for(let k=0;k<15;k++)cyl(0,5.741+k*.173,0,1.041-k*.0092,.174,k%2?ivory:0xe2d3b2,1.032-k*.0092,8,pi/8);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      for(let j=0;j<3;j++){
        const r=.94-j*.039;
        box(sin(a)*r,6.18+j*.76,cos(a)*r,.114,.27,.042,wood,a);
        box(sin(a)*r,6.044+j*.76,cos(a)*r,.197,.049,.117,stone,a);
        box(sin(a)*r,6.324+j*.76,cos(a)*r,.201,.048,.083,0xb58f66,a);
      }
    }
    for(const [y,r,h,c] of [[5.81,1.12,.24,stone],[8.216,1,.17,brass],[8.37,1.08,.165,chalk]])cyl(0,y,0,r,h,c,r,8,pi/8);
    layer=3;
    cyl(0,8.82,0,.605,.807,stone,.533,24);
    for(const y of [8.522,9.137,9.237])cyl(0,y,0,.684,.074,ivory,.69,24);
    for(let j=0;j<8;j++){
      const a=j*pi/4,x=sin(a)*.496,z=cos(a)*.496;
      cyl(x,9.636,z,.049,.92,ivory,.041);
      for(const y of [9.315,10.013])cyl(x,y,z,.082,.074,brass);
      box(sin(a)*.57,8.846,cos(a)*.57,.092,.239,.04,wood,a);
    }
    cyl(0,9.32,0,.217,.18,brass,.329);
    cyl(0,9.438,0,.359,.069,shadow);
    for(let j=0;j<10;j++){
      const a=tau*j/10,x=.14*sin(a),z=.14*cos(a);
      rod([x,9.455,z],[x+.08,9.68+.221*rand(),z+.055],.092,j%2?0xff9721:0xffd453,.005,6);
    }
    oval(0,9.599,0,.167,.238,.17,0xffeb93);
    cyl(0,10.116,0,.652,.14,brass,.646,24);cyl(0,10.34,0,.64,.32,0x437474,.06,24);
    for(let i=0;i<12;i++)rod([.636*sin(i*pi/6),10.194,.636*cos(i*pi/6)],[0,10.546,0],.016,brass,.018,5);
    oval(0,10.555,0,.079,.113,.079,gold);
    points=[[.16,1.73,1.72],[-.94,5.55,1.57],[0,9.64,.38]];pose=[.56,.26];
  }
  // 饰带和花盘负责交代尺度与材质，属于展陈造型，不作为出土纹样展示。
  function rosette(x,y,z,r,tint){
    rod([x,y,z],[x,y,z+.026],r,brass,r,20);
    rod([x,y,z+.025],[x,y,z+.035],r*.827,tint,r*.81,20);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      oval(x+sin(a)*r*.503,y+cos(a)*r*.503,z+.041,r*.11,r*.308,.019,gold,0,-a);
    }
    oval(x,y,z+.05,r*.207,r*.207,.045,ivory);
  }
  function meander(y,z,w,n,h,c){
    const step=w/n;
    box(0,y,z,w,h,.04,c);
    for(let i=0;i<n;i++){
      const left=step*i-w*.5;
      for(const [a,b,d,e] of [[0,.15,.85,.15],[.85,.15,.85,.82],[.85,.82,.33,.82],[.33,.82,.33,.48],[.33,.48,.61,.48],[.063,.43,.063,1]]){
        box(left+step*(a+d)*.5,y+(1-b-e)*h*.5,z+.024,Math.abs(a-d)*step+.021,Math.abs(b-e)*h+.021,.023,gold);
      }
    }
    for(const sign of [-1,1])box(0,y+sign*h*.56,z+.028,w+.024,.024,.042,gold);
  }
  function zeus(){
    base(8,7.8,0x807360);
    layer=1;
    for(const s of [-1,1]){
      for(const z of [-3.1,-.47,2.16]){
        shaft(s*3.38,.04,z,5.02,.326,stone,false);
        shaft(s*3.38,5.28,z,2.93,.223,ivory,false);
      }
      box(s*3.38,5.15,-.52,.799,.26,6.11,ivory);
      box(s*3.38,8.24,-.52,.756,.2,6.06,ivory);
    }
    box(0,3.99,-3.55,6.77,7.96,.228,0x695543);
    for(let i=-5;i<=5;i++)box(i*.548,4,-3.4,.043,7.94,.098,stone);
    box(0,.13,1.94,4.66,.14,3.13,stone);box(0,.216,2.72,4.2,.031,1.33,0x3d453d);
    box(0,.311,-.5,5.25,.59,4.82,brass);
    box(0,.64,-.5,5.32,.16,4.9,ivory);
    layer=2;
    box(0,4.61,-2.05,4.16,5.21,.387,wood);
    box(0,4.73,-1.82,3.84,4.56,.122,blue);
    for(const s of [-1,1]){
      box(s*2.05,4.1,-1.91,.214,6.79,.387,gold);
      oval(s*2.05,7.58,-1.91,.223,.303,.206,gold);
      for(const z of [-1.53,.06])cyl(s*1.91,2.42,z,.135,3.42,brass);
      box(s*1.92,4.02,-.745,.47,.19,2.4,gold);
    }
    box(0,7.27,-2,4.6,.217,.56,brass);
    box(0,2.6,-.85,4.17,.36,2.39,brass);box(0,2.89,-.79,3.62,.278,2.19,tile);
    box(0,.886,1.4,2.54,.357,1.43,wood);box(0,1.084,1.4,2.6,.11,1.44,gold);
    // 宝座背板与柱列各自分层，让肖像近景仍能看出内殿深度。
    meander(7.247,-1.704,3.98,14,.212,0x412b23);
    meander(.363,1.923,5.214,18,.281,blue);
    meander(.886,2.121,2.457,11,.188,0x472829);
    line(-1.78,1.78,13,(x,i)=>{
      rosette(x,6.925,-1.729,.108,blue);
      if(i>0)box(x-.143,6.028,-1.749,.011,1.45,.018,0x8b784b);
    });
    for(const s of [-1,1]){
      for(const x of [1.61,1.819])box(s*x,5.091,-1.732,.034,3.87,.034,gold);
      for(let j=0;j<7;j++)rosette(s*1.71,4.68+.286*j,-1.715,.084,0x663126);
      rosette(s*1.913,4.014,.476,.207,blue);
      for(const y of [1.01,1.17,2.35,2.512,3.67,3.79])cyl(s*1.91,y,.06,.19,.086,gold,.194,20);
      layer=1;
      for(const z of [-3.1,-.47,2.16]){
        for(let k=0;k<20;k++){
          const a=tau*k/20;
          rod([s*3.38+.323*sin(a),.446,z+.323*cos(a)],[s*3.38+.279*sin(a),4.505,z+.279*cos(a)],.021,ivory,.015,6);
        }
        for(const h of [.235,.354,4.548,4.629,5.465,7.88])cyl(s*3.38,h,z,h>5?.265:.369,.046,brass);
      }
      box(s*2.036,.245,2.702,.035,.046,1.232,brass);
      box(0,.245,2.72+s*.609,4.109,.046,.034,brass);
      layer=2;
    }
    for(let j=0;j<31;j++)box((rand()-.5)*3.71,.235,2.18+rand()*1.063,.072+rand()*.3,.004,.017,j%3?0x556055:0x96805a);
    // 金象牙坐像与手中小像均使用独立人体网格，保留内殿剖视的空间关系。
    mountSculpture(root,id,sculpture);
    points=[[-2.03,.319,2.57],[0,6.34,-.22],[-1.69,5.45,1.03]];pose=[.16,.111];
  }
  function rhodes(){
    base(7.36,6.78,0x8d815d);
    layer=1;
    for(let i=0;i<4;i++)box(0,.12+i*.195,0,4.93-.4*i,.203,4.29-.4*i,i%2?ivory:stone);
    box(0,1.38,0,3.02,1.26,2.44,stone);box(0,2.094,0,3.52,.202,2.926,ivory);
    box(0,1.42,1.23,1.86,.466,.055,brass);
    meander(1.42,1.261,1.782,6,.352,0x325654);
    for(const s of [-1,1]){
      rosette(s*1.166,1.42,1.22,.198,0x396657);
      for(let i=0;i<6;i++){
        const y=.89+i*.193;
        box(0,y,0,3.026,.009,2.447,shadow);
        for(let j=-2;j<2;j++){
          const x=(j+(i%2?.35:.76))*.658;
          box(x,y+.09,s*1.222,.009,.182,.007,shadow);
          box(s*1.512,y+.09,x*.84,.009,.182,.009,shadow);
        }
      }
    }
    for(const h of [.857,1.977])box(0,h,0,3.24,.11,2.65,ivory);
    for(const h of [.932,1.902])box(0,h,0,3.145,.051,2.56,brass);
    // 双足同立于一块嵌板上，不暗示已知港址或基座原貌。
    box(0,2.194,0,2.69,.017,1.866,0x4e5950);
    for(let j=0;j<34;j++){
      const x=(rand()-.5)*6.64,z=(rand()-.5)*6.24;
      if(Math.abs(z)<2.26&&Math.abs(x)<2.6)continue;
      oval(x,.061,z,.15+rand()*.18,.081+rand()*.097,.178,j%3?0x486043:0x889055,j);
    }
    layer=0;
    cypress(-2.6,.06,-1.702,1.45);cypress(-2.99,.06,-.969,1.079);cypress(2.88,.06,-1.804,1.08);
    for(let i=0;i<9;i++)oval(-2.41+i*.62,.118,-2.396,.643,.153+rand()*.32,.47,stone,i);
    mountSculpture(root,id,sculpture);
    points=[[-.71,1.468,1.272],[.631,4.165,.323],[0,9.22,.479]];pose=[.34,.13];
  }
  ({khufu:pyramid,gardens,artemis:temple,zeus,mausoleum,rhodes,pharos})[id]();
  // 每件模型按展台和三个观察点合批，翻页时只保留当前展件。
  sets.forEach((data,i)=>{
    if(!data.v.length)return;
    const g=new T.BufferGeometry();
    for(const [name,arr] of [['position',data.v],['normal',data.n],['color',data.c]])g.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    g.computeBoundingSphere();
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:.047,side:T.DoubleSide});
    const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.userData.layer=i;root.add(mesh);
  });
  for(const g of shapes.values())g.dispose();
  return {root,points:points.map(p=>V(...p)),pose};
}
