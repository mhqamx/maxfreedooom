import * as THREE from 'three';

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => { const t=clamp(value); return t*t*(3-2*t); };
const ease = value => { const t=clamp(value); return t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2; };

export function createPortal({scene,camera,controls,renderer,bloom,doors,studioDoors,noiseDoors,wondersDoors,antikytheraDoors,blockers,reducedMotion,resetView}) {
  const canvas=renderer.domElement;
  const wash=document.querySelector('#entry-wash');
  const status=document.querySelector('#entry-status');
  const portals=[
    { id:'shop', name:'videoPick', link:document.querySelector('#enter-site'), label:document.querySelector('#door-label'), doors,
      center:new THREE.Vector3(0,1.95,3.85), halfWidth:1.4, bottom:.55, top:3.28, slide:1.18 },
    { id:'studio', name:'二楼个人工作室', link:document.querySelector('#enter-studio'), label:document.querySelector('#studio-label'), doors:studioDoors,
      center:new THREE.Vector3(.35,5.25,4.02), halfWidth:1.05, bottom:4.2, top:6.3, slide:.83 },
    { id:'noise', name:'三楼噪音乐园', link:document.querySelector('#enter-noise'), label:document.querySelector('#noise-label'), doors:noiseDoors,
      center:new THREE.Vector3(.35,8.55,4.05), halfWidth:1.2, bottom:7.43, top:9.65, slide:1.04 },
    { id:'wonders', name:'四楼七迹复原馆', link:document.querySelector('#enter-wonders'), label:document.querySelector('#wonders-label'), doors:wondersDoors,
      center:new THREE.Vector3(.35,11.7,3.72), halfWidth:1.08, bottom:10.61, top:12.79, slide:1.07 },
    { id:'antikythera', name:'五楼安提基特拉', link:document.querySelector('#enter-antikythera'), label:document.querySelector('#antikythera-label'), doors:antikytheraDoors,
      center:new THREE.Vector3(.35,15.16,3.55), halfWidth:1.08, bottom:14.07, top:16.25, slide:1.07 },
  ].filter(p=>p.link&&p.label&&p.doors);
  portals.forEach(p=>{
    p.plane=new THREE.Plane(new THREE.Vector3(0,0,1),-p.center.z);
    p.light=new THREE.PointLight('#ffdda8',0,6,2);
    p.light.position.copy(p.center).add(new THREE.Vector3(0,.2,.3));scene.add(p.light);
  });
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),hitPoint=new THREE.Vector3(),projected=new THREE.Vector3();
  let active=null,navigated=false,started=0,path,fromTarget,fromFov;
  let gesture=null,hovered=null,lastLabelUpdate=0,labelDirty=true;
  const pointers=new Set();
  let baseExposure=renderer.toneMappingExposure,baseBloom=bloom.strength;

  function clearHover(){hovered=null;canvas.style.cursor='';portals.forEach(p=>p.label.classList.remove('is-hovered'));}
  function canSee(p,ray,distance){
    // 总览及其他建筑收起店铺热点，防止点穿前景误进楼层。
    if(document.body.dataset.view!=='shop'||camera.position.z<=p.center.z+.05)return false;
    return !blockers.some(box=>ray.intersectBox(box,hitPoint)&&ray.origin.distanceTo(hitPoint)<distance-.06);
  }
  function portalAt(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    pointer.set((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1);
    raycaster.setFromCamera(pointer,camera);
    return portals.find(p=>{
      const point=raycaster.ray.intersectPlane(p.plane,new THREE.Vector3());
      return point&&Math.abs(point.x-p.center.x)<p.halfWidth&&point.y>p.bottom&&point.y<p.top&&canSee(p,raycaster.ray,raycaster.ray.origin.distanceTo(point));
    })||null;
  }
  function updateLabels(){
    camera.updateMatrixWorld();const rect=canvas.getBoundingClientRect();
    const labels = [];
    // Projected door labels must not cover the always-available floor navigation.
    const reserved=[...document.querySelectorAll('.caption,.floor-picker,header>*,.weather,.controls,.views')].map(el=>el.getBoundingClientRect());
    for(const p of portals){
      if(active){p.label.hidden=true;continue;}
      projected.copy(p.center).project(camera);
      raycaster.setFromCamera(new THREE.Vector2(projected.x,projected.y),camera);
      const x=rect.left+(projected.x*.5+.5)*rect.width,y=rect.top+(-projected.y*.5+.5)*rect.height;
      // 窄屏使用紧凑楼层号，按缩短后的宽度判断，避免店面靠左时丢掉入口。
      const margin = 30;
      const visible=projected.z>-1&&projected.z<1&&x>margin&&x<innerWidth-margin&&y>32&&y<innerHeight-42&&canSee(p,raycaster.ray,camera.position.distanceTo(p.center));
      p.label.hidden=!visible;
      if(visible){
        p.label.style.left=`${x}px`;p.label.style.top=`${y}px`;
        const r=p.label.getBoundingClientRect();
        if(reserved.some(b=>r.left<b.right+6&&r.right>b.left-6&&r.top<b.bottom+6&&r.bottom>b.top-6))p.label.hidden=true;
        else labels.push(r);
      }
    }
    // 缩远看聚变站时，门牌一旦重叠就收起，左侧楼层入口仍可用。
    if (labels.some((a,i) => labels.slice(i+1).some(b =>
      a.left < b.right && a.right > b.left && a.top < b.bottom+2 && a.bottom > b.top-2
    ))) portals.forEach(p => { p.label.hidden = true; });
  }
  function restore(){
    active=null;navigated=false;gesture=null;pointers.clear();clearHover();
    portals.forEach(p=>{p.doors.forEach(door=>door.position.x=door.userData.restX);p.label.disabled=false;p.link.removeAttribute('aria-disabled');p.light.intensity=0;});
    document.body.classList.remove('entering');delete document.body.dataset.entry;delete document.body.dataset.portal;
    document.querySelectorAll('.controls button,.controls input,.room-toggle').forEach(el=>el.disabled=false);
    wash.style.opacity='0';status.textContent='';
    controls.enabled=true;controls.autoRotate=false;document.querySelector('#orbit').setAttribute('aria-pressed','false');
    bloom.strength=baseBloom;renderer.toneMappingExposure=baseExposure;
    camera.fov=39;camera.updateProjectionMatrix();resetView();labelDirty=true;
  }
  function enter(p,event){
    if(event&&(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button>0))return;
    event?.preventDefault();if(active)return;
    baseExposure=renderer.toneMappingExposure;baseBloom=bloom.strength;
    active=p;started=performance.now();clearHover();
    controls.autoRotate=false;controls.enabled=false;
    document.querySelector('#orbit').setAttribute('aria-pressed','false');
    document.body.classList.add('entering');document.body.dataset.entry='opening';document.body.dataset.portal=p.id;
    document.querySelectorAll('.controls button,.controls input,.room-toggle').forEach(el=>el.disabled=true);
    portals.forEach(item=>{item.label.hidden=true;item.label.disabled=true;item.link.setAttribute('aria-disabled','true');});
    status.textContent=`门户正在打开，即将进入${p.name}。`;
    fromTarget=controls.target.clone();fromFov=camera.fov;
    const start=camera.position.clone();
    // 从楼后点导航时先越过五层屋顶，再从正面接近门扇。
    const behind=start.z<5;
    const turn=behind ? new THREE.Vector3(start.x,Math.max(31,start.y),start.z)
      : new THREE.Vector3(start.x*.4,Math.max(p.center.y+3,start.y*.6),Math.max(12,start.z*.7));
    const approach=new THREE.Vector3(p.center.x,behind ? 30 : p.center.y+.5,behind ? 23 : 10);
    path=new THREE.CubicBezierCurve3(start,turn,approach,new THREE.Vector3(p.center.x,p.center.y-.1,p.center.z-.7));
    fetch(p.link.href,{cache:'force-cache'}).catch(()=>{});
  }
  function navigate(){
    if(navigated)return;navigated=true;document.body.dataset.entry='navigating';
    try{sessionStorage.setItem('night-store-arrival',String(Date.now()));}catch{}
    location.assign(active.link.href);
  }
  portals.forEach(p=>{p.link.addEventListener('click',event=>enter(p,event));p.label.addEventListener('click',event=>enter(p,event));});
  canvas.addEventListener('pointerdown',event=>{
    if(active||event.button!==0)return;pointers.add(event.pointerId);
    if(pointers.size>1){gesture=null;return;}
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false,portal:portalAt(event.clientX,event.clientY)};
  });
  canvas.addEventListener('pointermove',event=>{
    if(active)return;if(gesture&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7)gesture.moved=true;
    if(pointers.size||event.pointerType==='touch'){clearHover();return;}
    hovered=portalAt(event.clientX,event.clientY);canvas.style.cursor=hovered?'pointer':'';
    portals.forEach(p=>p.label.classList.toggle('is-hovered',hovered===p));
  });
  canvas.addEventListener('pointerup',event=>{
    const target=gesture?.portal;
    const click=gesture&&event.pointerId===gesture.id&&!gesture.moved&&target&&pointers.size===1&&portalAt(event.clientX,event.clientY)===target;
    pointers.delete(event.pointerId);gesture=null;if(click)enter(target,event);
  });
  canvas.addEventListener('pointercancel',event=>{pointers.delete(event.pointerId);gesture=null;clearHover();});
  canvas.addEventListener('pointerleave',clearHover);
  // 天气面板会独立展开，固定镜头下也要重算被遮住的门牌。
  document.querySelector('.weather details').addEventListener('toggle',()=>{labelDirty=true;});
  controls.addEventListener('change',()=>{labelDirty=true;});
  addEventListener('resize',()=>{labelDirty=true;});
  addEventListener('pageshow',event=>{if(event.persisted)restore();});
  addEventListener('keydown',event=>{if(active&&event.key==='Escape'&&!navigated)restore();});
  return {
    get active(){return !!active;},
    update(now){
      if(!active){
        if(labelDirty&&now-lastLabelUpdate>60){updateLabels();labelDirty=false;lastLabelUpdate=now;}
        portals.forEach(p=>p.light.intensity=THREE.MathUtils.lerp(p.light.intensity,hovered===p?11:2,.08));return;
      }
      const p=clamp((now-started)/(reducedMotion?220:2800));
      const opening=reducedMotion?1:smooth((p-.12)/.42);
      active.doors.forEach(door=>door.position.x=door.userData.restX+(door.userData.slideDirection??Math.sign(door.userData.restX))*active.slide*opening);
      if(!reducedMotion){
        camera.position.copy(path.getPoint(ease(p)));
        camera.lookAt(fromTarget.clone().lerp(new THREE.Vector3(active.center.x,active.center.y-.1,1),smooth(p/.82)));
        camera.fov=THREE.MathUtils.lerp(fromFov,46,smooth(p));camera.updateProjectionMatrix();
        active.light.intensity=2+opening*12;bloom.strength=baseBloom-smooth((p-.45)/.55)*.12;
        renderer.toneMappingExposure=baseExposure-smooth((p-.55)/.45)*.22;
      }
      wash.style.opacity=String(reducedMotion?p:smooth((p-.71)/.27));if(p>=1)navigate();
    }
  };
}
