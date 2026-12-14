import './showcase.js?v=20261121-desk2';

const skills = {
  native: {
    kicker:'从移动端出发',title:'原生移动端',
    description:'以 iOS 为起点，把界面、数据和系统能力组织成完整体验。在独立实验中对照 Objective-C、Swift 与 SwiftUI 的不同表达方式。',
    points:['SwiftUI 状态、导航与界面生命周期','UIKit 与 Objective-C / Swift 混编','媒体预览、下载与系统相册交互'],
    projects:[['videopick','videoPick'],['ios-lab','iOS 学习实验室']],
  },
  cross: {
    kicker:'同一个想法，多种表达',title:'跨端体验',
    description:'用 videoPick 对照原生与跨端方案。共用产品流程，同时尊重不同平台的导航、权限和系统交互方式。',
    points:['Flutter + Provider 组织界面状态','React Native 补充跨端技术验证','Jetpack Compose 实现 Android 原生界面'],
    projects:[['videopick','videoPick']],
  },
  reactive: {
    kicker:'让变化有迹可循',title:'状态与并发',
    description:'把异步流程当作用户体验的一部分：输入变化时取消旧请求，失败时保留可用状态，回到页面时让数据与界面重新对齐。',
    points:['Combine 防抖、请求切换与错误恢复','async/await 与 Actor 隔离','搜索、分页、表单校验的状态建模'],
    projects:[['combine-books','Combine 图书馆'],['videopick','videoPick']],
  },
  desktop: {
    kicker:'让移动设备与桌面工具协作',title:'macOS 与设备协作',
    description:'在 LocalPhotoBackup 中把 SwiftUI 延伸到 macOS，让设备连接、相册导出与本地文件整理组成一条清楚可控的操作流程。',
    points:['ImageCaptureCore 访问已信任的 USB 设备','按媒体类型与日期归档，跳过已有目标文件','进度反馈、日志和导出任务取消'],
    projects:[['local-photo-backup','LocalPhotoBackup']],
  },
  service: {
    kicker:'把界面后面的链路接起来',title:'服务与数据',
    description:'围绕个人媒体工具实践请求、解析和数据返回。在功能之外，关注失败回退和客户端能否准确表达处理状态。',
    points:['Python + FastAPI 服务与处理模块','HTTP 请求、数据解码与异常回退','媒体任务与下载状态的客户端衔接'],
    projects:[['videopick','videoPick']],
  },
  engineering: {
    kicker:'用验证，让理解更可靠',title:'工程与验证',
    description:'把大问题拆成可以独立运行和观察的实验。通过包、测试和可控故障，让学习结果能够复现，也让功能边界更加清楚。',
    points:['SPM / CocoaPods 与模块化学习实验','XCTest、UI 验证和可控 Mock 场景','超时、取消、旧请求覆盖等边界检查'],
    projects:[['ios-lab','iOS 学习实验室'],['combine-books','Combine 图书馆'],['local-photo-backup','LocalPhotoBackup']],
  },
  ai: {
    kicker:'把个人产能放大为团队级交付',title:'AI 工程与编排',
    description:'围绕“编排、验证、交付”构建 AI-Native 工作流：用模型路由控制成本，用文档契约沉淀上下文，用 Playwright 与 SHA-256 门禁保证 AI 产出可上线、可回退。',
    points:['多 Agent 编排：Planner / Workers / Reviewer / Verifier 分工','RAG 检索、引用溯源、思考轨迹与隐私/注入护栏','提示词工程、MCP 工具接入与自动化验收回归'],
    projects:[['../cases/','AI 工作流案例'],['../stack/','模型路由与调度策略'],['../ask/','数字分身']],
  },
};
const nodes=[...document.querySelectorAll('[data-skill]')];
function selectSkill(button) {
  const skill=skills[button.dataset.skill];
  if(!skill)return;
  nodes.forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
  document.getElementById('skill-kicker').textContent=skill.kicker;
  document.getElementById('skill-title').textContent=skill.title;
  document.getElementById('skill-description').textContent=skill.description;
  document.getElementById('skill-points').replaceChildren(...skill.points.map(text=>{
    const li=document.createElement('li');li.textContent=text;return li;
  }));
  document.getElementById('skill-projects').replaceChildren(...skill.projects.map(([id,title])=>{
    const link=document.createElement('a');link.href=id.startsWith('.')||id.startsWith('/')?id:`#${id}`;link.textContent=`${title} ↗`;return link;
  }));
}
nodes.forEach((button,index)=>{
  button.addEventListener('click',()=>selectSkill(button));
  button.addEventListener('keydown',event=>{
    const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[event.key];
    if(offset===undefined)return;
    event.preventDefault();const next=nodes[(index+offset+nodes.length)%nodes.length];next.focus();selectSkill(next);
  });
});

