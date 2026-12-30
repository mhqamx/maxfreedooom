import * as T from 'three';

// Poly Haven 岩石、砂地的反照率与 OpenGL 法线。切换剖面、其它展品时不发起请求。
// 同一展馆只解码一次。每次装配独立创建 GPU 纹理，以便切走后及时释放。
const names=['rock_08_diff','rock_08_nor_gl','sand_01_diff','sand_01_nor_gl'];
let images;
export async function loadStone(){
  if(!images){
    const loader=new T.ImageLoader();
    images=Promise.all(names.map(name=>{
      const data=document.getElementById('stone-'+name);
      return loader.loadAsync(data?'data:image/webp;base64,'+data.textContent:'./stone/'+name+'.webp');
    })).catch(()=>{images=null;return null});
  }
  return images;
}
function stoneMaps(sources){
  return names.map((name,i)=>{
    const t=sources?new T.Texture(sources[i]):new T.DataTexture(
      new Uint8Array([[142,124,101,255],[146,146,248,255],[165,149,111,255],[113,114,234,255]][i]),1,1);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
    t.anisotropy=4;t.generateMipmaps=true;t.needsUpdate=true;
    return t;
  });
}
const header=/* glsl */`
  varying vec3 vStonePosition;
  varying vec3 vBedNormal;
  uniform sampler2D uRock, uRidge, uSand, uRipple;
  uniform float uDusk, uWave, uKind;
  // 由坡面方向建立正交基。斜坡、台阶和竖墙的法线贴图各自沿石面展开。
  mat3 bedFrame(vec3 n){
    vec3 a=abs(n);
    vec3 axis=a.y>max(a.x,a.z)?vec3(0.,0.,-1.):vec3(0.,1.,0.);
    vec3 tangent=normalize(cross(axis,n));
    return mat3(tangent,cross(n,tangent),n);
  }
`;
const mineral=/* glsl */`
  vec3 p=vStonePosition;
  bool shell=uKind==1., core=uKind==2., cut=uKind==6.;
  bool plinth=uKind==3. && p.y<.026;
  bool sand=uKind==5. || (uKind==3. && p.y>=.026 && p.y<.238 && vBedNormal.y>.71);
  vec3 body=clamp(diffuseColor.rgb,vec3(0.),vec3(1.));
  vec3 n=normalize(vBedNormal);
  vec3 axis=abs(n);
  vec3 plane=axis.x>axis.z ? vec3(sign(n.x),0.,0.):vec3(0.,0.,sign(n.z));
  if(shell)plane=normalize(plane+vec3(0.,.787,0.));
  else if(axis.y>max(axis.x,axis.z))plane=vec3(0.,sign(n.y),0.);
  mat3 basis=bedFrame(plane);
  // 使用同一世界尺度，叠加不成整数倍的斜向细纹，打散重复图案。
  vec2 st=vec2(dot(p,basis[0]),dot(p,basis[1]));
  vec2 uv=st*(sand?.63:core?1.21:.82);
  mat2 spin=mat2(.8,.6,-.6,.8);
  vec2 fine=spin*uv*3.721+vec2(.73,.16);
  vec3 rock=sand?texture2D(uSand,uv).rgb:texture2D(uRock,uv).rgb;
  vec2 bump=sand?texture2D(uRipple,uv).rg-vec2(.443,.447):texture2D(uRidge,uv).rg-vec2(.573);
  vec3 fleck=texture2D(uRock,fine).rgb;
  vec2 tooth=(texture2D(uRidge,fine).rg-vec2(.573))*spin;
  vec2 beds=vec2(p.x-p.z*.8,p.y*2.94+.043*p.z);
  vec3 band=texture2D(uRock,beds*.153).rgb;
  float grain=dot(rock,vec3(.27,.55,.18))-(sand?.575:.49);
  float frost=dot(fleck,vec3(.24,.55,.21))-.485;
  float weather=band.g-.486;
  float groove=smoothstep(.079,.28,-grain-.54*frost);
  float amp=cut?.45:shell?.96:core?1.47:sand?1.66:1.16;
  vec3 tone=vec3(1.)+amp*(grain*1.35+frost*.63+weather*.66-.26*groove);
  // 风化从石料本身的孔隙向外过渡。浅色包面减少颗粒的反差，砂地保留微小高光。
  vec3 patina=vec3(.22,.05,-.17)*(weather+.6*grain);
  float baseDust=exp(-abs(p.y-.21)*2.4);
  if(shell)body=mix(body,vec3(.79,.706,.587),.14);
  diffuseColor.rgb=body*max(vec3(.08),tone+patina)*mix(vec3(1.),vec3(.86,.78,.67),baseDust*.57);
  vec3 faceNormal=cross(dFdx(-vViewPosition),dFdy(-vViewPosition));
  vec3 facet=faceNormal*inversesqrt(max(1.e-22,dot(faceNormal,faceNormal)));
  if(dot(normal,facet)>.0)normal=normalize(mix(normal,facet,shell?.69:core?.91:.32));
  vec2 perturb=(bump+.56*tooth)*amp*(shell?.96:core?1.97:1.67);
  vec3 relief=mat3(viewMatrix)*(basis[0]*perturb.x+basis[1]*perturb.y);
  normal=normalize(normal+relief-normal*dot(normal,relief));
  roughnessFactor=clamp((sand?.85:core?.86:shell?.56:.74)-grain*.64+.11*groove,.32,.99);
  if(plinth){
    float brushed=texture2D(uRock,st*vec2(.09,2.8)).g-.48;
    diffuseColor.rgb=body*(.73+.74*brushed);
    normal=normalize(normal-.87*relief);
    roughnessFactor=clamp(.45+brushed,.29,.7);
  }
  // 四周的土色漫反射在基脚附近衰减，院墙和遮蔽处以实际深度另外计算接触阴影。
  if(!plinth&&!cut){
    float side=max(abs(p.x),abs(p.z));
    float foot=exp(-max(side-4.283,0.)*8.)*exp(-max(0.,p.y-.206)*6.3);
    float wall=exp(-abs(side-4.83)*14.)*float(p.x<4.8||abs(p.z)>1.26)*exp(-max(p.y-.12,0.)*11.);
    float court=exp(-length((p.xz-vec2(5.33,0.))*vec2(1.,.86))*.82)*exp(-max(0.,p.y-.23)*4.);
    diffuseColor.rgb*=1.-clamp(foot*.42+wall*.33+court*.36,0.,.65);
  }
`;
const evening=/* glsl */`
  if(cut){
    float ink=smoothstep(.43,.87,body.r);
    outgoingLight*=mix(vec3(1.),mix(vec3(.62,.67,.81),vec3(1.23,.85,.56),ink),uDusk);
  }else{
    // 暮色直接调制明暗两部分。斜射光由真实面法线和阴影贴图决定，不给轮廓描边。
    vec3 sky=reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular;
    vec3 beam=reflectedLight.directDiffuse+reflectedLight.directSpecular;
    float travel=length(p.xz-vec2(5.7,.2))*.72+abs(p.y-.38)*.43;
    float sunset=smoothstep(travel,travel+2.,uWave*13.);
    vec3 d=p-vec3(5.48,.48,-.06);
    float pool=exp(-dot(d,d)*1.41)*sunset;
    float level=smoothstep(-.62,5.6,p.y);
    float sunlit=smoothstep(.0,.83,dot(normal,mat3(viewMatrix)*normalize(vec3(-14.,8.,7.))));
    float bounce=exp(-max(.0,p.y-.22)*.87);
    vec3 reflected=diffuseColor.rgb*vec3(.097,.066,.041)*bounce*max(.0,1.-vBedNormal.y);
    // 桌面与反光板提供宽而微弱的镜面高光，磨亮的嵌条比石灰岩更容易反光。
    vec3 refl=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
    float sideCard=exp(-5.*pow(abs(refl.x+.7),2.)-10.*pow(abs(refl.y-.42),2.));
    float topCard=pow(max(0.,refl.y),6.);
    vec3 gloss=vec3(1.,.89,.72)*(sideCard+.27*topCard)*(plinth?.17:.046)*(1.08-roughnessFactor);
    // 东侧低矮建筑由一块窄反光板补光，石面粗糙度控制亮度。
    vec3 fill=p-vec3(6.75,1.6,3.13);
    vec3 east=diffuseColor.rgb*vec3(.65,.49,.29)*exp(-dot(fill,fill)*.14)*max(0.,vBedNormal.y+.22);
    vec3 day=sky+beam+reflected+gloss+east;
    vec3 ambient=sky*vec3(.45,.55,.64)+beam*vec3(.064,.093,.145);
    vec3 lastSun=beam*vec3(1.34,.76,.36)*(.21+1.36*level)*(.19+.81*sunlit);
    vec3 dusk=ambient+gloss*.53+sunset*east*.73+sunset*(lastSun+reflected*.65)+pool*(diffuseColor.rgb*vec3(.84,.419,.158));
    outgoingLight=mix(day,dusk,uDusk);
    // 高光用平缓的肩部收束，亮部石纹不截白。
    if(uKind==5.){
      // 在实景沙床边缘收暗并羽化，转动机位不会露出一圈齐整的模型截面。
      float r=length(p.xz-vec2(1.,0.));
      float edge=smoothstep(7.9,14.6,r);
      outgoingLight*=mix(1.,.16,edge);
      diffuseColor.a*=1.-edge;
    }
    vec3 exposed=clamp(outgoingLight,vec3(0.),vec3(12.))*1.12;
    outgoingLight=exposed*(1.+exposed*.145)/(1.+exposed*.73);
  }
`;

