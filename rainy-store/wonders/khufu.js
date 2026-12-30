import * as T from 'three';
import { buildCore } from 'khufu-core';

// 切去方石的十二条锐边。截角在实际尺寸中等宽，细柱和长石板都能在掠射光下显出窄亮边。
export function cutStone(w,h,d){
  const x=w/2,y=h/2,z=d/2,b=Math.min(.0065,x*.21,y*.28,z*.21);
  const vertices=[],faces=[];
  for(const s of [-1,1]){
    for(const [i,j] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      vertices.push(i*(x-b),s*y,j*(z-b),i*x,s*(y-b),j*(z-b),i*(x-b),s*(y-b),j*z);
    }
  }
  // 每个角有三个顶点，分别落在水平面、左右面和前后面。按外法线统一绕序。
  const v=Array.from({length:24},(_,i)=>new T.Vector3().fromArray(vertices,i*3));
  function face(a,b,c,d){
    if(new T.Triangle(v[a],v[b],v[c]).getNormal(new T.Vector3()).dot(v[a])<0)[a,c]=[c,a];
    faces.push(a,b,c);
    if(d!==undefined)faces.push(c,d,a);
  }
  for(const layer of [0,12]){
    face(layer,layer+3,layer+6,layer+9);
    for(let i=0;i<4;i++){
      const a=layer+3*i,b=layer+3*((i+1)%4),k=1+i%2;
      face(a,a+1,a+2);
      face(a,b,b+k,a+k);
      if(layer===0){
        face(a+k,b+k,b+k+12,a+k+12);
        face(a+1,a+2,a+14,a+13);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(faces);
  const flat=g.toNonIndexed();flat.computeVertexNormals();
  return flat;
}

// 只制作可见石皮和退台。行高、排缝和缺角用于近看材质，不表示逐石测绘记录。
export function buildMasonry(root,{width,height,base,core=false,x=0,z=0,small=false}){
  if(core)return buildCore(root,{width,height,base});
  const rows=small?20:115;
  let seed=small?513+Math.round(z*10):131;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const rise=[0];
  for(let i=1;i<=rows;i++){
    const thick=(.76+rand()*.48)*(1+.48*Math.exp(-i/16)+.086*Math.sin(i*.33));
    rise.push(rise[i-1]+thick);
  }
  const slope=width*.5/height,inv=1/Math.hypot(1,slope);
  const stone=new T.Color(), positions=[],normals=[],colors=[],faces=[];
  const lime=[0xeee2c7,0xe9dfca,0xf0e5cf,0xe7d8c2,0xebdec8,0xf4e9d7,0xece1c9,0xeee2cb];
  const directions=[1,0,-1,0,1];
  for(let j=0;j<rows;j++){
    const bottom=rise[j]/rise[rows]*height,top=rise[j+1]/rise[rows]*height;
    const r=width*.5-bottom*slope,next=width*.5-top*slope;
    const dy=top-bottom,spacing=(small?.131:.143)*(.78+.47*rand());
    const count=j===rows-1?1:Math.max(1,Math.round(r*2/spacing));
    const bedShade=.967+.033*rand();
    for(let side=0;side<4;side++){
      const cx=directions[side],sz=directions[(side+3)%4];
      function point(u,y,r,nx,ny,nz,ao){
        positions.push(x+cx*u+sz*r,base+y,z+cx*r-sz*u);
        normals.push(cx*nx+sz*nz,ny,cx*nz-sz*nx);
        colors.push(stone.r*ao,stone.g*ao,stone.b*ao);
      }
      const cuts=[-r];
      for(let i=1;i<count;i++){
        const offset=(j%2?.158:-.158)+.5*(rand()-.5);
        const limit=next-Math.min(next*.23,r/count*.45);
        cuts.push(T.MathUtils.clamp((2*(i+offset)/count-1)*r,-limit,limit));
      }
      cuts.push(r);
      for(let i=0;i<count;i++){
        const u=cuts[i],v=cuts[i+1],U=i===0?-next:u,V=i===count-1?next:v;
        const b=positions.length/3;
        stone.set(lime[Math.floor(rand()*8)]).multiplyScalar(bedShade);
        const ny=slope*inv,nz=inv;
        if(j===rows-1){
          point(u,bottom,r,0,ny,nz,.95);
          point(v,bottom,r,0,ny,nz,.95);
          point(0,top,0,0,ny,nz,1);
          faces.push(b,b+1,b+2);continue;
        }
        // 包面依旧平顺。四周的拼口保持闭合，石块内面轻微抬起，少量边角手工收凿。
        const gap=Math.min(dy*.065,(V-U)*.07,.001+.0022*rand()**2);
        const depth=Math.min(gap*.79,.00046+.00165*rand()**2);
        const shade=.65+.21*rand();
        point(u,bottom,r,0,ny,nz,shade);point(v,bottom,r,0,ny,nz,shade);
        point(V,top,next,0,ny,nz,shade);point(U,top,next,0,ny,nz,shade);
        const tilt=(rand()-.5)*.031,lean=(rand()-.5)*.016;
        for(let k=0;k<4;k++){
          const left=k===0||k===3,up=k>=2;
          const bevel=gap*(.88+.46*rand()+.72*rand()**8);
          const a=up?1-bevel/dy:bevel/dy;
          const limit=left?u+(U-u)*a:v+(V-v)*a;
          point(limit+(left?bevel:-bevel),bottom+dy*a,r+(next-r)*a+depth*(.77+.32*rand()),
            tilt,ny+lean,nz,1);
        }
        for(let k=0;k<4;k++){
          const a=b+k,d=b+(k+1)%4;
          faces.push(a,d,a+4,d,d+4,a+4);
        }
        faces.push(b+4,b+5,b+7,b+5,b+6,b+7);
      }
    }
  }
  const geometry=new T.BufferGeometry();
  for(const [name,data] of [['position',positions],['normal',normals],['color',colors]]){
    geometry.setAttribute(name,new T.Float32BufferAttribute(data,3));
  }
  geometry.setIndex(faces);
  geometry.computeBoundingSphere();
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide});
  const mesh=new T.Mesh(geometry,material);
  mesh.userData={layer:small?0:2,stonework:'casing'};
  mesh.name=small?'附属塔包面':'白石包面';
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);
}
