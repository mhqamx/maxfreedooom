import * as T from 'three';
import { OrbitControls } from 'controls';
import { studyModel } from 'models';
import { createLimestone, pedestalShadow, loadStone } from 'khufu-light';

// 在线版仅当前雕像需要网格。离线单文件使用相同的解码逻辑，省去网络依赖。
async function readMesh(id,signal){
  const embedded=document.getElementById('mesh-'+id);
  if(embedded){
    const raw=atob(embedded.textContent),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    return bytes;
  }
  const response=await fetch(`./${id}.bin`,{signal});
  if(!response.ok)throw new Error('未获取雕像网格');
  return new Uint8Array(await response.arrayBuffer());
}

function prepare(){
  const host=$('#viewer'),scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,7,-7,.1,130);
  // 控制器仍用同一组转轴、缩放和标注。吉萨实景用长焦透视，俯视和剖面回到正交读图。
  const lens=new T.PerspectiveCamera(25,1,.5,95);
  let camera=cam,photographic=false,landscape=false;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const canvas=renderer.domElement,orbit=new OrbitControls(cam,canvas);
  orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=3.5;orbit.maxPolarAngle=Math.PI*.494;orbit.minPolarAngle=.005;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','拖动模型查看各面，用加减键或滚轮缩放');
  const key=new T.DirectionalLight(0xffebc6,2.25);key.position.set(-10,17,11);
  key.castShadow=true;
  Object.assign(key.shadow.camera,{left:-10,right:10,top:13,bottom:-9,near:.5,far:53});
  key.shadow.camera.updateProjectionMatrix();key.shadow.mapSize.setScalar(innerWidth<670?1024:2048);
  key.shadow.bias=-.00018;key.shadow.normalBias=.014;
  const rim=new T.DirectionalLight(0x9acfea,1.2);rim.position.set(5,6,-9);
  const sky=new T.HemisphereLight(0xd5e6fa,0x786043,1.13);
  // 短距离布光形成真实的照度衰减，灯锥边缘落在沙盘上，避免整面石墙亮度一致。
  const softbox=new T.SpotLight(0xffe2b9,715,0,.69,.94,2);
  softbox.position.set(-9.6,7.8,5.5);softbox.target.position.set(.65,2.45,2.42);
  softbox.castShadow=true;softbox.shadow.mapSize.copy(key.shadow.mapSize);
  softbox.shadow.camera.near=2;softbox.shadow.camera.far=35;
  softbox.shadow.normalBias=.004;softbox.shadow.bias=-.000041;
  scene.add(sky,key,rim,softbox,softbox.target);
  let finish,animation=0,lightMix=0,litArea=1;
  function relight(){
    if(!finish)return;
    cancelAnimationFrame(animation);
    const start=performance.now(),before=lightMix,area=litArea,to=Number(gallery.dusk);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function tick(now){
      const f=still?1:Math.min(1,(now-start)/(to?1450:440));
      lightMix=T.MathUtils.lerp(before,to,T.MathUtils.smoothstep(f,0,to?.27:1));
      if(to)litArea=T.MathUtils.lerp(area,1,T.MathUtils.smoothstep(f,.12,.98));
      else if(f===1)litArea=0;
      finish.setLight(lightMix,litArea);
      requestDraw();
      if(f<1)animation=requestAnimationFrame(tick);
    }
    tick(start);
  }
  function lighting(id,mode,sources){
    const pyramid=id==='khufu',facade=pyramid&&mode!=='section';
    photographic=facade;
    landscape=facade&&!gallery.plinth;
    ground.visible=!landscape;
    // 吉萨展台的灯位固定，转动和变焦只更新视图，复用这次装配的投影。
    renderer.shadowMap.autoUpdate=!pyramid;renderer.shadowMap.needsUpdate=true;
    ground.material=facade?softShadow:castShadow;
    softbox.visible=facade;key.visible=!facade;
    sky.intensity=facade?.43:1.13;
    rim.intensity=facade?.55:1.2;
    rim.color.setHex(facade?0xb5cfef:0x9acfea);
    if(pyramid){
      finish=createLimestone(renderer,item.root,mode,sources,softShadow);
      litArea=lightMix=Number(gallery.dusk);finish.setLight(lightMix,litArea);
    }
  }
  const softShadow=pedestalShadow(),castShadow=new T.ShadowMaterial({opacity:.18});
  const ground=new T.Mesh(new T.PlaneGeometry(38,38),castShadow);
  ground.rotation.x=-Math.PI/2;ground.position.y=-.59;ground.receiveShadow=true;scene.add(ground);
  let item,request,aspect=1,busy=false,frame=0,pins=[],observations,hw=0,hh=0;
  const helper=new T.Vector3(),center=new T.Vector3();
  // 各展品的三处标注分别指定引线方向和近景视野半高。取景尺寸与模型用相同单位。
  const shots={
    khufu:[[-99,51,1.52],[-116,-80,1.36],[96,-42,1.5]],
    section:[[-109,10,1.14],[96,-12,1.13],[-98,-88,1.57]],
    gardens:[[-85,32,1.87],[108,-28,2.15],[101,46,1.81]],
    artemis:[[-75,36,2.1],[89,-32,1.92],[-90,-62,2.36]],
    zeus:[[-83,30,2.57],[148,-47,1.65],[-117,-46,1.34]],
    mausoleum:[[-107,44,1.73],[105,-21,1.69],[98,-32,1.31]],
    rhodes:[[-108,32,1.85],[118,-33,2.26],[122,-49,1.65]],
    pharos:[[-98,24,2.11],[108,-32,2.09],[93,-38,1.65]]
  };
  function placeLabels(){
    const w=host.clientWidth,h=host.clientHeight,placed=[];
    const ratio=T.MathUtils.clamp(Math.min(w/650,h/445),.53,1.25);
    pins.forEach(({btn,lead},i)=>{
      const [dx,dy]=observations[i],portrait=i===gallery.portrait;
      // 引线落在发冠外沿，留出眉眼和嘴部。在缩放后的局部视野只标当前构件。
      helper.copy(item.points[i]);
      if(portrait){helper.x+=.36;helper.y+=.25}
      const p=helper.project(camera);
      const hidden=gallery.point>=0&&i!==gallery.point||Math.abs(p.x)>1||Math.abs(p.y)>1;
      btn.hidden=hidden;lead.style.display=hidden?'none':'';
      if(hidden)return;
      const x=(p.x+1)*.5*w+host.offsetLeft,y=(1-p.y)*.5*h+host.offsetTop;
      let tx=T.MathUtils.clamp(x+dx*ratio,23,w-23),ty=T.MathUtils.clamp(y+dy*ratio,host.offsetTop+23,host.offsetTop+h-23);
      // 旋转时若编号靠近，沿纵向寻找空位，始终保留 44 像素触控区。
      const free=t=>placed.every(([a,b])=>Math.abs(tx-a)>=45||Math.abs(t-b)>=45);
      for(const shift of [0,-46,46,-92,92]){
        const t=ty+shift;
        if(t>=host.offsetTop+23&&t<=host.offsetTop+h-23&&free(t)){ty=t;break}
      }
      placed.push([tx,ty]);
      btn.style.left=tx+'px';btn.style.top=ty+'px';
      lead.firstElementChild.setAttribute('d',`M${x} ${y}L${tx-(tx-x)*.32} ${ty}H${tx}`);
      lead.lastElementChild.setAttribute('cx',x);
      lead.lastElementChild.setAttribute('cy',y);
    });
  }
  function requestDraw(){
    if(!frame&&!busy&&item)frame=requestAnimationFrame(()=>{
      frame=0;
      // 人物近景剖去两侧柱列，绕到背后时移开宝座靠背，避免镜头被遮住。
      if(exhibits[gallery.index].id==='zeus'){
        const close=gallery.point===1||gallery.point===2;
        const behind=(cam.position.z-orbit.target.z)<2;
        for(const part of item.root.children){
          if(!part.userData.statue)part.visible=!close||(part.userData.layer===2&&!behind);
        }
      }
      camera=cam;
      if(photographic&&$('#above').getAttribute('aria-pressed')!=='true'){
        lens.position.copy(cam.position);lens.quaternion.copy(cam.quaternion);
        lens.aspect=aspect;lens.zoom=cam.zoom;
        lens.fov=2*Math.atan(cam.top/cam.position.distanceTo(orbit.target))*180/Math.PI;
        lens.updateProjectionMatrix();lens.updateMatrixWorld();
        camera=lens;
      }
      if(finish)finish.draw(scene,camera,orbit.target,gallery.point>=0);
      else renderer.render(scene,cam);
      placeLabels();
    });
  }
  function fit(){
    // 只调投影范围，切换资料页或横竖屏时保留镜头朝向、所选构件和滚轮缩放。
    const half=Math.max(hh,hw/aspect);
    Object.assign(cam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
    cam.updateProjectionMatrix();orbit.update();requestDraw();
  }
  function pose(top=false){
    const i=gallery.point,portrait=i>=0&&i===gallery.portrait;
    const [angle,elevation]=portrait?[.22,.04]:item.pose;
    const close=observations===shots.khufu&&i>=0;
    // 低机位看退台的高低差，院落改用高机位看清柱廊和铺地。
    const el=top?Math.PI*.5-.006:close?[.29,.38,.47][i]:landscape?.188:photographic?.315:elevation;
    const a=top?0:photographic&&!close?(landscape?.684:.62):angle;
    orbit.target.copy(i<0?center:item.points[i]);
    const distance=close?9.5:landscape?25:photographic?32:30;
    cam.position.set(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(distance).add(orbit.target);
    cam.zoom=1;cam.lookAt(orbit.target);cam.updateMatrixWorld();
    if(i>=0){
      hh=observations[i][2];hw=hh*.9;
    }else if(landscape&&!top){
      // 砂地向画外延伸，留出主塔两侧和头顶的呼吸空间。
      hw=8.10;hh=5.64;
    }else{
      // 用真实顶点计算全景取景，避开方锥与高塔外接盒的空角。
      hw=hh=0;
      for(const mesh of item.root.children){
        if(mesh.userData.layer===4)continue;
        const p=mesh.geometry.attributes.position;
        for(let j=0;j<p.count;j++){
          helper.fromBufferAttribute(p,j).applyMatrix4(cam.matrixWorldInverse);
          const k=photographic&&!top?distance/(-helper.z):1;
          hw=Math.max(hw,Math.abs(helper.x)*k);hh=Math.max(hh,Math.abs(helper.y)*k);
        }
      }
      hw*=photographic?1.054:1.105;hh*=1.09;
    }
    fit();$('#above').setAttribute('aria-pressed',top);
  }
  async function load(id,mode='outside',keepPoint=null){
    // 快速翻页时撤销上一页的网络和待绘制帧，旧结果不能盖住新展品。
    request?.abort();
    request=new AbortController();
    const {signal}=request;
    cancelAnimationFrame(frame);frame=0;
    busy=true;
    if(item){
      cancelAnimationFrame(animation);finish?.dispose();finish=null;
      scene.remove(item.root);
      for(const m of item.root.children){m.geometry.dispose();m.material.dispose()}
      item=null;
    }
    setStage('loading');
    try{
      const bytes=gallery.portrait>=0?await readMesh(id,signal):null;
      const sources=id==='khufu'&&mode!=='section'?await loadStone():null;
      if(signal.aborted)return;
      item=studyModel(id,mode,bytes,!gallery.plinth&&id==='khufu'&&mode!=='section');
      lighting(id,mode,sources);
    }catch(error){
      if(!signal.aborted){
        console.warn('展品加载失败',error);
        setStage('missing');
      }
      return;
    }
    ground.position.y=mode==='section'?-1.835:-.59;scene.add(item.root);
    observations=shots[mode==='section'?mode:id];
    const lines=$$('#markers g');
    pins=$$('.pin').map((btn,i)=>({btn,lead:lines[i]}));
    const bounds=new T.Box3();
    for(const part of item.root.children)if(part.userData.layer!==4)bounds.expandByObject(part);
    bounds.getCenter(center);
    center.y-=(mode==='section'?.014:id==='khufu'?.202:.07)*(bounds.max.y-bounds.min.y);
    if(mode==='section')center.x=0;
    if(landscape)center.set(.79,1.69,0);
    // 读取完成后再应用地址里的肖像视角，兼容直接访问和浏览器前进后退。
    setStage('ready');
    updatePoint(keepPoint??(gallery.portrait>=0&&location.hash==='#'+id+'/portrait'?gallery.portrait:-1));
    resize();busy=false;
    if(keepPoint!==null)fit();
    else pose();
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!h||!w)return;
    aspect=w/h;renderer.setSize(w,h,false);
    if(item)fit();
  }
  function reset(top=false){updatePoint(-1);pose(top);syncPortraitAddress()}
  orbit.addEventListener('change',requestDraw);orbit.addEventListener('start',()=>$('#above').setAttribute('aria-pressed','false'));
  canvas.addEventListener('keydown',e=>{
    if(!['+','=','-','Home'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home')return reset();
    cam.zoom=T.MathUtils.clamp(cam.zoom*(e.key==='-'?.86:1.16),orbit.minZoom,orbit.maxZoom);cam.updateProjectionMatrix();requestDraw();
  });
  $('#above').onclick=()=>reset($('#above').getAttribute('aria-pressed')!=='true');
  $('#reset').onclick=()=>reset();
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();request?.abort();message()});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  resize();new ResizeObserver(resize).observe(host);
  return {load,relight,select:()=>pose()};
}
try{
  gallery.model=prepare();
  gallery.model.load(exhibits[gallery.index].id,gallery.mode);
}catch(e){console.warn('三维展示不可用',e);message()}
