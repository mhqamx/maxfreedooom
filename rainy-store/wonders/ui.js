// 与楼下共用进门渐变，直接打开和后退时不重复播放。
try{
  const arrival=Number(sessionStorage.getItem('night-store-arrival'));
  sessionStorage.removeItem('night-store-arrival');
  if(Date.now()-arrival<15000)document.documentElement.dataset.nightArrival='true';
}catch{}
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],num=n=>String(n).padStart(2,'0');
const outlines=[
'M4 42 32 7 60 42ZM32 7 39 42M17 26H35M11 34H37M48 39 54 39',
'M5 42V31H59V42M12 31V21H52V31M21 21V12H43V21M24 12V4m-5 5 5-5 5 5m10 3V3m-5 5 5-5 5 5M14 42v-7h6v7m9 0v-7h6v7m9 0v-7h6v7M9 30V16m-6 5 6-6 6 6m40 9V16m-6 4 6-5 6 5M19 24h5m5 0h5m5 0h5',
'M5 42h54M8 38h48M6 16 32 4 58 16ZM9 20H55M13 21V37M19 21V37M25 21V37M31 21V37M37 21V37M43 21V37M50 21V37M28 12H36',
'M12 41V10h6m24 0h6V41M16 38h30M23 39l1-12h11l3 12M23 27l2-10 6-3 6 4 3 6m-14-6-6 6-5-5m25 20V6m-3-2 3 3 4-3M25 22l11-4M30 5a4 5 0 1 1 0 10 4 5 0 1 1 0-10Z',
'M10 42V32H54V42M8 31H56M12 27H52M13 17V27m6-10V27m6-10V27m7-10V27m7-10V27m6-10V27m6-10V27M8 16h48M12 13h40M17 10h30M23 7h18M29 4h6',
'M19 42h26M22 42v-5h20v5M27 37l1-11 1-6-2-7 6-1 5 3 1 10M35 15l-8 5m2 0h7l1 7H27M35 27l2 10M31 27l-2 10M27 14 21 12 28 7M29 7a3 4 0 1 0 6 0 3 4 0 1 0-6 0M26 7l-3-1m4-2-2-2m13 5 3-1m-4-2 2-2',
'M15 42h34M20 42 23 23H41L44 42M20 23h24M25 22 27 11H37L39 22M25 11h14M29 11V6H35V11M27 6l5-4 5 4M30 42v-8h4v8M27 29v-2m10 2v-2m-5 2v-2m0-9v-3'
];
const icon=i=>'<svg viewBox="0 0 64 48" aria-hidden="true"><path d="'+outlines[i]+' M2 45H62"/></svg>';
const isSketchLink=()=>new URLSearchParams(location.search).get('panel')==='sketch';
const gallery={index:-1,plinth:false,dusk:new URLSearchParams(location.search).get("light")==="dusk",section:isSketchLink()?'sketch':'notes',mode:'outside',point:-1,portrait:-1,labels:new URLSearchParams(location.search).get('labels')!=='off',model:null,state:'loading'};
const shelf=$('#shelf');
shelf.innerHTML=exhibits.map((x,i)=>`<button data-page="${i}" aria-label="第${i+1}页 · ${x.name}">${icon(i)}<span><small>${num(i+1)}</small>${x.short}</span></button>`).join('');
function currentExhibit(){
  const x=exhibits[gallery.index];
  return {...x,...x.variants?.[gallery.mode]};
}
function showText(key) {
  // 手稿可随展品地址分享，保留原有的展品和肖像片段。
  if(key!==gallery.section && location.protocol!=='file:'){
    const url=new URL(location.href);
    if(key==='sketch')url.searchParams.set('panel','sketch');
    else url.searchParams.delete('panel');
    if(url.href!==location.href)history.replaceState(history.state,'',url);
  }
  gallery.section=key;
  const x=currentExhibit(), content=$('#content');
  $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.panel===key));
  if(key==='notes'){
    content.innerHTML=`<h2>${x.title}</h2><p>${x.intro}</p>`+x.parts.map(([name,kind,text,refs],i)=>`
    <button class="part" data-id="${i}" aria-pressed="${gallery.point===i}" ${$('#fallback').hidden?'':'disabled'}>
    <span class="num">${num(i+1)}</span><span><b>${name}</b><small>${kind}</small>
    <span class="desc">${text}<sup>[${refs}]</sup></span></span></button>`).join('');
  }else if(key==='plan'){
    content.innerHTML=x.plan.map((s,i)=>`<div class="line"><span class="num">${num(i+1)}</span><span><b>${['复原范围','精模任务','计划中的观察方式'][i]}</b><span class="desc">${s}</span></span></div>`).join('');
  }else if(key==='sketch'){
    showSketch(x,content);
  }else{
    content.innerHTML=x.refs.map(([name,use,url],i)=>`<a class="ref" href="${url}" rel="noopener noreferrer" target="_blank"><span class="num">[${i+1}]</span><span><b>${name} ↗</b><span class="desc">${use}</span></span></a>`).join('');
  }
}

