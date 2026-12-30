import * as T from 'three';

// 每尊像用局部定点坐标、法线和遮蔽值打包。只在进入相应展页时解码。
export function mountSculpture(root,id,bytes) {
  const stream=new DataView(bytes.buffer);
  let off=0;
  const read=()=>{const value=stream.getUint32(off,true);off+=4;return value};
  if(read()!==0x31573453)throw new Error('雕像数据格式不符');
  while(off<bytes.length){
    const layer=read(),tint=read(),metalness=read()/100,roughness=read()/100,count=read(),length=read();
    const geo=new T.BufferGeometry(),pos=new Float32Array(count*3),ns=new Int8Array(count*3),ao=new Uint8Array(count*3);
    for(let j=0;j<count*3;j+=3){
      for(let k=0;k<3;k++){
        pos[j+k]=stream.getInt16(off+2*k,true)/4096+(k===1?5:0);
        ns[j+k]=stream.getInt8(off+6+k);
      }
      // 灯光旋转时仍保留发丝、眼窝和织物褶缝的接触阴影。
      ao.fill(bytes[off+9],j,j+3);off+=10;
    }
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.BufferAttribute(ns,3,true));
    geo.setAttribute('color',new T.BufferAttribute(ao,3,true));
    geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,off,length),1));off+=length*2;
    const material=new T.MeshStandardMaterial({color:tint,vertexColors:true,metalness,roughness,side:T.DoubleSide});
    material.envMap=studioLight();
    material.envMapIntensity=metalness<.3 ? .235 : .59;
    finishSculpture(material,id==='rhodes' && metalness<.75);
    const mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;
    mesh.userData={statue:true,layer};root.add(mesh);
  }
}
// 两尊雕像共用展柜反射环境，暖色软箱照亮眉骨与胸廓，侧后冷光勾出轮廓。
let reflection;
function studioLight(){
  if(reflection)return reflection;
  const w=256,h=128,light=new Uint16Array(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const a=(x/w-.5)*2*Math.PI,b=(y/h-.5)*Math.PI;
    const soft=(u,v,s,t)=>Math.exp(-(((a-u)/s)**4+((b-v)/t)**4));
    const warm=soft(2.33,.66,.44,.59)*3.7+soft(-1.8,.9,.38,.28)*1.9+.23;
    const cool=soft(.29,.32,.2,.97)*2.21+soft(1.46,1.26,1.3,.24)*1.8+.115;
    const low=.08*Math.max(0,Math.sin(b));
    light.set([warm+cool*.66+low,.859*warm+.86*cool+low,warm*.69+cool+low,1].map(T.DataUtils.toHalfFloat),(y*w+x)*4);
  }
  reflection=new T.DataTexture(light,w,h,T.RGBAFormat,T.HalfFloatType);
  reflection.mapping=T.EquirectangularReflectionMapping;reflection.needsUpdate=true;
  return reflection;
}
// 纹理采样点固定在雕像上。铜绿从凹面和冷暗部起，保留受光面的铸铜本色。
function finishSculpture(mat,bronze) {
  mat.customProgramCacheKey=()=>bronze?'cast-surface':'carved-surface';
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vArtifact;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vArtifact=position;');
    shader.fragmentShader=`
      varying vec3 vArtifact;
      float artifactHash(vec3 p) {
        p=fract(p*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yxz+19.19);
        return fract((p.x+p.y)*p.z);
      }
      float finishNoise(vec3 p) {
        vec3 ij=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec3 d=vec3(1.,0.,0.);
        return mix(mix(mix(artifactHash(ij),artifactHash(ij+d.xyy),f.x),
                       mix(artifactHash(ij+d.yxy),artifactHash(ij+d.xxy),f.x),f.y),
                   mix(mix(artifactHash(ij+d.yyx),artifactHash(ij+d.xyx),f.x),
                       mix(artifactHash(ij+d.yxx),artifactHash(ij+d.xxx),f.x),f.y),f.z);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float cloud=finishNoise(vArtifact*6.23)*.49+finishNoise(vArtifact*22.71)*.32+finishNoise(vArtifact*67.5)*.19;
      float grain=finishNoise(vArtifact*126.)-.5;
      diffuseColor.rgb*=1.+(cloud-.5)*${bronze?'.58':'.29'}+grain*.14;
      ${bronze?`
        float age=smoothstep(.53,.86,cloud+.21*(1.-vColor.r)+grain*.11);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.067,.155,.142)*vColor.rgb,age*.75);
      `:''}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+(cloud-.5)*.29+grain*.1,.28,.8);
    `);
  };
}
