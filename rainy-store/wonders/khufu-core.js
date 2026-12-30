import * as T from 'three';

// 核心砌体仅模拟裸露石料的形态。层高、缝位、磨蚀与崩口均为展示选择。
export function buildCore(root,{width,height,base}){
  let seed=7841;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const {min,max,sin}=Math;
  const rows=116,span=width-.145,slope=span/(2*height);
  const beds=[0],corners=[[0,0,0,0]];
  for(let j=0;j<rows;j++){
    const thick=(.66+.81*rand())*(1+.48*Math.exp(-j/19)+.10*sin(j*.46));
    beds.push(beds[j]+thick);
    corners.push(Array.from({length:4},()=>j===rows-1?0:(rand()-.5)*.16));
  }
  const unit=height/beds[rows];
  // 相邻砌层沿同一折线交接。起伏量受较薄一层约束，避免局部压成零厚度。
  const ribs=beds.map((level,k)=>{
    const radius=span/2-level*unit*slope;
    const n=max(1,Math.round(2*radius/.42));
    const amp=k&&k<rows?min(beds[k]-beds[k-1],beds[k+1]-beds[k])*.235:0;
    return Array.from({length:4},(_,s)=>Array.from({length:n+1},(_,i)=>
      !i?corners[k][s]:i===n?corners[k][(s+1)%4]:amp*(.86*sin(i*1.42+k*16+s*2.2)+.10*sin(i*2.67+k*9.712))));
  });
  const front=[],positions=[],colors=[],faces=[],tint=new T.Color();
  const palette=[0xc5a881,0xc4ae90,0xd2b896,0xb9a080,0xc9af8b,0xbfa37e,0xd0b18a,0xc6aa86];
  // 每层四面共用角点。上层底边同下层踏面的后沿相接，避免从斜视角看到漏缝。
  for(let j=0;j<rows;j++){
    const y=beds[j]*unit,h=(beds[j+1]-beds[j])*unit,r=span/2-slope*y;
    const pitch=(.097+.041*rand())*(1+.16*Math.exp(-j/22));
    const count=Math.max(1,Math.round(2*r/pitch));
    const course=.97+.055*rand();
    for(let side=0;side<4;side++){
      const cx=[1,0,-1,0][side],sz=[0,1,0,-1][side];
      const bedOffset=(k,u)=>{
        const p=ribs[k][side],x=max(0,min(p.length-1,u*(p.length-1))),i=min(p.length-2,Math.floor(x));
        return unit*(p[i]+(p[i+1]-p[i])*(x-i));
      };
      // 两道砌层的缝位不一致。边界经过折点时补一条边，将共用的折线精确接合。
      function edge(a,b,other,k){
        const p=ribs[k][side],n=p.length-1,dr=span/2-beds[k]*unit*slope;
        const ux=i=>.5+.5*(cx*positions[i*3]-sz*positions[i*3+2])/dr;
        const u=ux(a),v=ux(b),sign=u<v?1:-1;
        let previous=a;
        for(let q=sign===1?Math.floor(u*n)+1:Math.ceil(u*n)-1;sign*(v-q/n)>0;q+=sign){
          const w=q/n;
          if(Math.min(Math.abs(w-u),Math.abs(w-v))*dr<.00001)continue;
          const x=dr*(2*w-1);
          const added=positions.length/3;
          positions.push(cx*x+sz*dr,base+beds[k]*unit+p[q]*unit,cx*dr-sz*x);
          colors.push(colors[3*a],colors[3*a+1],colors[3*a+2]);
          faces.push(previous,added,other);
          previous=added;
        }
        faces.push(previous,b,other);
      }
      // 按连续随机宽度分石，末块与首块之间不留固定节距；接缝上下端略错开。
      const widths=Array.from({length:count},()=>.48+rand()**2.15*1.65);
      const sum=widths.reduce((a,b)=>a+b,0);
      const cuts=[0];
      for(const w of widths)cuts.push(cuts[cuts.length-1]+w/sum);
      cuts[count]=1;
      function joint(i){
        if(!i||i===count)return {u:cuts[i],lean:0,depth:0,wear:.08};
        const narrow=min(widths[i-1],widths[i])/sum;
        return {u:cuts[i],lean:narrow*(rand()-.5)*.23,depth:-.21+rand()*.23,wear:rand()*.73};
      }
      let left=joint(0);
      for(let i=0;i<count;i++){
        const right=joint(i+1),widthFraction=right.u-left.u;
        const block=palette[Math.floor(rand()*palette.length)];
        tint.set(block).multiplyScalar(course*(.94+.10*rand()));
        // 风化连片出现。偶尔打掉一角或一整段前缘，露出明显深于普通擦痕的断面。
        const patch=sin(8.4*r*left.u+side*5+y*2)+sin(12*y+left.u*14);
        const broken=rand()<(patch>.6?.30:.14);
        const chip=broken?1+Math.floor(rand()*3):0;
        const pressure=rand()*.46-.13+.089*patch;
        const tilt=(rand()-.5)*.27;
        const start=positions.length/3;
        const stride=broken?7:6;
        const inset=()=>min(.115,h/(widthFraction*2*r)*(.051+.14*rand()));
        const sections=[0,inset(),.31+.38*rand(),1-inset(),1];
        for(let c=0;c<5;c++){
          const f=sections[c],joint=c===0?left:c===4?right:null;
          const u0=left.u+f*widthFraction,lean=left.lean*(1-f)+right.lean*f;
          const scar=chip===c&&broken?.41+.29*rand():0;
          const wear=joint?joint.wear:.012+.216*rand()+scar*.57;
          const depth=joint?joint.depth:pressure+tilt*(f-.5)+.07*(rand()-.5)-scar*.57;
          const shade=joint?.64+rand()*.145:.97+rand()*.04;
          const lo=bedOffset(j,u0),hi=bedOffset(j+1,u0+lean);
          function point(t,d,ao){
            const u=u0+lean*t;
            const dr=r+d*h;
            const x=dr*(2*u-1);
            const v=base+y+t*h+lo*(1-t)+hi*t;
            positions.push(cx*x+sz*dr,v,cx*dr-sz*x);
            colors.push(tint.r*ao,tint.g*ao,tint.b*ao);
          }
          const low=joint?.21:.185+.073*rand();
          const high=joint?.74-wear*.46:max(.51,min(.839,.78+.13*rand()-wear*.45+.139*patch));
          const lip=joint?.925-wear*.45:max(high+.068,min(.912,.985+.14*tilt-.49*wear+.139*patch));
          const cut=joint?-.27-wear*.59:max(-.63,depth*.74-.052-wear*.41-scar*.21);
          point(0,0,.87);
          point(low,depth*.965,shade*.95);
          if(broken)point(joint?.40:.33+.12*rand(),joint?depth:depth+.08*(rand()-.42),shade);
          point(high,depth,shade);
          // 当隔壁石料没有这条折棱时，接缝加点仍精确落在共用线段上。
          if(broken&&joint){
            const a=positions.length-9;
            for(let k=0;k<3;k++)positions[a+k+3]=.5*(positions[a+k]+positions[a+k+6]);
          }
          // 岩板的断口与上表面分开计算法线，保留石棱，避免磨成圆枕。
          point(lip,cut,shade*.99);
          point(lip,cut,shade);
          if(j!==rows-1||c!==4)point(1,-slope,.89);
        }
        for(let k=0;k<4;k++){
          for(let l=0;l<stride-1;l++){
            if(l===stride-3)continue;
            const a=start+k*stride+l,b=a+stride;
            if(k>0&&k<3&&l>0&&l<stride-4)front.push(faces.length,faces.length+3);
            if(l===0&&j)edge(a,b,a+1,j);
            else faces.push(a,b,a+1);
            if(l!==stride-2)faces.push(b,b+1,a+1);
            else if(j<rows-1)edge(b+1,a+1,b,j+1);
          }
        }
        left=right;
      }
    }
  }
  // 石块正面优先采用斫凿平面的法线，不让磨边把整面拉成圆弧。
  const normals=Array(positions.length).fill(0);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  function add(i,v){normals[i]+=v.x;normals[i+1]+=v.y;normals[i+2]+=v.z}
  function plane(i){
    a.fromArray(positions,faces[i]*3);
    b.fromArray(positions,faces[i+1]*3).sub(a);
    c.fromArray(positions,faces[i+2]*3).sub(a);
    return b.cross(c).normalize();
  }
  let fi=0;
  for(let i=0;i<faces.length;i+=3){
    const n=plane(i);
    if(i===front[fi]){n.multiplyScalar(60);fi++}
    add(faces[i]*3,n);add(faces[i+1]*3,n);add(faces[i+2]*3,n);
  }
  for(let i=0;i<normals.length;i+=3)a.fromArray(normals,i).normalize().toArray(normals,i);
  // 风蚀锐边单独用断面法线，保证受光方向稳定且不把折角平均成圆弧。
  for(let i=0;i<faces.length;i+=3){
    const n=plane(i);
    for(let k=i;k<i+3;k++){
      const j=faces[k]*3;
      if(n.dot(a.fromArray(normals,j))>.59)continue;
      faces[k]=positions.length/3;
      positions.push(positions[j],positions[j+1],positions[j+2]);
      colors.push(colors[j],colors[j+1],colors[j+2]);
      normals.push(n.x,n.y,n.z);
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setIndex(faces);
  geometry.computeBoundingSphere();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);
  mesh.name='核心砌层';mesh.userData={stonework:'core',layer:2};
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);
}