// 展台下的漫射投影随底座轮廓变软，避免低角度灯光在透明画布边缘被截断。
export function pedestalShadow(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{uTable:{value:null},uDusk:{value:0}},
    vertexShader:`varying vec2 floorXY;
      void main(){
        floorXY=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 floorXY;
      uniform sampler2D uTable;
      uniform float uDusk;
      void main(){
        vec2 q=abs(floorXY-vec2(1.11,.07))-vec2(6.98,5.63);
        float d=length(max(q,vec2(0.)))+min(max(q.x,q.y),0.)-.16;
        float shadow=.57*(1.-smoothstep(-.26,.56,d))+.35*(1.-smoothstep(-.35,2.1,d));
        float fibre=texture2D(uTable,floorXY*vec2(.073,.75)).g;
        float grain=texture2D(uTable,floorXY*.26).r;
        float light=exp(-length(floorXY-vec2(-5.,-3.2))*.165);
        vec3 charcoal=vec3(.008,.011,.013)+vec3(.089,.064,.036)*light;
        vec3 top=charcoal*(.18+fibre+.68*grain)*(1.-shadow)*(1.-.43*uDusk);
        gl_FragColor=vec4(top,1.-smoothstep(-.15,1.42,d));
      }`
  });
}

// 使用同一个已编译着色器，各类石材只替换参数。切走时纹理与离屏缓冲随展品一起释放。
export function createLimestone(renderer,root,mode,sources,ground){
  const maps=stoneMaps(sources),dusk={value:0},wave={value:0};
  ground.uniforms.uTable.value=maps[0];ground.uniforms.uDusk=dusk;
  for(const mesh of root.children){
    const m=mesh.material,k=mesh.userData.stonework;
    const kind=mode==='section'?6:k==='casing'?1:k==='core'?2:mesh.userData.layer===0?3:mesh.userData.layer===4?5:4;
    if(kind===5){m.transparent=true;m.forceSinglePass=true}
    m.customProgramCacheKey=()=> 'khufu-stone-v2';
    m.onBeforeCompile=s=>{
      // 磨边常常窄于一个屏幕像素。用被覆盖采样点插值，避免像素中心落在面外造成色值外推和亮斑。
      for(const stage of ['vertex','fragment']){
        const name='color_pars_'+stage;
        s[stage+'Shader']=s[stage+'Shader'].replace('#include <'+name+'>',
          T.ShaderChunk[name].replaceAll('varying ','centroid varying '));
      }
      Object.assign(s.uniforms,{uRock:{value:maps[0]},uRidge:{value:maps[1]},uSand:{value:maps[2]},uRipple:{value:maps[3]},uDusk:dusk,uWave:wave,uKind:{value:kind}});
      s.vertexShader='varying vec3 vStonePosition; varying vec3 vBedNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvStonePosition=position;vBedNormal=normal;');
      s.fragmentShader=header+s.fragmentShader.replace('#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n'+mineral).replace('#include <opaque_fragment>',evening+'\n#include <opaque_fragment>');
    };
  }
  const contact=createContact(renderer,root.children.some(m=>m.userData.layer===4));
  return {
    setLight(t,u){dusk.value=t;wave.value=u},
    draw(scene,camera,target,close){
      contact.draw(scene,camera,camera.position.distanceTo(target),close,mode==='section'?0:dusk.value);
    },
    dispose(){ground.uniforms.uTable.value=null;maps.forEach(tex=>tex.dispose());contact.dispose()}
  };
}

