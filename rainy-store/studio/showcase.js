import { windowRain } from './workbench-weather.js?v=20261121-desk1';

const room = document.querySelector('.workbench');
const frame = room.querySelector('.bench-window');
const plane = room.querySelector('.bench-plane');
const dock = room.querySelector('.bench-dock');
const buttons = [...dock.querySelectorAll('button')];
const film = room.querySelector('.bench-film');
const pause = room.querySelector('.desk-pause');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const rain = windowRain(room.querySelector('.bench-rain'));

// Positions and hit areas are measured on the unscaled photographic plate.
const objects = [
  {x:493,y:289,w:149,h:262,angle:-22,zoom:1.04},
  {x:704,y:329,w:91,h:103,angle:-21,zoom:1.25},
  {x:315,y:325,w:143,h:181,angle:-13,zoom:1.19},
  {x:684,y:187,w:172,h:125,angle:16,zoom:1.24}
];
let selected = 0, userPaused = false, visible = false;
const targets = buttons.map((button, index) => {
  const obj = objects[index];
  const hit = document.createElement('button');
  hit.type = 'button';
  hit.className = 'bench-target';
  const id = button.getAttribute('aria-controls');
  const title = button.textContent.trim();
  hit.setAttribute('aria-controls', id);
  hit.setAttribute('aria-label', '查看 ' + title);
  hit.title = title;
  hit.style.cssText = 'left:'+obj.x+'px;top:'+obj.y+'px;width:'+obj.w+'px;height:'+obj.h+'px;--angle:'+obj.angle+'deg';
  room.querySelector('.bench-targets').append(hit);
  hit.addEventListener('click', () => choose(index));
  return {hit, button, panel:document.getElementById(id), note:document.getElementById('notes-'+id)};
});

function camera() {
  const {width, height} = frame.getBoundingClientRect();
  if (!width || !height) return;
  const fit = Math.max(width / 900, height / 563);
  plane.parentElement.style.setProperty('--fit', fit);
  const obj = objects[selected];
  const zoom = reduced.matches || userPaused ? 1 : obj.zoom;
  const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));
  const portrait = width < height * 1.5 && width <= 700;
  // Keep a margin for the pointer drift and keep the desk inside the viewport.
  const panX = clamp((450 - obj.x) * (portrait ? .68 : .36), Math.max(0,(900*zoom-width/fit)/2-4));
  const panY = clamp((281.5 - obj.y) * .34, Math.max(0,(563*zoom-height/fit)/2-3));
  plane.style.setProperty('--zoom',zoom);
  plane.style.setProperty('--pan-x',panX+'px');
  plane.style.setProperty('--pan-y',panY+'px');
}
function select(index) {
  const changed = selected !== index;
  selected = index;
  const obj = objects[index];
  room.dataset.project = targets[index].panel.id;
  plane.style.setProperty('--light-x',obj.x+'px');
  plane.style.setProperty('--light-y',obj.y+'px');
  targets.forEach(({hit,button,panel,note}, i) => {
    const active = i === index;
    hit.setAttribute('aria-pressed', active);
    button.setAttribute('aria-pressed', active);
    panel.hidden = note.hidden = !active;
  });
  camera();
  if (changed && !reduced.matches && !userPaused) {
    targets[index].panel.animate([{opacity:.1,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
      {duration:480,easing:'cubic-bezier(.18,.8,.2,1)'});
  }
}
function choose(index) {
  select(index);
  const hash = '#' + targets[index].panel.id;
  if (location.hash !== hash) history.pushState(null,'',hash);
}
function followFragment() {
  const id = location.hash.slice(1);
  if (!id || id === 'works') { select(0); return; }
  const index = targets.findIndex(({panel,note}) => panel.id === id || note.id === id);
  if (index < 0) return;
  select(index);
  const {note} = targets[index];
  const isNote = note.id === id;
  if (isNote) note.querySelector('details').open = true;
  (isNote ? note : frame).scrollIntoView({block:'start',behavior:'instant'});
}
buttons.forEach((button, index) => {
  button.addEventListener('click', () => choose(index));
  button.addEventListener('keydown', event => {
    let next;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = targets.length-1;
    if (event.key === 'ArrowRight') next = (index+1)%targets.length;
    if (event.key === 'ArrowLeft') next = (index+targets.length-1)%targets.length;
    if (next === undefined) return;
    event.preventDefault();
    buttons[next].focus({preventScroll:true});
    choose(next);
  });
});
document.addEventListener('click',event => {
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor && anchor.hash === location.hash) followFragment();
});
function resetLean() {
  plane.style.removeProperty('--lean-x');
  plane.style.removeProperty('--lean-y');
}
frame.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || userPaused || reduced.matches) return;
  const rect = frame.getBoundingClientRect();
  plane.style.setProperty('--lean-x',(event.clientX/rect.width-.5)*6+'px');
  plane.style.setProperty('--lean-y',((event.clientY-rect.top)/rect.height-.5)*5+'px');
}, {passive:true});
frame.addEventListener('pointerleave',resetLean);
let start, suppressClick = false;
frame.addEventListener('touchstart',event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
  suppressClick = false;
},{passive:true});
frame.addEventListener('touchcancel',() => {start = null;});
frame.addEventListener('touchend',event => {
  if (!start) return;
  const {clientX,clientY} = event.changedTouches[0];
  const dx = clientX-start.clientX, dy = clientY-start.clientY;
  start = null;
  if (Math.abs(dx)<48 || Math.abs(dx)<Math.abs(dy)*1.5) return;
  choose((selected + (dx<0 ? 1 : -1) + targets.length)%targets.length);
  suppressClick = true;
},{passive:true});
frame.addEventListener('click',event => {
  if (suppressClick && event.detail) { event.stopPropagation(); suppressClick = false; }
},true);

function syncMotion() {
  const still = reduced.matches || userPaused;
  const active = !still && visible && !document.hidden;
  room.toggleAttribute('data-still',still);
  room.toggleAttribute('data-sleep',!active);
  pause.hidden = reduced.matches;
  pause.textContent = userPaused ? '▶' : 'Ⅱ';
  pause.title = userPaused ? '继续场景动效' : '暂停场景动效';
  pause.setAttribute('aria-label',pause.title);
  rain(active);
  if (active) {
    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    film.play().catch(() => {});
  } else film.pause();
  if (still) resetLean();
}
film.addEventListener('playing',() => film.classList.add('has-frame'));
film.addEventListener('error',() => film.classList.remove('has-frame'));
pause.addEventListener('click',() => {userPaused = !userPaused; syncMotion();});
reduced.addEventListener('change',() => {syncMotion(); camera();});
document.addEventListener('visibilitychange',syncMotion);
room.classList.add('is-live');
dock.hidden = false;
select(0);
followFragment();
syncMotion();
new ResizeObserver(camera).observe(frame);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  room.toggleAttribute('data-visible',visible);
  syncMotion();
}).observe(frame);
addEventListener('hashchange',followFragment);
