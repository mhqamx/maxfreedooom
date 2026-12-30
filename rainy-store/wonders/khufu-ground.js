// 展台切取的台地，局部地貌只作环境示意。坐标与船坑、围墙、东侧祭殿共用。
export function khufuGround({tri,rand,apron}) {
  const {sin,cos,abs,min,max,floor}=Math;
  const nx=134,nz=108,dx=14.04/nx,dz=11.32/nz;
  const X=i=>-6.01+dx*i,Z=j=>-5.66+dz*j;
  function smooth(a,b,t){
    const u=max(0,min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function mix(a,b,t){
    const ch=s=>Math.round(((a>>s)&255)*(1-t)+((b>>s)&255)*t);
    return ch(16)<<16|ch(8)<<8|ch(0);
  }
  function surface(x,z){
    const az=abs(z),ax=abs(x);
    const rim=smooth(4.65,4.8,max(ax,az));
    if(!rim)return .044;
    // 塔基内圈保持水平。围墙外的积沙向西北隆起，东侧船形坑内仍能看见坑底。
    const edge=smooth(0,1,max(-x-4.76,az-4.76,(x-7.38)*1.4));
    const u=x+.34*z,v=z-.34*x;
    const swale=sin(3.4*v+1.8*sin(1.62*u))+.6*sin(4.7*u-2.5*v);
    const ripples=sin(17*v+2*sin(2.7*u+v))+.5*cos(24*v-2*u);
    const slope=.084+.026*swale+.005*ripples+.047*smooth(4.92,5.94,-x);
    let h=.044+rim*(.036+.036*smooth(5.48,6.07,x)+.006*sin(2*u)*cos(2*v)+edge*slope);
    // 两座封盖船坑的盖板下沿为 .111，避免沙脊遮没盖板或让板底悬空。
    const pit=max(abs(ax-1.893)-.9,abs(z-5.178)-.19);
    h+=(.127-h)*(1-smooth(.04,.28,pit));
    return h;
  }
  const grid=Array.from({length:nx+1},(_,i)=>Array.from({length:nz+1},(_,j)=>{
    const x=X(i),z=Z(j);
    return [x,surface(x,z),z];
  }));
  // 同一条风成沙纹连续跨过多格，避免每三角面单独随机上色。
  function sand(x,z){
    const v=z-.34*x;
    const drift=.5+.18*cos(1.54*x+z)+.15*sin(3.4*v+sin(1.62*x))+.08*cos(x*5.1+z*3.8);
    return mix(0xbfa075,0xd4b88c,drift);
  }
  const i0=Math.ceil((6.01-4.65)/dx),i1=floor((6.01+4.65)/dx);
  const j0=Math.ceil((5.66-4.65)/dz),j1=nz-j0;
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  // 铺地正下方的水平区域合为两面，细分预算留给暴露的地表。
  quad(grid[i0][j0],grid[i0][j1],grid[i1][j1],grid[i1][j0],0xc9ab80);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    if(i>=i0&&i<i1&&j>=j0&&j<j1)continue;
    const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
    const col=sand(a[0]+dx/2,a[2]+dz/2);
    if((i+j)%2)quad(d,c,b,a,col);
    else quad(a,d,c,b,col);
  }

  // 台地切边收至木座顶面。薄暗夹层随岩层缓慢起伏，四角连续。
  function layers([x,y,z]){
    const q=.43+.11*sin(3.1*x+z)+.08*sin(5*z-x*1.43);
    return [0,q,q+.095,.84,1].map(t=>[x,.027+t*(y-.027),z]);
  }
  const rim=[];
  for(let i=0;i<nx;i++)rim.push(grid[i][nz]);
  for(let j=nz;j>0;j--)rim.push(grid[nx][j]);
  for(let i=nx;i>0;i--)rim.push(grid[i][0]);
  for(let j=0;j<nz;j++)rim.push(grid[0][j]);
  if(apron)extendSand();
  else{
    const strata=[0x9a7954,0x896949,0xb1946e,0xc2a37a];
    let last=layers(rim[rim.length-1]);
    for(const point of rim){
      const next=layers(point);
      strata.forEach((color,i)=>quad(last[i+1],last[i],next[i],next[i+1],color));
      last=next;
    }
  }

  // 以实际三角面的重心坐标求高，碎岩斜坡一侧也能落地。
  function height(x,z){
    const gx=(x+6.01)/dx,gz=(z+5.66)/dz,i=floor(gx),j=floor(gz);
    const u=gx-i,v=gz-j;
    const a=grid[i][j][1],b=grid[i+1][j][1],c=grid[i+1][j+1][1],d=grid[i][j+1][1];
    if((i+j)%2)return u+v<=1 ? a+(b-a)*u+(d-a)*v : c+(d-c)*(1-u)+(b-c)*(1-v);
    return u>v ? a+(b-a)*u+(c-b)*v : a+(d-a)*v+(c-d)*u;
  }
  // 碎裂石灰岩采用不等边、偏心的剥蚀顶面，较大的岩板另加一圈断层。
  function rock(x,z,r,w,h,angle,slab=false){
    const count=slab?8:5,ca=cos(angle),sa=sin(angle),y=height(x,z);
    const lower=[],lip=[],top=[];
    const col=mix(0xab8e69,0xe0c7a0,.13+.84*rand());
    const side=mix(col,0x8a6d51,.31);
    const q=.12*rand(),tilt=rand()*.44-.22;
    for(let k=0;k<count;k++){
      const a=(k+rand()*.34)*Math.PI*2/count;
      const u=cos(a)*(.72+.28*rand()),v=sin(a)*(.72+.28*rand());
      const px=x+ca*u*r-sa*v*w,pz=z+sa*u*r+ca*v*w;
      // 斜坡高侧也保留薄薄的石唇，防止下缘翻过岩板顶面。
      const base=height(px,pz),level=max(base+h*.14,y+h*(.77+tilt*u+.16*rand()));
      lower.push([px,base-h*.34,pz]);
      if(slab)lip.push([px,min(level-h*.06,base+h*.42),pz]);
      top.push([x+(px-x)*.76+q*r*ca,level,z+(pz-z)*.76+q*r*sa]);
    }
    const center=[x,y+h,z];
    for(let k=0;k<count;k++){
      const l=(k+1)%count;
      if(slab)quad(lower[k],lip[k],lip[l],lower[l],0x987a59);
      const base=slab?lip:lower;
      quad(base[k],top[k],top[l],base[l],side);
      tri(top[k],center,top[l],col);
    }
  }

  // 沿西侧缓坡和南北边缘露出几簇薄层岩，不进入船坑、围墙或东侧建筑足迹。
  const outcrops=[
    [-5.55,-4.36,1.34],[-5.48,-2.95,1.52],[-5.65,.8,1.16],[-5.42,3.95,1.84],
    [-4.82,5.28,.12],[-3.79,5.36,-.24],[.06,5.31,.08],[3.89,5.28,-.21],
    [-3.14,-5.36,.09],[-.78,-5.28,-.31],[2.58,-5.36,.21],[4.93,-5.3,-.26]
  ];
  for(const [x,z,a] of outcrops){
    const span=.17+.14*rand();
    rock(x,z,span,.13,.052+.044*rand(),a,true);
    for(const s of [-1,1]){
      const offset=s*span*(.88+.45*rand());
      rock(x+cos(a)*offset,z+sin(a)*offset,span*(.34+.22*rand()),.08,.046,a+.42*rand(),true);
    }
  }
  // 风蚀碎屑在岩板旁成簇，留出连续的干净沙面；少量散粒沿坡脚延伸。
  for(let k=0;k<460;k++){
    const [cx,cz,a]=outcrops[k%outcrops.length];
    const spread=.11+.6*rand(),along=(rand()-.5)*2*spread,across=(rand()-.5)*.55;
    let x=cx+cos(a)*along-sin(a)*across,z=cz+sin(a)*along+cos(a)*across;
    if(k%3===0){
      x=-5.88+rand()*11.62;
      z=(k%2?1:-1)*(4.96+rand()*.62);
    }
    if(x< -5.91||x>5.78||abs(z)>5.56||max(abs(z),-x)<4.98)continue;
    if(abs(abs(x)-1.893)<1.01&&abs(z-5.178)<.28)continue;
    const r=.014+.072*rand()**3;
    rock(x,z,r,r*(.42+.43*rand()),r*(.27+.36*rand()),rand()*Math.PI);
  }

  // 外围摄影砂床只作环境示意。独立的随机序列不影响场内的石屑、铺装和建筑。
  function extendSand(){
    let seed=73491;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    const tau=Math.PI*2;
    // 延续边缘处原有的风纹和坡度，再以错开的低沙脊、冲沟和细层理打散矩形轮廓。
    function drift(x,z,r){
      const margin=max(-6.01-x,x-8.03,abs(z)-5.66);
      const u=x+.34*z,v=z-.34*x;
      const bend=v+.35*sin(u*.88-.42*v)+.22*cos(u*1.21+.75*v);
      const ridge=.5+.5*cos(1.23*bend+.39*u+sin(.82*u));
      const ripple=sin(8.4*bend+1.3*sin(u*.95))+.54*sin(12*u+7.3*v);
      const wave=sin(u*1.52+v*.89)+.79*cos(2.62*v-1.44*u)+.39*sin(4.9*u+2.53*v);
      const dune=.135+.034*wave+.012*ripple+(.082+.145*smooth(7.8,12.8,r))*ridge**3;
      const blend=smooth(0,1.65+.42*sin(.94*u+.72*v),margin);
      return surface(x,z)*(1-blend)+dune*blend;
    }

    // 直接复用整圈台地边点。向外适当放宽行距，扰动方位和纵深，避免放射状的整齐网格。
    const steps=44;
    const rays=rim.map(([x,,z])=>{
      const radius=Math.hypot(x-1,z),a=Math.atan2(z,x-1);
      const edge=16.76+.26*sin(4*a)+.16*cos(11*a)+.085*sin(22*a);
      return {radius,a,span:edge-radius};
    });
    // 只索引近处砂面的三角形，碎岩在其上按重心坐标落地，避免直接取连续高度产生悬空。
    const bins=[];
    function bed(a,b,c,col){
      apron(a,b,c,col);
      const left=floor(2*min(a[0],b[0],c[0])),right=floor(2*max(a[0],b[0],c[0]));
      const front=floor(2*min(a[2],b[2],c[2])),back=floor(2*max(a[2],b[2],c[2]));
      for(let i=left;i<=right;i++)for(let j=front;j<=back;j++){
        const cell=(j+40)*80+i+40;
        (bins[cell]??=[]).push(a,b,c);
      }
    }
    let prev=rim;
    for(let j=1;j<=steps;j++){
      const ring=rays.map(({radius,a,span})=>{
        const t=(j+(random()-.5)*.31)/steps;
        const r=radius+span*t*(.52+.48*t);
        const angle=a+(random()-.5)*.0041;
        const x=1+r*cos(angle),z=r*sin(angle);
        return [x,drift(x,z,r),z];
      });
      for(let i=0;i<rim.length;i++){
        const k=(i+1)%rim.length,a=prev[i],b=ring[i],c=ring[k],d=prev[k];
        const x=(b[0]+d[0])/2,z=(b[2]+d[2])/2;
        const warmth=.53+.19*sin(1.18*x+.43*z)+.18*cos(2.37*z-.8*x);
        const col=mix(sand(x,z),mix(0xb3946a,0xd9ba8f,warmth),smooth(0,12,j)*.65);
        // 短对角线优先，坡折附近不扭出过细的三角面。
        if((a[0]-c[0])**2+(a[2]-c[2])**2<(b[0]-d[0])**2+(b[2]-d[2])**2){
          bed(a,b,c,col);bed(a,c,d,col);
        }else{
          bed(a,b,d,col);bed(b,c,d,col);
        }
      }
      prev=ring;
    }
    function anchor(x,z){
      const cell=bins[(floor(2*z)+40)*80+floor(2*x)+40];
      if(!cell)return;
      for(let j=0;j<cell.length;j+=3){
        const a=cell[j],b=cell[j+1],c=cell[j+2];
        const dx=x-a[0],dz=z-a[2],bx=b[0]-a[0],bz=b[2]-a[2],cx=c[0]-a[0],cz=c[2]-a[2];
        const det=bx*cz-bz*cx,u=(dx*cz-dz*cx)/det,v=(bx*dz-bz*dx)/det;
        if(u>=0&&v>=0&&u+v<=1)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
      }
    }
    function flint(x,z,r,heading){
      if(max(-6.01-x,x-8.03,abs(z)-5.66)<r*1.12||Math.hypot(x-1,z)>14.25)return;
      const y=anchor(x,z);
      if(y===undefined)return;
      const slab=r>.124,chip=r<.033,sides=slab?7:chip?5:4;
      const height=r*(.33+.49*random()),width=.51+.42*random();
      const ca=cos(heading),sa=sin(heading),tilt=.38*(random()-.5);
      const col=mix(0x896d51,0xe0c39b,.13+.79*random());
      const flank=mix(col,0x745835,.31),top=[x,y+height,z];
      const foot=[],lip=[],cap=[];
      for(let j=0;j<sides;j++){
        const a=tau*(j+.36*random())/sides;
        const u=r*cos(a)*(.72+.28*random()),v=r*width*sin(a)*(.72+.28*random());
        const dx=ca*u-sa*v,dz=ca*v+sa*u;
        const base=anchor(x+dx,z+dz)??y;
        foot.push([x+dx,base-.29*height,z+dz]);
        if(chip)continue;
        if(slab)lip.push([x+dx,base+.24*height,z+dz]);
        const k=.53+.23*random();
        const level=max(base+height*(slab?.32:.12),y+height*(.59+.3*random())+tilt*u);
        cap.push([x+k*dx,level,z+k*dz]);
      }
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        if(chip){apron(foot[j],top,foot[k],col);continue}
        if(slab){
          apron(foot[j],lip[j],lip[k],flank);
          apron(foot[j],lip[k],foot[k],flank);
        }
        const belt=slab?lip:foot;
        apron(belt[j],cap[j],cap[k],flank);
        apron(belt[j],cap[k],belt[k],flank);
        apron(cap[j],top,cap[k],col);
      }
    }
    // 薄片岩的长轴顺着风蚀方向，较小的碎屑沿背风面拖出逐渐变细的散带。
    for(let i=0;i<54;i++){
      const a=tau*random(),r=6.46+random()*6.38;
      const x=1+cos(a)*r,z=sin(a)*r;
      const axis=.34+.49*sin(.9*x+z*.46)+.31*(random()-.5);
      const size=.104+.221*random()**2,ca=cos(axis),sa=sin(axis);
      flint(x,z,size,axis);
      for(let j=0;j<38;j++){
        const u=(random()-.28)*size*10,v=(random()-.5)*(.59+abs(u)*.44);
        const grain=.014+size*(.25+.56*Math.exp(-2*abs(u)))*random()**2.75;
        flint(x+ca*u-sa*v,z+sa*u+ca*v,grain,axis+(random()-.5)*1.66);
      }
    }
    // 小粒只在部分沙纹上聚集，保留连续的空白砂面。
    for(let i=0;i<2380;i++){
      const a=tau*random(),r=5.72+8.16*random();
      const x=1+r*cos(a),z=r*sin(a);
      const wash=sin(3.6*z-1.49*x+sin(2.5*x))+cos(4*x+2.45*z);
      if(wash<-.39)continue;
      flint(x,z,.009+.038*random()**3,random()*tau);
    }
    // 在连续的坡脚留下几处露头。主岩旁的两片剥落层沿不同方向散开，留出平缓的砂地。
    for(const [x,z,size,a] of [
      [2.8,7.58,.26,.33],[6.16,7.05,.35,-.48],[8.83,4.41,.23,1.13],
      [10.02,-1.48,.31,.62],[4.31,-8.26,.29,.34],[-3.6,-7.36,.19,.52],
      [-7.63,-3.41,.33,1.72],[-8.95,3.79,.27,1.33],[-3.21,6.98,.28,.17]
    ]){
      flint(x,z,size,a);
      for(const s of [-1,1]){
        const u=s*size*1.12,v=size*(random()-.5);
        flint(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),size*(.36+.33*random()),a+s*.46);
      }
      for(let i=0;i<39;i++){
        const u=size*(random()-.5)*7.7,v=size*(random()-.5)*3.4;
        if(Math.hypot(u,v)<size*.85)continue;
        flint(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),.014+.071*random()**2,a+3*random());
      }
    }
  }
}