const drawing=$('#drawing'),paper=$('#drawing-paper');
const sketchPages=document.createElement('template');
function showSketch(x,content){
  // 复用静态资料中的图和图注。模板内容不会发起七次图片请求，离线文件也只需存一套图。
  if(!sketchPages.content.childElementCount)sketchPages.innerHTML=$('noscript').textContent;
  const figure=sketchPages.content.querySelector('#'+x.id+' figure').cloneNode(true);
  const img=figure.querySelector('img');
  img.loading='eager';
  const sketchOpener=document.createElement('button');
  sketchOpener.className='sketch-open';
  sketchOpener.setAttribute('aria-haspopup','dialog');
  sketchOpener.setAttribute('aria-label','放大查看'+x.name+'建筑手稿');
  sketchOpener.innerHTML='<span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 8V2h6m4 0h6v6m0 4v6h-6m-4 0H2v-6"/></svg>放大查看</span>';
  img.replaceWith(sketchOpener);
  sketchOpener.prepend(img);
  sketchOpener.onclick=e=>{
    displaySheet(img);
    drawing.showModal();
    // 竖屏上缩略图已接近屏宽，直接放大点中的局部，避免再点一次。
    if(innerWidth<=850&&innerHeight>innerWidth){
      const r=img.getBoundingClientRect();
      if(e.target===img)setZoom(true,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
      else setZoom(true,.35,.5);
    }
  };
  // 切换很快时，旧请求的失败回调不能覆盖新展品或关闭新图。
  img.onerror=()=>{
    if(!sketchOpener.isConnected)return;
    if(drawing.open)drawing.close();
    sketchOpener.textContent='手稿加载失败，点击重试';
    sketchOpener.setAttribute('aria-label','重新加载手稿');
    sketchOpener.onclick=()=>showSketch(x,content);
  };
  content.replaceChildren(figure);
  if(drawing.open)displaySheet(img);
}
function displaySheet(img){
  $('#drawing-name').textContent=num(gallery.index+1)+' / 07　'+currentExhibit().name;
  paper.replaceChildren(img.cloneNode());
  setZoom(false);
}
function setZoom(zoom,x=.5,y=.5){
  drag=null;
  const button=$('#drawing-zoom');
  button.setAttribute('aria-pressed',String(zoom));
  button.textContent=zoom?'查看全图':'放大细节';
  paper.classList.toggle('zoomed',zoom);
  if(zoom)paper.scrollTo(paper.scrollWidth*x-paper.clientWidth/2,paper.scrollHeight*y-paper.clientHeight/2);
  else paper.scrollTo(0,0);
}
$('#drawing-zoom').onclick=()=>setZoom(!paper.classList.contains('zoomed'));
$('#drawing-prev').onclick=()=>go(gallery.index-1);
$('#drawing-next').onclick=()=>go(gallery.index+1);
$('#drawing-close').onclick=()=>drawing.close();
drawing.onclick=e=>{if(e.target===drawing)drawing.close()};
drawing.onclose=()=>{
  paper.replaceChildren();
  $('.sketch-open')?.focus({preventScroll:true});
};
// 鼠标拖动大图，触屏保留原生双向滚动。点图时以选中的细节为放大中心。
let drag;
paper.onpointerdown=e=>{
  if(e.pointerType!=='mouse'||e.button!==0||!paper.classList.contains('zoomed'))return;
  drag={x:e.clientX,y:e.clientY,left:paper.scrollLeft,top:paper.scrollTop,moved:false};
  paper.setPointerCapture(e.pointerId);
};
paper.onpointermove=e=>{
  if(!drag||!paper.hasPointerCapture(e.pointerId))return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(drag.moved)paper.scrollTo(drag.left-dx,drag.top-dy);
};
paper.onpointercancel=()=>{drag=null};
paper.onclick=e=>{
  const moved=drag?.moved;
  drag=null;
  if(moved)return;
  const r=paper.firstElementChild.getBoundingClientRect();
  setZoom(!paper.classList.contains('zoomed'),(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
};
function showMarkers(visible){
  $('#labels').setAttribute('aria-pressed',visible);
  $('#markers').hidden=!visible;
}
function updatePoint(i){
  gallery.point=i;
  const close=i>=0&&i===gallery.portrait;
  $$('.part,.pin').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.id)===i));
  $('#portrait').setAttribute('aria-pressed',close);
  $('#portrait span').textContent=close?'返回全景':'肖像近景';
  $('#observation').textContent=i<0?'三维复原模型':num(i+1)+'　'+currentExhibit().parts[i][0];
  $('.legend span').hidden=i>=0;
  $('#hint').textContent=i<0?'拖动旋转 · 点编号看近景':'滚轮缩放 · 复位返回全景';
  // 近看肖像时先收起引线，退出后恢复参观者原来的标注偏好。
  showMarkers(gallery.labels&&!close);
}
function markPoint(i,fromPin){
  if(gallery.state!=='ready')return;
  updatePoint(gallery.point===i?-1:i);
  if(gallery.section!=='notes')showText('notes');
  gallery.model.select();syncPortraitAddress();
  if(fromPin&&$('#markers').hidden)$('#portrait').focus({preventScroll:true});
  if(innerWidth<=850)$('#stage').scrollIntoView({block:'nearest'});
}
// 下载失败只影响当前展品，不能阻断资料阅读、翻页或其它展品的三维交互。
function setStage(state){
  gallery.state=state;
  const ready=state==='ready',retry=state==='missing';
  $('#fallback').hidden=ready;
  $('#retry').hidden=!retry;
  $('#viewer').style.visibility=ready?'visible':'hidden';
  $('#khufu-light').hidden=!ready||exhibits[gallery.index].id!=='khufu';
  $('#khufu-base').hidden=$('#khufu-light').hidden||gallery.mode==='section';
  $('#khufu-base').setAttribute('aria-pressed',gallery.plinth);
  $('#portrait').hidden=!ready||gallery.portrait<0;
  $('.tools').hidden=$('#hint').hidden=$('.legend').hidden=!ready;
  $$('.part').forEach(b=>b.disabled=!ready);
  if(!ready){
    showMarkers(false);
    const text=state==='loading'?'正在布展…':retry?'模型加载失败，仍可翻页查阅资料。':'此设备无法显示三维模型，仍可翻页查阅资料。';
    $('#fallback p').innerHTML=icon(gallery.index)+text;
  }
}
function message(){
  gallery.model=null;
  updatePoint(-1);
  setStage('unsupported');
}
// 近景可直接分享。切换全景与肖像只更新当前地址，后退时仍按展品翻页。
function syncPortraitAddress(){
  if(gallery.portrait<0)return;
  const hash='#'+exhibits[gallery.index].id+(gallery.point===gallery.portrait?'/portrait':'');
  if(location.hash!==hash)history.replaceState(null,'',hash);
}
function renderPage(){
  const [id,shot]=location.hash.slice(1).split('/');
  const i=Math.max(0,exhibits.findIndex(x=>x.id===id));
  // 浏览器历史中同一展件也可能采用不同光照，离线页则沿用本次选择。
  const dusk=location.protocol==='file:'?gallery.dusk:new URLSearchParams(location.search).get('light')==='dusk';
  const relight=gallery.dusk!==dusk;
  gallery.dusk=dusk;
  // 后退或前进时恢复地址里的手稿标签，离线单文件翻页则沿用当前标签。
  const section=location.protocol==='file:'?gallery.section:
    isSketchLink()?'sketch':gallery.section==='sketch'?'notes':gallery.section;
  if(section!=='sketch'&&drawing.open)drawing.close();
  // 金字塔以同一展品下的不同剖看方式分享，切换手稿时同样保留当前模式。
  const variant=id==='khufu'&&['core','section'].includes(shot)?shot:'outside';
  if(i!==gallery.index||variant!==gallery.mode){
    gallery.section=section;
    gallery.index=i; gallery.mode=variant; showModel();
  }else{
    if(section!==gallery.section)showText(section);
    if(relight&&id==='khufu')applyLight();
  }
  if(gallery.state==='ready'&&gallery.portrait>=0){
    const close=shot==='portrait';
    if(close!==(gallery.point===gallery.portrait)){
      updatePoint(close?gallery.portrait:-1);gallery.model.select();
    }
  }
}
function showModel(keepPoint=null){
  const i=gallery.index,x=currentExhibit();
  gallery.portrait=x.id==='zeus'?1:x.id==='rhodes'?2:-1;
  $('#modes').hidden=x.id!=='khufu';
  $('#stage').dataset.exhibit=x.id;
  $('#stage').classList.toggle('terrain',x.id==='khufu'&&!gallery.plinth&&gallery.mode!=='section');
  $('#khufu-light').setAttribute('aria-pressed',gallery.dusk);
  $('#stage').classList.toggle('dusk',x.id==='khufu'&&gallery.dusk);
  $$('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===gallery.mode));
  document.title=x.name+' · 七迹复原馆';
  for(const [k,v] of Object.entries({name:x.name,eng:x.en,place:x.place,era:x.era,size:x.size,no:num(i+1)}))$('#'+k).textContent=v;
  $$('#shelf button').forEach((el,j)=>j===i?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
  $('#markers').innerHTML='<svg aria-hidden="true">'+x.parts.map(()=>'<g><path/><circle r="2.7"/></g>').join('')+'</svg>'+
    x.parts.map(([title],k)=>`<button class="pin" data-id="${k}" aria-label="${num(k+1)} 查看${title}近景" aria-pressed="false"><span>${num(k+1)}</span></button>`).join('');
  updatePoint(-1);
  showText(gallery.section);
  if(gallery.model)gallery.model.load(x.id,gallery.mode,keepPoint);
  else setStage(gallery.state);
}
$('#retry').onclick=()=>showModel();
$('#modes').addEventListener('click',e=>{
  if(!e.target.dataset.mode)return;
  // 包面与核心使用相同的坐标和观察点。保留刚对好的机位，便于直接比较砌层。
  const keepPoint=gallery.state==='ready'&&gallery.mode!=='section'&&e.target.dataset.mode!=='section'
    ? gallery.point : null;
  gallery.mode=e.target.dataset.mode;
  const hash='#khufu'+(gallery.mode==='outside'?'':'/'+gallery.mode);
  if(location.hash!==hash)history.replaceState(history.state,'',hash);
  if(gallery.section!=='sketch')gallery.section='notes';
  showModel(keepPoint);
});
function go(i){
  const x=exhibits[(i+7)%7];
  if(x.id!==location.hash.slice(1)){location.hash=x.id;renderPage();}
  if(innerWidth<=850 && !drawing.open){
    if(gallery.section==='sketch')shelf.scrollIntoView({block:'start'});
    else scrollTo(0,0);
  }
}
$('#prev').onclick=()=>go(gallery.index-1);$('#next').onclick=()=>go(gallery.index+1);
shelf.addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(+b.dataset.page)});
$('.tabs').addEventListener('click',e=>{
  if(!e.target.dataset.panel)return;
  showText(e.target.dataset.panel);
  if(innerWidth<=850&&gallery.section==='sketch')shelf.scrollIntoView({block:'start'});
});
$('#content').addEventListener('click',e=>{const b=e.target.closest('.part');if(b)markPoint(+b.dataset.id,false)});
$('#markers').addEventListener('click',e=>{const b=e.target.closest('.pin');if(b)markPoint(+b.dataset.id,true)});
$('#about').onclick=()=>$('#intro').showModal();$('#close').onclick=()=>$('#intro').close();
$('#portrait').onclick=()=>markPoint(gallery.portrait,false);
function applyLight(){
  $('#khufu-light').setAttribute('aria-pressed',gallery.dusk);
  $('#stage').classList.toggle('dusk',gallery.dusk);
  gallery.model?.relight();
}
$('#khufu-light').onclick=()=>{
  gallery.dusk=!gallery.dusk;
  if(location.protocol!=='file:'){
    const url=new URL(location.href);
    if(gallery.dusk)url.searchParams.set('light','dusk');
    else url.searchParams.delete('light');
    history.replaceState(history.state,'',url);
  }
  applyLight();
};
// 切换承托方式会改变整景取景，正在观察的建筑近景则沿用原机位。
$('#khufu-base').onclick=()=>{
  gallery.plinth=!gallery.plinth;
  showModel(gallery.point>=0?gallery.point:null);
};
$('#labels').onclick=()=>{gallery.labels=$('#markers').hidden;showMarkers(gallery.labels)};
// 同时切换查询参数和展品时，浏览器回退只触发 popstate。
addEventListener('popstate',renderPage);
addEventListener('hashchange',renderPage);
addEventListener('keydown',e=>{
  if($('#intro').open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(gallery.index+(e.key==='ArrowRight'?1:-1))}
});
renderPage();
if(isSketchLink()&&innerWidth<=850)requestAnimationFrame(()=>shelf.scrollIntoView({block:'start'}));
setTimeout(()=>{if(!gallery.model)message()},5000);