// Paint the studio's real layout from top to bottom. The original content is
// visible by default so keyboard navigation and JS-free visits work normally.
function mountStudioBuild() {
  const roots = [...document.querySelectorAll('body > header, body > main, body > footer')];
  const overlay = document.querySelector('#build-overlay');
  const dock = document.querySelector('#build-controls');
  const play = dock.querySelector('#build-play');
  const speedButton = dock.querySelector('#build-speed');
  const replay = dock.querySelector('#build-replay');
  const skip = dock.querySelector('#build-skip');
  const counter = dock.querySelector('#build-count');
  const lights = dock.querySelector('.build-lights');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const frames = new Map();
  const colors = ['#8dcaff','#f49eaf','#f3ce80','#94dbc3','#b4a3eb','#f0ad81','#a1c3de','#d9a1cb'];
  const clamp = n => Math.max(0, Math.min(1, n));

  function part(cls, markup = '') {
    const el = document.createElement('div');
    el.className = cls;
    el.innerHTML = markup;
    el.hidden = true;
    overlay.append(el);
    return el;
  }
  const pens = colors.map((color, i) => {
    const cursor = part('build-pointer', '<svg viewBox="0 0 18 22"><path d="M1.5 1.5L16 11l-7 .9-3.9 6.8z" stroke="white" fill="'+color+'"/></svg><small style="background:'+color+'">A'+String(i+1).padStart(2,'0')+'</small>');
    const box = part('build-box','<i></i><i></i><i></i><i></i><span class="build-measure"></span>');
    return {cursor, box, label:box.lastChild, busy:false};
  });
  lights.innerHTML = colors.slice(0,5).map(c => '<i style="background:'+c+'"></i>').join('');
  const vertical = part('build-guide vertical'), horizontal = part('build-guide horizontal');
  let active = false, settled = false, paused = false, follow = false, speed = 1;
  let camera = scrollY, frontier = scrollY, previous = 0, request = 0;

  function release(f) {
    if (!f.pen) return;
    f.pen.box.hidden = f.pen.cursor.hidden = true;
    f.pen.busy = false;
    f.pen = null;
  }
  function reveal(f) {
    f.progress = 1;
    f.el.removeAttribute('data-build-frame');
    f.el.style.removeProperty('--build-cut');
    release(f);
  }
  function schedule() {
    if (active && !request && !document.hidden) request = requestAnimationFrame(paint);
  }
  const sizes = new ResizeObserver(schedule);
  const changes = new MutationObserver(sync);
  function discover(el, found) {
    if (el.matches('script,style,noscript,template,[aria-hidden="true"],[hidden]')) return;
    if (el.matches('details:not([open])')) {
      const summary = el.querySelector(':scope > summary');
      if (summary) found.add(summary);
      return;
    }
    const hasText = [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim());
    const inlineGroup = el.children.length && [...el.children].every(child => child.matches('span,strong,small,b,i,em,br'));
    if (el.matches('.bench-window,h1,h2,h3,p,a,button,li,summary,svg,img,canvas,video') || hasText || inlineGroup) {
      found.add(el);
      return;
    }
    for (const child of el.children) discover(child, found);
  }
  function sync() {
    if (!active) return;
    const found = new Set();
    roots.forEach(el => discover(el, found));
    for (const [el,f] of frames) {
      if (found.has(el)) continue;
      reveal(f); sizes.unobserve(el); frames.delete(el);
    }
    for (const el of found) {
      if (frames.has(el)) continue;
      const f = {el, progress:0, pen:null};
      frames.set(el, f);
      el.setAttribute('data-build-frame','');
      sizes.observe(el);
    }
    schedule();
  }
  function controls() {
    dock.hidden = motion.matches;
    const compact = !active || settled;
    dock.classList.toggle('is-idle', compact);
    for (const el of [play,speedButton,skip,lights,counter]) el.hidden = compact;
    play.textContent = paused ? '▶' : 'Ⅱ';
    play.title = paused ? '继续铺设' : '暂停铺设';
    play.setAttribute('aria-label',play.title);
    replay.textContent = compact ? '↻ 重播铺设' : '↻';
  }
  function stop() {
    active = settled = follow = false;
    cancelAnimationFrame(request); request = 0;
    changes.disconnect(); sizes.disconnect();
    for (const f of frames.values()) reveal(f);
    frames.clear();
    vertical.hidden = horizontal.hidden = true;
    controls();
  }
  function start(fromTop) {
    stop();
    if (motion.matches) return;
    if (fromTop) scrollTo({top:0, behavior:'instant'});
    active = true; paused = false; follow = true;
    previous = 0; camera = frontier = scrollY;
    for (const root of roots) {
      changes.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});
      sizes.observe(root);
    }
    controls(); sync();
  }
  function draw(f, r) {
    if (!f.pen) {
      f.pen = pens.find(pen => !pen.busy);
      if (!f.pen) return;
      f.pen.busy = true;
    }
    const {box,cursor,label} = f.pen;
    const w = Math.max(2,r.width*clamp(f.progress/.22));
    const h = Math.max(2,r.height*f.progress);
    box.hidden = cursor.hidden = false;
    Object.assign(box.style,{left:r.left+'px',top:r.top+'px',width:w+'px',height:h+'px'});
    label.textContent = Math.round(w)+' × '+Math.round(h);
    cursor.classList.toggle('label-left',r.left+w>innerWidth-44);
    cursor.style.transform = 'translate('+(r.left+w)+'px,'+(r.top+h)+'px)';
    return {x:r.left,y:r.top+h};
  }
  function paint(now) {
    request = 0;
    const dt = previous && !paused ? Math.min(now-previous,80)*speed/1000 : 0;
    previous = now;
    const velocity = Math.max(180, innerHeight*.30);
    const height = document.documentElement.scrollHeight;
    const limit = (follow ? height : Math.min(height,scrollY+innerHeight))+95;
    if (!paused) {
      frontier = Math.min(limit,Math.max(frontier,scrollY)+velocity*dt);
      if (follow) {
        const target = Math.max(0,Math.min(height-innerHeight,frontier-innerHeight*.70));
        camera += (target-camera)*(1-Math.exp(-dt*5));
        if (Math.abs(scrollY-camera)>=.6) scrollTo({top:camera,behavior:'instant'});
      }
    }
    const y = scrollY, measured = [];
    let done = 0, eligible = 0, guide;
    for (const f of frames.values()) {
      const r = f.el.getBoundingClientRect();
      if (!r.width || !r.height) {release(f); continue;}
      eligible++;
      if (f.progress===1) {done++; continue;}
      if (r.bottom>0 && r.top<innerHeight && r.right>0 && r.left<innerWidth) measured.push({f,r});
      else release(f);
    }
    measured.sort((a,b)=>a.r.top-b.r.top || a.r.left-b.r.left);
    for (const {f,r} of measured) {
      const range = Math.max(95,r.height);
      const allowed = clamp((frontier-y-r.top)/range);
      if (allowed<=0) continue;
      f.progress = Math.max(f.progress,Math.min(allowed,f.progress+dt*velocity/range));
      if (f.progress>=1) {reveal(f); done++; continue;}
      f.el.style.setProperty('--build-cut', (100-100*clamp((f.progress-.12)/.88))+'%');
      const edge = draw(f,r);
      if (edge && (!guide || edge.y>guide.y)) guide=edge;
    }
    vertical.hidden = horizontal.hidden = !guide;
    if (guide) {vertical.style.left=guide.x+'px'; horizontal.style.top=guide.y+'px';}
    counter.textContent = done+' / '+eligible;
    if (follow && done===eligible && frontier>=height && Math.abs(y+innerHeight-height)<2) {
      follow = false;
      settled = true;
      controls();
    } else if (settled && measured.length) {
      settled = false;
      controls();
    } else if (!follow && !settled && done===eligible) {
      settled = true;
      controls();
    }
    if (!paused && (frontier<limit || measured.length || (follow && camera<height-innerHeight-1))) schedule();
  }
  function manual() {follow=false; schedule();}
  addEventListener('wheel',manual,{passive:true});
  addEventListener('touchmove',manual,{passive:true});
  addEventListener('pointerdown',event=>{if (!dock.contains(event.target)) manual();});
  addEventListener('scroll',()=>{if (follow && Math.abs(scrollY-camera)>2) manual(); schedule();},{passive:true});
  addEventListener('resize',schedule);
  addEventListener('hashchange',()=>{if (paused) stop(); else manual();});
  addEventListener('keydown',event=>{
    if (event.key==='Escape' && active) stop();
    if (['Tab',' ','PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(event.key)) manual();
  });
  // Give focused content to the reader immediately, including links inside a frame.
  document.addEventListener('focusin',event=>{
    if (!active || dock.contains(event.target)) return;
    manual();
    const f = frames.get(event.target.closest('[data-build-frame]'));
    if (f) reveal(f);
  });
  document.addEventListener('visibilitychange',()=>{previous=0; schedule();});
  play.onclick=()=>{paused=!paused; previous=0; controls(); schedule();};
  replay.onclick=()=>start(true);
  skip.onclick=()=>{stop(); replay.focus({preventScroll:true});};
  speedButton.onclick=()=>{speed=speed===1?2:speed===2?.5:1; speedButton.textContent=speed+'×';};
  motion.addEventListener('change',stop);
  controls();
}
mountStudioBuild();