// 将透视或正交深度还原为相机空间距离，按实际尺度采样局部遮蔽和焦外弥散。
function createContact(renderer,landscape){
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType);
  const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,type,samples:Math.min(4,renderer.capabilities.maxSamples)});
  const size=new T.Vector2(),px=new T.Vector2();
  const uniforms={uImage:{value:target.texture},uDepth:{value:depth},uPixel:{value:px},uUnit:{value:1},uRange:{value:1},
    uNear:{value:0},uFeather:{value:landscape?1:0},uFocus:{value:0},uSoftness:{value:0},uSpan:{value:1}};
  const pass=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,transparent:true,premultipliedAlpha:true,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:/* glsl */`
      varying vec2 vUv;
      uniform vec2 uPixel;
      uniform float uFeather,uNear,uRange,uUnit,uFocus,uSoftness,uSpan;
      uniform sampler2D uImage,uDepth;
      float distanceAt(vec2 uv){
        float z=texture2D(uDepth,uv).r;
        return uNear>0. ? (uNear*uRange)/(uRange-z*(uRange-uNear)) : z*uRange;
      }
      float sampleSlope(vec2 uv,float z,float r){
        float h=z-distanceAt(uv);
        return h*inversesqrt(h*h+r*r+.0000001)*(1.-smoothstep(.18,1.4,abs(h)));
      }
      void main(){
        vec4 image=texture2D(uImage,vUv);
        float z=distanceAt(vUv);
        if(z<uRange*.999 && image.a>.1){
          float occlusion=0.;
          vec2 d=vec2(1.,0.);
          float unit=uUnit*(uNear>0.?z:1.);float radius=max(unit*1.7,.007);
          for(int i=0;i<12;i++){
            vec2 stepUV=d*uPixel*floor(radius/unit+.5);
            float horizon=sampleSlope(vUv+stepUV,z,radius)+sampleSlope(vUv-stepUV,z,radius);
            occlusion+=clamp(horizon-.061,0.,1.);
            d=mat2(.36236,.93204,-.93204,.36236)*d;
            radius*=1.29;
          }
          // 只柔化远离焦平面的石料，取样位置随模型深度变化。
          float coc=uSoftness*smoothstep(.16,1.2,abs(z-uFocus)/uSpan);
          if(coc>.28){
            vec4 sum=image*2.;
            vec2 offset=vec2(.96,.28);
            for(int i=0;i<13;i++){
              vec2 pos=vUv+uPixel*coc*offset*sqrt((float(i)+.5)/13.);
              sum+=texture2D(uImage,pos);
              offset=mat2(-.73737,.67549,-.67549,-.73737)*offset;
            }
            image.rgb=mix(image.rgb,sum.rgb*image.a/max(sum.a,.001),smoothstep(.28,.84,coc));
          }
          image.rgb*=exp(-occlusion*.174);
        }
        // 线性缓冲中颜色已经乘过透明度。先还原再做显示转换，暗桌面边缘不会出现灰圈。
        gl_FragColor=vec4(image.rgb/max(image.a,.0001),image.a);
        #include <colorspace_fragment>
        vec2 edge=abs(vUv*2.-1.);
        float fade=1.-smoothstep(.81,1.,edge.x);
        fade*=1.-smoothstep(.86,1.,edge.y);
        fade*=1.-smoothstep(.91,1.28,length(edge));
        gl_FragColor.rgb*=image.a;
        gl_FragColor*=mix(1.,fade,uFeather);
      }`
  });
  const full=new T.Mesh(new T.PlaneGeometry(2,2),pass),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  full.frustumCulled=false;
  return {
    draw(scene,camera,distance,close,light){
      renderer.getDrawingBufferSize(size);
      target.setSize(size.x,size.y);px.set(1/size.x,1/size.y);
      uniforms.uFeather.value=landscape&&!close?1-T.MathUtils.smoothstep(camera.zoom,1.18,1.55):0;
      // 剖面、俯视及放大观察时保持读图清晰。近景把焦平面对到标记的实际深度。
      const strength=(camera.isPerspectiveCamera?.61+.39*light:0)*(1-T.MathUtils.smoothstep(camera.matrixWorld.elements[9],.74,.96))*
        (1-T.MathUtils.smoothstep(camera.zoom,1.06,1.8));
      uniforms.uFocus.value=distance-(close?0:2.65);
      uniforms.uSpan.value=close?1.28:landscape?6.6:4.26;
      uniforms.uSoftness.value=Math.min(7.5,size.y*.0086)*strength;
      uniforms.uNear.value=camera.isPerspectiveCamera?camera.near:0;
      uniforms.uRange.value=camera.isPerspectiveCamera?camera.far:camera.far-camera.near;
      uniforms.uUnit.value=(camera.isPerspectiveCamera?2*Math.tan(camera.fov*Math.PI/360):camera.top-camera.bottom)/(camera.zoom*size.y);
      renderer.setRenderTarget(target);renderer.render(scene,camera);
      renderer.setRenderTarget(null);renderer.render(full,cam);
    },
    dispose(){full.geometry.dispose();pass.dispose();target.dispose()}
  };
}
