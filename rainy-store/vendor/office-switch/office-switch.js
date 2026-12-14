/* Adapted from Ai 咖啡因 / ECO, focus-switch.html.
 * Source: https://ncneiow8afmm.feishu.cn/wiki/L8J1w1QT5imUhJkIbLuccjMwnXf
 * Original pixel renderer, palette, story and shaders are preserved.
 * Integration changes: scoped DOM, theme bridge, small-size backing resolution,
 * disabled input guard and immediate reduced-motion state changes.
 */
export function createOfficeSwitch(stage, { theme = 'dark', onChange } = {}) {
const comp = document.createElement('div');
comp.className = 'office-switch-comp';
comp.innerHTML = '<canvas class="office-switch-canvas" aria-hidden="true"></canvas><button class="room-toggle" type="button" role="switch" aria-checked="false" aria-label="夜间主题"></button><span class="office-switch-live" aria-live="polite"></span>';
stage.append(comp);
const cv = comp.querySelector('canvas'), sw = comp.querySelector('button'), live = comp.querySelector('.office-switch-live');
/* ───────────── 基础 ───────────── */
const W=192,H=112,MG=14,BW=W+MG*2,BH=H+MG*2;
const mqRM=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=mqRM.matches;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, c01=v=>v<0?0:v>1?1:v, lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,v)=>{const t=c01((v-a)/(b-a));return t*t*(3-2*t)};
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};


/* ───────────── 调色板（OKLab） ───────────── */
const s2l=c=>{c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)};
const l2s=c=>c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055;
function toLab(r,g,b){const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function fromLab(L,a,b){const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
const BASE=[['eef0f2',[.76,.86,.94,.985]],['8c9a62',[.40,.52,.64,.76]],['1b2146',[.17,.25,.33,.44]],['7f97b3',[.50,.62,.74,.86]],['efa02c',[.50,.66,.80,.92]],['e04a8a',[.58,.74]]];
const PAL=[],RS=[],RL=[];
for(const[hex,Ls]of BASE){const n=parseInt(hex,16),lab=toLab(s2l(n>>16),s2l(n>>8&255),s2l(n&255)),st=PAL.length;
  for(const L of Ls){let k=1,rgb;for(let i=0;i<80;i++){rgb=fromLab(L,lab[1]*k,lab[2]*k);if(rgb.every(c=>c>=-.0005&&c<=1.0005))break;k*=.96}
    PAL.push(rgb.map(c=>Math.round(c01(l2s(c01(c)))*255)));RS.push(st);RL.push(Ls.length)}}
const B0=0,B1=1,B2=2,B3=3,S0=4,S1=5,S2=6,S3=7,F0=8,F1=9,F2=10,F3=11,M0=12,M1=13,M2=14,M3=15,A0=16,A1=17,A2=18,A3=19,N0=20,N1=21;
const css=i=>`rgb(${PAL[i][0]},${PAL[i][1]},${PAL[i][2]})`;
stage.style.setProperty('--navy',css(F0));
const litI=i=>Math.min(RS[i]+RL[i]-1,i+1), shdI=i=>Math.max(RS[i],i-1);

/* ───────────── 像素世界：缓冲与绘制原语 ───────────── */
const buf=new Uint8Array(BW*BH), rgba=new Uint8Array(BW*BH*4), snap=new Uint8Array(BW*BH);
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const bay=(x,y)=>BAY[((y&3)<<2)|(x&3)];
let cA=0,cB=0,cT=0, cx0=-MG,cy0=-MG,cx1=W+MG-1,cy1=H+MG-1;
const clip=(a,b,c,d)=>{cx0=a;cy0=b;cx1=c;cy1=d}, clipAll=()=>clip(-MG,-MG,W+MG-1,H+MG-1);
function P(x,y,m){x=Math.round(x);y=Math.round(y);if(x<cx0||x>cx1||y<cy0||y>cy1)return;buf[(y+MG)*BW+x+MG]=m[bay(x,y)<cT?cB:cA]}
function I(x,y,i){x=Math.round(x);y=Math.round(y);if(x<cx0||x>cx1||y<cy0||y>cy1)return;buf[(y+MG)*BW+x+MG]=i}
function G(x,y){return buf[(y+MG)*BW+x+MG]}
function V(x,y,f){x=Math.round(x);y=Math.round(y);if(x<cx0||x>cx1||y<cy0||y>cy1)return;const k=(y+MG)*BW+x+MG;buf[k]=f(buf[k])}
function R(x0,y0,x1,y1,m){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)P(x,y,m)}
function RI(x0,y0,x1,y1,i){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)I(x,y,i)}
function LN(x0,y0,x1,y1,m,th=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++){const x=Math.round(lerp(x0,x1,i/n)),y=Math.round(lerp(y0,y1,i/n));for(let a=0;a<th;a++)for(let b=0;b<th;b++)P(x+a,y+b,m)}}
const mt=(a,b,c,d)=>[a,b,c,d], K=i=>[i,i,i,i];
const KEYS=[[0,3],[1.5,3],[2,3],[2.5,2],[3,1],[3.6,0],[10,0],[15,0],[17,1],[18,1],[19,2],[20.3,3],[24,3]];
function cols(hh){for(let i=0;i<KEYS.length-1;i++){const a=KEYS[i],b=KEYS[i+1];if(hh<=b[0]){cA=a[1];cB=b[1];cT=c01((hh-a[0])/(b[0]-a[0]));return}}cA=cB=3;cT=0}

/* 光场 */
const LW=72,LH=42,LN_=LW*LH, lg=[new Float32Array(LN_),new Float32Array(LN_),new Float32Array(LN_)],
      lt=new Float32Array(LN_),lt2=new Float32Array(LN_),lt3=new Float32Array(LN_),lightTex=new Uint8Array(LN_*4);
function E(x,y,r,g,b,w){const gx=Math.floor(x*LW/W),gy=Math.floor(y*LH/H);if(gx<0||gx>=LW||gy<0||gy>=LH)return;const k=gy*LW+gx;w/=7.1;lg[0][k]+=r*w;lg[1][k]+=g*w;lg[2][k]+=b*w}
function box(src,dst,r){const n=2*r+1;
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){let s=0;for(let d=-r;d<=r;d++)s+=src[y*LW+clamp(x+d,0,LW-1)];lt[y*LW+x]=s/n}
  for(let y=0;y<LH;y++)for(let x=0;x<LW;x++){let s=0;for(let d=-r;d<=r;d++)s+=lt[clamp(y+d,0,LH-1)*LW+x];dst[y*LW+x]=s/n}}
function finishLight(){for(let c=0;c<3;c++){box(lg[c],lt2,1);box(lt2,lt3,1);box(lt3,lt2,3);box(lt2,lg[c],3);
  for(let i=0;i<LN_;i++)lightTex[i*4+c]=Math.round(c01(lt3[i]+lg[c][i]*.55)*255)}
  for(let i=0;i<LN_;i++)lightTex[i*4+3]=255}

/* ───────────── 材质（白天/黄昏/傍晚/夜） ───────────── */
const WALL=mt(B2,B0,M0,F2),CEIL=mt(B1,M1,F3,F1),CEILL=mt(B0,M0,F2,F0),STRIPOFF=mt(B1,B0,M0,F1),BASEB=mt(B0,M1,F3,F0),
 CARA=mt(M3,M2,M0,F1),CARB=mt(M2,M1,F3,F1),CARL=mt(M1,M0,F2,F0),MAT=mt(B2,B1,M1,F2),
 FRAME=mt(F3,F3,F2,F2),GRILLE=mt(M1,M0,F3,F1),SLAT=mt(B2,B1,M1,F2),SLATS=mt(B0,M1,F3,F1),
 PART=mt(M1,M0,F3,F1),PARTL=mt(M0,F3,F2,F0),ALU=mt(B1,B0,M1,F3),UNDER=mt(M0,F3,F2,F0),
 DESK=mt(B3,B2,M2,F3),DESKE=mt(M1,M0,F3,F1),CAB=mt(B1,B0,M0,F2),CABL=mt(M1,M0,F3,F0),
 DARK=mt(F1,F1,F0,F0),DARK2=mt(F2,F2,F1,F0),DARK3=mt(F3,F3,F2,F1),
 WHITE=mt(B3,B2,M2,F3),WHITES=mt(B1,B0,M1,F2),
 SHIRT=mt(B3,B2,M2,F3),SHIRTS=mt(M2,M1,M0,F2),HAIR=mt(F0,F0,F0,F0),HAIRH=mt(F2,F2,F1,F1),SKIN=mt(A3,A3,A2,M0),SKINS=mt(A2,A2,A1,F3),
 LANY=mt(M1,M1,M0,F3),PANTS=mt(F1,F1,F0,F0),
 LEAF=mt(S1,S1,S0,F1),LEAFL=mt(S2,S2,S1,F2),LEAFY=mt(A2,A2,A1,F2),TRUNK=mt(A0,A0,F3,F1),
 NA=mt(A2,A2,A1,F3),NN=mt(N1,N1,N0,F2),NS=mt(S3,S2,S1,F2),NM=mt(M3,M2,M1,F2),
 BXM=mt(M1,M1,M0,F2),BXA=mt(A2,A1,A0,F2),BXS=mt(S2,S1,S0,F1),BXN=mt(N0,N0,N0,F2),BAG=mt(A2,A2,A1,F2),BASK=mt(A1,A1,A0,F1),BASKD=mt(A0,A0,F3,F0),
 SHELF=mt(B1,B0,M0,F3),SHELFIN=mt(B1,M1,F3,F1),GLASSM=mt(M3,M2,M1,F2),THERM=mt(S1,S1,S0,F2),
 /* 窗外 */
 SKYT=mt(M2,M1,F2,F0),SKYM=mt(M3,A2,F3,F0),CLOUD=mt(B3,A3,M1,F2),CLOUDS=mt(B1,A2,M0,F1),
 FARB=mt(M2,M0,F3,F1),BUND=mt(B0,A1,F2,F1),RIV=mt(M2,A2,F3,F0),RIVH=mt(M3,A3,M0,F1),
 TL=mt(M3,A2,M0,F1),TD=mt(M1,M0,F3,F1),TLN=mt(M2,A1,F3,F1),TRIM=mt(B2,A3,M1,F2),
 PTB=mt(B1,A3,M1,F2),PTS=mt(B0,A2,M0,F1),GRN=mt(S2,S1,S0,F1),TREE=mt(S1,S0,F2,F0),PROM=mt(B1,B0,M0,F1),ROAD=mt(M0,M0,F2,F0),
 BOAT=mt(B3,B2,M1,F2),FROST=mt(B2,A3,M1,F1);

/* 字形 */
const GLY=["###########.....#..........#..........##.........#.#........#..#.......#...#......#..........#..........#..........#.....",
           "###.....###.#..#.#..#..#..#.#..#.###.#.#.###.#..#.#..#..#....#..#..#....#..#..#...#...#.###..#..###....#.........#......."];
const DRONES=[];GLY.forEach((g,gi)=>{for(let i=0;i<121;i++)if(g[i]==='#')DRONES.push({gx:(gi?39:26)+i%11,gy:16+(i/11|0)})});
DRONES.forEach((d,i)=>{const t=i/DRONES.length*Math.PI*2,sx=16*Math.sin(t)**3,sy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
  d.hx=Math.round(24+sx*.62);d.hy=Math.round(21+sy*.55);d.r=h2(i,9);d.r2=h2(i,31)});
const DIG={8:"111101111101111",7:"111001010010010",6:"111100111101111",1:"010110010010111"};

/* ───────────── 故事状态 ───────────── */
let x=0,v=0,hRaw=12,mode='fwd',dwell=0,wasRight=false,hLeave=21.5,prevH=12;
const S={T:0,px:96,pose:'sit',walkPh:0,cup:'desk',hot:true,look:0,buzz:0,phoneLit:0,badge:0,chat:[],code:[{n:9,s:1},{n:14,s:2}],typed:0,
  bubbles:[],splats:[],spawn:1.2,backlog:0,flooded:false,flood:0,floodT:0,pearl:0,toast:0,toastN:'87',startle:0,boss:0,jump:0,blink:0,blinkN:3,sip:0,sipN:4};
for(let i=0;i<4;i++)S.chat.push({r:i&1,w:6+(h2(i,5)*9|0),c:i%3});
let startCd=0;

function spawnBubble(fast,blocked,ft){
  let sx=22,sy=38;
  if(Math.random()<.3){const tw=[[43,40,60],[50,24,60],[60,12,50]][Math.random()*3|0];sx=tw[0];sy=tw[1]+Math.random()*(tw[2]-tw[1])}else S.pearl=.25;
  const b={x0:sx,y0:sy,t:0,dur:fast?.55:1.15,blocked,col:[S2,M1,N0][Math.random()*3|0]};
  if(blocked){let tx=14+Math.random()*46;if(tx>35&&tx<40)tx+=5;b.x1=tx;b.y1=clamp(ft+4+Math.random()*30,50,86);b.dur=.8}else{b.x1=75;b.y1=67}
  S.bubbles.push(b)}
function addChat(){S.chat.push({r:Math.random()<.25?1:0,w:5+(Math.random()*11|0),c:Math.random()*3|0});if(S.chat.length>8)S.chat.shift()}

function derive(){const fw=hRaw<24,h=hRaw,b=hRaw-24,d={fw,h,b};
  d.frostTop=fw?lerp(94,44,c01((h-15.2)/.7)):lerp(44,94,c01((b-7)/.7));
  d.frostDown=!fw; d.blinds=fw?c01((h-16)/3.2):1-c01((b-1.4)/2);
  d.hp=fw?h>=14.75:b<.65; d.reach=fw&&h>=14&&h<14.75?(h-14)/.75:0;
  d.code=fw?h>=14.7:b<7.7; d.typing=fw&&h>=15.4; d.deep=fw&&h>=21.5;
  let lamp=fw?(h>=18.4?1:0):(b<1.7?1:0);if(fw&&h>=18.4&&h<18.56){const q=(h-18.4)/.16;lamp=(q<.2||(q>.4&&q<.6)||q>.8)?1:.12}
  d.lamp=lamp; d.stretch=!fw&&b>=0&&b<1.3?Math.sin(c01(b/1.3)*Math.PI):0;
  d.wantShelf=!fw&&b>=3.8&&b<6.6; d.brew=!fw&&b>=4.6&&b<6.6; d.open=fw?h<21.5:b>=7.7;
  d.stripR=fw?h<19:b>=3.4;
  d.lf=fw?(h<18.6?0:h<19.4?(h-18.6)/.8*.7:h<21?.7:h<21.5?lerp(.7,.4,(h-21)/.5):lerp(.4,.08,c01((h-21.5)/1.9))):lerp(.08,0,c01(b/2.4));
  d.nightOut=fw?h>=18.3:b<2.7; d.boatLed=fw&&h>=17.5; d.tufts=fw?(h>=22?3:h>=20?1:0):(b<6.6?3:1);
  d.steam=fw?1-sstep(19.5,22.6,h):(S.hot?1:0); d.cups=fw?(h>=20?3:h>=16?2:1):(b>=10.5?1:b>=6.6?4:3);
  d.screenOn=true; return d}

/* ───────────── 模拟（30 帧） ───────────── */
function sim(dt,d){const T=S.T+=dt;
  for(const k of['look','buzz','phoneLit','pearl','toast','startle','boss','jump','sip'])if(S[k]>0)S[k]=Math.max(0,S[k]-dt);
  // 气泡
  const blocked=d.frostTop<72;
  if(!d.fw&&d.b>=7.7){if(!S.flooded){S.flooded=true;S.flood=Math.max(4,S.backlog);S.backlog=0;S.floodT=0}}else if(d.fw||d.b<7)S.flooded=false;
  if(S.flood>0){S.floodT-=dt;if(S.floodT<=0){S.floodT=.14;S.flood--;spawnBubble(true,false,0)}}
  else if(d.open&&!reduced){S.spawn-=dt;if(S.spawn<=0){S.spawn=1.5+Math.random()*1.1;spawnBubble(false,blocked,d.frostTop)}}
  for(const b of S.bubbles){b.t+=dt/b.dur;if(b.t>=1){b.dead=true;
    if(b.blocked){S.splats.push({x:b.x1,y:b.y1,t:0,col:b.col});S.backlog++}
    else{S.buzz=.5;S.phoneLit=2.6;S.badge=Math.min(9,S.badge+1);if(!d.hp&&S.pose==='sit')S.look=.9;if(!d.code)addChat()}}}
  S.bubbles=S.bubbles.filter(b=>!b.dead);
  for(const s of S.splats)s.t+=dt;S.splats=S.splats.filter(s=>s.t<1.9);
  if(S.look>0&&S.look<.3)S.badge=0;
  // 打字
  if(d.typing&&S.pose==='sit'&&S.startle<.7){S.typed+=(d.deep?14:8)*dt;const L=S.code[S.code.length-1];
    while(S.typed>=1){S.typed-=1;L.n++;if(L.n>=L.max){S.code.push({n:0,s:Math.random()*99|0,max:4+(Math.random()*15|0)});if(S.code.length>6)S.code.shift();break}}}
  // 走动
  const tx=d.wantShelf?157:96;
  if(S.pose==='sit'&&d.wantShelf){S.pose='walk';if(S.cup==='desk')S.cup='hand'}
  if(S.pose!=='sit'){const dx=tx-S.px,sp=(Math.abs(v)>.25||(!d.wantShelf&&d.b>7.2)||(d.wantShelf&&d.b>5.6&&Math.abs(dx)>4))?48:21;
    if(Math.abs(dx)>.6){S.px+=Math.sign(dx)*Math.min(Math.abs(dx),sp*dt);S.walkPh+=dt*sp*.36;S.pose='walk';S.dir=Math.sign(dx);if(!d.wantShelf&&S.cup==='machine')S.cup='hand'}
    else if(d.wantShelf){S.pose='stand';S.dir=1;S.px=tx;if(S.cup==='hand')S.cup='machine'}
    else{S.pose='sit';S.px=96;S.cup='desk'}}
  if(!d.fw){if(d.b<4.6)S.hot=false;else if(S.cup!=='desk'||d.b>=6.6)S.hot=true}else S.hot=true;
  // 喝咖啡 / 眨眼
  if(!d.fw&&d.b>=6.6&&S.pose==='sit'&&!reduced){S.sipN-=dt;if(S.sipN<=0){S.sipN=5+Math.random()*4;S.sip=1.3}}
  S.blinkN-=dt;if(S.blinkN<=0){S.blinkN=2+Math.random()*4;S.blink=.14}else if(S.blink>0)S.blink-=dt;
  // 打车排队提示
  if(d.fw&&!reduced&&x>.999){if(prevH<22.4&&d.h>=22.4){S.toast=3;S.toastN='87';S.phoneLit=3.2}if(prevH<23&&d.h>=23){S.toast=3;S.toastN='61';S.phoneLit=3.2}}
  prevH=hRaw}

/* ───────────── 绘制世界 ───────────── */
function bubbleSprite(bx,by,t,col){bx=Math.round(bx);by=Math.round(by);
  if(t<.25){I(bx,by,B3);return}if(t<.5){RI(bx,by,bx+1,by+1,B3);return}if(t<.72){RI(bx-1,by-1,bx+1,by,B3);I(bx-1,by+1,B3);return}
  RI(bx-1,by-2,bx+1,by-2,B3);RI(bx-2,by-1,bx+2,by,B3);I(bx-1,by+1,B3);I(bx+1,by-1,col);I(bx-1,by-1,M1)}
function steam(sx,sy,lv,T){if(lv<=0||reduced)return;for(let i=0;i<3;i++){const ph=(T*3.2+i*2.7)%8,yy=Math.round(sy-ph),xx=Math.round(sx+Math.sin(T*1.7+i*2+ph*.6)*1.3);
  if(bay(xx+i,yy)<(1-ph/8)*lv*.9)P(xx,yy,WHITE)}}

function drawYellowCraneTower(d){
  const lit=d.nightOut,cx=24;
  const roof=mt(A1,A1,A0,F1),wall=mt(B2,A2,A0,F1),wood=mt(A0,A0,F2,F0);
  const edge=lit?A3:A2;
  const stroke=(x1,y1,x2,y2,color)=>LN(x1,y1,x2,y2,K(color));
  // Stone terrace and the five diminishing roof tiers fit the left window pane.
  R(12,72,36,74,mt(B1,A1,M0,F2));R(15,70,33,71,mt(B2,A2,M1,F2));
  const tiers=[[26,7],[35,8],[44,9],[53,10],[62,12]];
  for(let i=0;i<tiers.length;i++){
    const[y,w]=tiers[i],body=w-3,bottom=i===4?69:y+5;
    R(cx-body,y+1,cx+body,bottom,wall);
    R(cx-body,y+1,cx-body,bottom,wood);R(cx+body,y+1,cx+body,bottom,wood);
    for(let xx=cx-body+2;xx<cx+body;xx+=3){
      R(xx,y+2,xx,bottom-1,wood);
      if(lit)I(xx,y+2,A2);
    }
    // Curved tiled roof: raised corners, a central ridge and a continuous eave.
    for(let yy=y-4;yy<=y;yy++){
      const half=Math.round(lerp(2,w-2,(yy-(y-4))/4));
      R(cx-half,yy,cx+half,yy,roof);
    }
    stroke(cx-w,y-2,cx-w+2,y,edge);
    stroke(cx-w+2,y,cx+w-2,y,edge);
    stroke(cx+w-2,y,cx+w,y-2,edge);
    stroke(cx-2,y-4,cx+2,y-4,edge);
    if(lit){
      stroke(cx-body,y+1,cx-body,bottom,A2);
      stroke(cx+body,y+1,cx+body,bottom,A2);
      stroke(cx-body,bottom,cx+body,bottom,A2);
      for(let xx=cx-w;xx<=cx+w;xx+=3)E(xx,y,1,.66,.22,.85);
      E(cx,y+3,1,.55,.18,.65);
    }else{
      // Red-brown balcony rails distinguish the pavilion from a stacked roof icon.
      LN(cx-body,bottom,cx+body,bottom,wood);
    }
  }
  stroke(cx,18,cx,21,edge);I(cx,17,lit?A3:A1);
  // The tiny dark plaque sits below the upper roof; no illegible fake lettering.
  RI(cx-2,28,cx+2,30,lit?F0:A0);I(cx-1,29,edge);I(cx+1,29,edge);
  if(lit){stroke(12,72,36,72,A2);E(cx,69,1,.65,.2,1.2);}
}

function drawOutdoor(d,T,dayL){const{fw,h,b}=d;clip(10,8,64,93);
  const SKYL=mt(B2,A3,fw?N0:N1,F1);
  for(let y=8;y<=93;y++){const g=c01((y-8)/58);for(let xx=10;xx<=64;xx++){const q=bay(xx,y);P(xx,y,g<.5?(q<g*2?SKYM:SKYT):(q<(g-.5)*2?SKYL:SKYM))}}
  // 太阳
  let sun=null;if(fw&&h>15.4&&h<18.5)sun=[15,28+(h-15.4)/3.1*42,h>17?A2:A3];else if(!fw&&b>2.5&&b<6.2)sun=[33,73-(b-2.5)*18,b<3.1?A2:A3];
  if(sun){const[sx,sy,sc]=sun;for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++)if(xx*xx+yy*yy<=10)I(sx+xx,sy+yy,sc);if(sy<92)E(sx,sy,1,.75,.4,4)}
  // 远云
  [[.9,5,14,13],[.55,48,25,10],[.7,80,34,16]].forEach(([sp,off,cy,w])=>{const cx=((T*sp+off)%110)-18;R(cx+2,cy,cx+w-3,cy,CLOUD);R(cx,cy+1,cx+w-1,cy+2,CLOUD);R(cx+1,cy+3,cx+w-2,cy+3,CLOUDS)});
  // 浦西远景 + 外滩
  for(let xx=10;xx<=64;xx++){const top=66-(4+(h2(Math.floor(xx/3),7)*9|0));for(let y=top;y<=68;y++)P(xx,y,FARB);
    if(d.lf>0)for(let y=top+1;y<62;y+=2)if(h2(xx,y)<d.lf*.5)I(xx,y,A2)}
  const BH_=[3,3,4,4,6,4,4,5,5,3,3,5,7,5,5,4,4,4,6,6,10,6,4,4,5,5,3,3,4,4,5,5,3,3,6,6,4,4,3,3,5,5,4,4,3,3,4,4,6,6,3,3,4,4,3];
  for(let xx=10;xx<=64;xx++){const top=68-BH_[xx-10],on=fw&&h>=17.5&&(h<22||(xx-10)/27>(h-22)/.3);
    for(let y=top;y<=68;y++){if(on)I(xx,y,y===top?A3:((xx+y)&1?A1:A0));else P(xx,y,BUND)}
    if(on){E(xx,top,1,.7,.3,.9);if(bay(xx,69)<.6)I(xx,69,A1)}}
  // 江
  R(10,69,64,80,RIV);
  for(let y=70;y<=80;y++)for(let xx=10;xx<=64;xx++){if(h2(xx+Math.floor(T*1.3+y*.7),y)<.1)P(xx,y,RIVH);
    if(!fw&&b>2.6&&b<4.8&&Math.abs(xx-33)<5+(y-69)*.4&&h2(xx,y+Math.floor(T*6))<.35&&bay(xx,y)<.6)I(xx,y,A3);
    if(sun&&fw&&h>16.6&&Math.abs(xx-15)<3+(y-69)*.3&&h2(xx,y+Math.floor(T*5))<.4)I(xx,y,A3)}
  // 船
  {const bx=Math.round(((T*1.1+20)%82)-6),by=73;R(bx,by,bx+8,by+1,BOAT);R(bx+2,by-1,bx+6,by-1,BOAT);
   if(d.boatLed)for(let i=1;i<8;i++){I(bx+i,by,((i+Math.floor(T*4))%3)?N0:N1);E(bx+i,by,1,.35,.6,.8)}
   const cx=Math.round(70-((T*.8+50)%84)),cy=78;R(cx,cy,cx+6,cy,BOAT);R(cx+1,cy-1,cx+4,cy-1,BOAT);if(d.boatLed)for(let i=1;i<5;i++)I(cx+i,cy-1,((i+Math.floor(T*3))&1)?A3:N1);
   if(!fw&&b>5.3&&b<5.95){const fx=Math.round(66-(b-5.3)/.65*72),fy=75;R(fx,fy,fx+11,fy+1,BOAT);R(fx,fy+1,fx+11,fy+1,BXS);R(fx+2,fy-2,fx+8,fy-1,BOAT);R(fx+5,fy-4,fx+5,fy-3,DARK)}}
  // 黄鹤楼：五层飞檐、赭色楼身；暖金灯线沿屋脊、檐口和立柱勾边。
  drawYellowCraneTower(d);
  // 绿地与马路
  R(10,81,64,93,GRN);for(let xx=10;xx<=64;xx++){if(h2(xx,3)<.55)R(xx,81,xx,82+(h2(xx,4)*3|0),TREE)}
  R(10,86,64,87,PROM);R(10,89,64,91,ROAD);
  if(d.nightOut)for(let xx=13;xx<=64;xx+=9){I(xx,88,A2);E(xx,88,1,.7,.3,.5)}
  for(let i=0;i<6;i++){const dir=i&1?1:-1,sp=4+h2(i,2)*5,pos=((T*sp+i*17)%64),cxx=Math.round(dir>0?8+pos:66-pos),cy=dir>0?91:89;
    if(d.nightOut){I(cxx,cy,dir>0?N0:A3);I(cxx+1,cy,dir>0?A3:N0)}else{I(cxx,cy,i%3?B3:A2);I(cxx+1,cy,F1)}}
  // 三件套
  const flash=!fw&&(Math.abs(b-3.05)<.035||Math.abs(b-3.38)<.03);
  const tp=(xx,y,litSide,line)=>{P(xx,y,line?TLN:litSide?TL:TD);if(flash&&litSide&&(xx+y)%9<2)I(xx,y,B3);
    if(d.lf>0&&!line&&((xx^y)&1)&&h2(xx,y)<d.lf*.8){const q=h2(y,xx);I(xx,y,q<.2?B2:q<.6?A3:A2);E(xx,y,1,.75,.4,.35)}};
  LN(43,24,43,29,TRIM);for(let y=30;y<=93;y++){const hw=y<37?1:y<47?2:3;for(let xx=43-hw;xx<=43+hw;xx++)tp(xx,y,xx<43,(y-30)%5===0)}
  for(let y=16;y<=93;y++){const xl=y<42?48:47,xr=y<42?52:53;for(let xx=xl;xx<=xr;xx++){if((y===18||y===19)&&xx>=49&&xx<=51)continue;if(y===20&&xx===50)continue;tp(xx,y,xx<=49,xx===xr&&y>30)}}
  for(let y=8;y<=93;y++){const w=6+Math.min(4,(y-8)>>3),xl=60-Math.ceil(w/2);for(let xx=xl;xx<xl+w;xx++)tp(xx,y,xx<59,((xx*2+(y>>1))%7)<2)}
  if(d.nightOut)[[59,12],[61,15],[58,19],[60,23],[62,27]].forEach(([a,c],i)=>{if(i<4||h2(i,Math.floor(T/7))<.6){I(a,c,A3);E(a,c,1,.75,.4,1.2)}});
  // 近云：经常遮住上海中心的楼顶
  {const cx=Math.round(50+Math.sin(T*.05)*7);R(cx+2,9,cx+11,9,CLOUD);R(cx,10,cx+14,11,CLOUD);R(cx+1,12,cx+12,12,CLOUDS);
   const fx=Math.round(((T*1.3+60)%160)-30);R(fx+2,29,fx+9,29,CLOUD);R(fx,30,fx+12,31,CLOUD);R(fx+2,32,fx+10,32,CLOUDS)}
  // 江鸥 / 飞机
  if(!reduced){if(dayL>.5){const c=(T+3)%15;if(c<5){const gx=Math.round(8+c*12),gy=Math.round(26+Math.sin(c*2)*4),up=Math.floor(T*5)&1;P(gx,gy,WHITE);P(gx-1,gy+(up?-1:1),WHITE);P(gx+1,gy+(up?-1:1),WHITE)}}
    else if(d.nightOut){const c=(T+5)%24;if(c<14){const ax=Math.round(66-c*4.2),ay=Math.round(11+c*.25);I(ax,ay,F3);if(Math.floor(T*2.5)&1)I(ax+1,ay,N0)}}}
  // 无人机
  if(fw&&h>=19.6&&h<21.2){const bl=d.blinds>.9?.3:1;DRONES.forEach((o,i)=>{let px,py,vis=true;const jx=reduced?0:Math.sin(T*2+i)*.4,jy=reduced?0:Math.cos(T*1.7+i*1.3)*.4;
    const wx=14+o.r*46+Math.sin(T*.7+i)*3,wy=16+o.r2*28+Math.cos(T*.9+i*2)*2;
    if(reduced){px=o.gx;py=o.gy}
    else if(h<20){const q=c01((h-19.6)/.25),f=sstep(19.86,20,h);px=lerp(lerp(12+o.r*50,wx,q),o.gx,f);py=lerp(lerp(76,wy,q),o.gy,f)}
    else if(h<20.9){px=o.gx+(h2(i,Math.floor(T*2))<.04?jx*2:0);py=o.gy}
    else{const f=sstep(20.9,21.03,h);px=lerp(o.gx,o.hx,f)+jx*(f<1?1:0);py=lerp(o.gy,o.hy,f)+jy*(f<1?1:0);vis=o.r>(h-21.06)/.14}
    if(vis){const c=h>=20.9?N1:(i%4===0?N1:B3);I(px,py,c);E(px,py,c===B3?.8:1,c===B3?.9:.4,c===B3?1:.7,1.6*bl)}})}
  // 被挡住的气泡（还在窗外飞）
  for(const o of S.bubbles)if(o.blocked){const t=o.t;bubbleSprite(lerp(o.x0,o.x1,t),lerp(o.y0,o.y1,t)-Math.sin(t*Math.PI)*8,t,o.col)}
  // 雾化
  const ft=Math.round(d.frostTop);
  if(ft<94){snap.set(buf);for(let y=Math.max(8,ft);y<=93;y++)for(let xx=39;xx<=64;xx++){const e=d.frostDown?y-ft:y-ft;
      if(bay(xx,y)<(e<2?.4:.72))P(xx,y,FROST);else I(xx,y,snap[(clamp(y-y%3+1,8,93)+MG)*BW+clamp(xx-xx%3+1,10,64)+MG])}
    if(ft>8&&ft<93)for(let xx=39;xx<=64;xx++)if(xx&1)P(xx,ft,WHITE)}
  // 撞在玻璃上的气泡
  for(const s of S.splats){const sx=Math.round(s.x),t=s.t;
    if(t<.09){RI(sx-3,s.y-3,sx+3,s.y+2,B3);E(sx,s.y,1,1,1,5)}
    else{const sy=Math.round(s.y+Math.max(0,t-.25)*9),fade=1-c01((t-.9)/1);for(let xx=-3;xx<=3;xx++)for(let yy=0;yy<2;yy++)if(Math.abs(xx)<3||yy===0)if(bay(sx+xx,sy+yy)<fade)I(sx+xx,sy+yy,B3);
      if(fade>.5)I(sx+2,sy,s.col);for(let yy=Math.round(s.y);yy<sy;yy+=2)if(bay(sx,yy)<fade*.5)I(sx,yy,B2)}}
  clipAll()}

function drawPersonSit(d,T){const lean=d.deep?1:0,st=S.startle>.6&&!reduced,cx=96+lean,hy=st?-2:(d.stretch>.3?1:0);
  // 上身
  R(cx-7,61,cx+7,62,SHIRT);R(cx-8,63,cx+8,81,SHIRT);R(cx-8,63,cx-8,81,SHIRTS);R(cx-1,64,cx,80,SHIRTS);
  P(cx-4,66,SHIRTS);P(cx+4,70,SHIRTS);P(cx-3,74,SHIRTS);
  const ty=d.typing&&!st&&S.pose==='sit'?(Math.floor(T*(d.deep?9:6))&1):-1;
  if(d.stretch>.05){const u=d.stretch;LN(cx-8,63,cx-10-u*2,63-u*17,SHIRT,2);LN(cx+7,63,cx+9+u*2,63-u*17,SHIRT,2);R(cx-11-u*2,61-u*17,cx-9-u*2,62-u*17,SKIN);R(cx+9+u*2,61-u*17,cx+11+u*2,62-u*17,SKIN)}
  else if(d.reach>0){const q=Math.sin(c01(d.reach/.6)*Math.PI);R(cx-11,64,cx-9,73,SHIRT);LN(cx+8,65,cx+9+q*14,66,SHIRT,2);R(cx+10+q*14,65,cx+11+q*14,66,SKIN)}
  else if(S.sip>0){const q=Math.sin(c01(S.sip/1.3)*Math.PI);R(cx-11,64,cx-9,73,SHIRT);LN(cx+8,66,cx+9,66-q*8,SHIRT,2);
    R(cx+6,60-q*4,cx+8,63-q*4,WHITE);steam(cx+7,58-q*4,1,T)}
  else{R(cx-11,64,cx-9,72+(ty===0?1:0),SHIRT);R(cx+9,64,cx+11,72+(ty===1?1:0),SHIRT);R(cx-11,64,cx-11,72,SHIRTS);
    P(cx-10+(ty===0?-1:0),73,SHIRTS);P(cx+10+(ty===1?1:0),73,SHIRTS)}
  // 椅背（网布）
  for(let y=63;y<=81;y++)for(let xx=89;xx<=103;xx++){if(y===63||xx===89||xx===103||y===81)P(xx,y,DARK);else if((xx+y)&1)P(xx,y,DARK3)}
  // 挂绳
  R(cx-2,60,cx-2,62,LANY);R(cx+2,60,cx+2,62,LANY);
  // 头
  const look=S.look>0&&!st,hx=cx-(look?1:0),y0=51+hy;
  R(cx-1,60+hy,cx+1,60,SKIN);
  R(hx-3,y0,hx+3,y0,HAIR);R(hx-4,y0+1,hx+4,y0+8,HAIR);R(hx-3,y0+8,hx+3,y0+8,HAIR);P(hx-4,y0+8,SKINS);P(hx+4,y0+8,SKINS);
  R(hx-3,y0+1,hx-1,y0+1,HAIRH);P(hx-3,y0+2,HAIRH);
  if(look){R(hx-5,y0+3,hx-4,y0+7,SKIN);P(hx-6,y0+5,SKIN);P(hx-5,y0+4,HAIR);P(hx+5,y0+5,SKIN)}else{R(hx-5,y0+4,hx-5,y0+5,SKIN);R(hx+5,y0+4,hx+5,y0+5,SKIN)}
  if(d.tufts>0)P(hx+1,y0-1,HAIR);if(d.tufts>2){P(hx-2,y0-1,HAIR);P(hx+3,y0-1,HAIR);P(hx+3,y0-2,HAIR);P(hx-4,y0+1,HAIR);P(hx-5,y0+2,HAIR)}
  // 耳机
  if(d.hp&&!(d.reach>0)){if(st){R(cx-5,60,cx+5,61,WHITE);R(cx-6,60,cx-5,62,WHITES);R(cx+5,60,cx+6,62,WHITES)}
    else{R(hx-3,y0-1,hx+3,y0-1,WHITE);P(hx-4,y0,WHITE);P(hx+4,y0,WHITE);R(hx-6,y0+2,hx-5,y0+7,WHITE);R(hx+5,y0+2,hx+6,y0+7,WHITE);R(hx-6,y0+6,hx-5,y0+7,WHITES);R(hx+5,y0+6,hx+6,y0+7,WHITES)}}
  // 屏幕勾边
  if((cA>=2||cB>=2)&&(cA>=2?1-cT:cT)+(cB>=2&&cA>=2?cT:0)>.4){for(let y=y0+1;y<=y0+7;y++)I(hx+4,y,y&1?M1:M2);I(cx+5,61,M2);I(cx+6,61,M2);I(cx+7,62,M1);for(let y=64;y<=70;y+=1)if(y&1)I(cx+11,y,M1)}
  if(st){RI(cx,40,cx+1,45,N0);RI(cx,47,cx+1,48,N0)}}

function drawPersonStand(d,T){const dir=S.dir||1,walking=S.pose==='walk',ph=S.walkPh;
  let fy=104;if(walking&&Math.abs(Math.sin(ph))>.75)fy-=1;if(S.jump>0&&!reduced){const q=1-S.jump/.45;fy-=Math.round(Math.sin(q*Math.PI)*5)}
  const sx=Math.round(S.px),sw_=walking?Math.sin(ph):0;
  // 影子
  for(let xx=-6;xx<=6;xx++)if((xx+sx)&1)V(sx+xx,105,shdI);
  // 腿
  LN(sx-1,fy-22,sx-1+Math.round(sw_*4),fy-1,PANTS,3);LN(sx-1,fy-22,sx-1-Math.round(sw_*4),fy-1,DARK2,3);
  R(sx-1+Math.round(sw_*4),fy-1,sx+2+Math.round(sw_*4)+dir,fy,HAIR);R(sx-1-Math.round(sw_*4),fy-1,sx+2-Math.round(sw_*4)+dir,fy,HAIR);
  // 身体
  R(sx-3,fy-42,sx+3,fy-22,SHIRT);R(sx-3*dir,fy-42,sx-3*dir,fy-22,SHIRTS);R(sx-2,fy-43,sx+2,fy-43,SHIRT);
  LN(sx+2*dir,fy-42,sx+2*dir,fy-36,LANY);P(sx+2*dir,fy-35,WHITE);P(sx+2*dir,fy-34,WHITE);
  // 手臂
  if(S.cup==='hand'){LN(sx,fy-40,sx+dir*2,fy-33,SHIRTS,2);LN(sx+dir*2,fy-33,sx+dir*5,fy-32,SHIRTS,2);P(sx+dir*6,fy-32,SKIN);
    R(sx+dir*6-1,fy-36,sx+dir*6+1,fy-33,WHITE);steam(sx+dir*6,fy-38,S.hot?1:0,T)}
  else if(S.pose==='stand'){LN(sx,fy-40,sx+dir*8,fy-44,SHIRTS,2);P(sx+dir*9,fy-44,SKIN)}
  else{LN(sx,fy-40,sx-Math.round(sw_*3),fy-28,SHIRTS,2);P(sx-Math.round(sw_*3),fy-27,SKIN)}
  // 头
  R(sx-1,fy-45,sx+1,fy-44,SKIN);R(sx-3,fy-53,sx+3,fy-46,SKIN);R(sx-3,fy-54,sx+3,fy-51,HAIR);R(sx-4*dir+(dir>0?0:-0),fy-53,sx-2*dir,fy-47,HAIR);
  R(Math.min(sx-3*dir,sx-4*dir),fy-53,Math.max(sx-3*dir,sx-4*dir),fy-48,HAIR);P(sx+3*dir,fy-51,SKIN);
  if(!(S.blink>0))P(sx+2*dir,fy-49,HAIR);P(sx+4*dir,fy-48,SKIN);P(sx-1*dir,fy-48,SKINS);
  if(d.tufts>0){P(sx,fy-55,HAIR);if(d.tufts>2){P(sx-2*dir,fy-55,HAIR);P(sx-3*dir,fy-56,HAIR)}}
  if(S.jump>0&&!reduced){RI(sx,fy-64,sx+1,fy-59,N0);RI(sx,fy-57,sx+1,fy-56,N0)}}

function drawWorld(d){const T=S.T,{fw,h,b}=d,hh=((hRaw%24)+24)%24;cols(hh);clipAll();
  for(const c of lg)c.fill(0);
  const LV=[1,.6,.15,0],dayL=lerp(LV[cA],LV[cB],cT),dusk=(cA===1?1-cT:0)+(cB===1?cT:0);
  // 墙、天花板、地面
  R(-MG,-MG,W+MG-1,H+MG-1,WALL);R(-MG,-MG,W+MG-1,3,CEIL);for(let xx=-12;xx<W+MG;xx+=12)R(xx,-MG,xx,3,CEILL);R(-MG,-6,W+MG-1,-6,CEILL);
  for(let xx=-MG;xx<W+MG;xx++){const on=xx<96||d.stripR;for(let y=4;y<=6;y++){if(on)I(xx,y,y===6?B2:B3);else P(xx,y,STRIPOFF)}if(on&&xx>=0&&xx<W&&(xx&1))E(xx,5,.9,.95,1,.34)}
  R(-MG,92,W+MG-1,95,BASEB);
  for(let y=96;y<H+MG;y++){const dd=y-96,w=9+dd*.8,row=dd<2?0:dd<5?1:dd<9?2:dd<14?3:dd<20?4:5,seam=dd===2||dd===5||dd===9||dd===14||dd===20;
    for(let xx=-MG;xx<W+MG;xx++){const u=(xx-96)/w+50,ci=Math.floor(u);P(xx,y,seam||(u-ci)<1/w?CARL:((ci+row)&1?CARA:CARB))}}
  // 地上的日光 / 城市夜光 / 无人机光条
  const drone=fw&&h>19.85&&h<21.1;
  for(let y=96;y<H+MG;y++){const dd=y-96,xa=Math.round(12+dd*1.1),xb=Math.round(64+dd*1.75),mid=Math.round((xa+xb)/2);
    for(let xx=xa;xx<=xb;xx++){if(Math.abs(xx-mid)<1)continue;
      if(dayL>.08){if(d.blinds>.55&&dd%3)continue;if(d.blinds>.1&&d.blinds<=.55&&dd<d.blinds*14)continue;if(d.frostTop<70&&bay(xx,y)>.55)continue;if(bay(xx+1,y+2)<dayL*1.3)V(xx,y,dusk>.5?(i=>bay(xx,y)<.5?A2:litI(i)):litI)}
      else if(d.nightOut&&bay(xx,y)<.22)V(xx,y,litI);
      if(drone&&!reduced&&dd%4===1&&h2(dd,Math.floor(T*7))<.55&&bay(xx,y)<.7)I(xx,y,M1)}}
  // 窗外
  drawOutdoor(d,T,dayL);
  // 天光进光场
  if(dayL>.02){const bb=8+d.blinds*86;for(let y=10;y<=92;y+=3)for(let xx=11;xx<=63;xx+=3){const f=(y<bb?.22:1)*(y>d.frostTop?.85:1);E(xx,y,lerp(.75,1,dusk),lerp(.85,.7,dusk),lerp(1,.45,dusk),dayL*.9*f)}}
  // 窗框、百叶
  R(8,6,66,7,FRAME);R(8,6,9,95,FRAME);R(65,6,66,95,FRAME);R(37,8,38,93,FRAME);
  for(let xx=8;xx<=66;xx++){P(xx,94,xx&1?GRILLE:FRAME);P(xx,95,GRILLE)}
  R(10,8,64,9,SLATS);
  {const bot=8+Math.round(d.blinds*86),leftBot=Math.min(bot,15);clip(10,8,64,93);
   for(let y=8;y<bot;y++)if((y-8)%3!==2){const slat=(y-8)%3?SLATS:SLAT;R(39,y,64,y,slat);if(y<leftBot)R(10,y,36,y,slat)}
   if(d.blinds>0){if(bot<=93)R(39,bot-1,64,bot,SLATS);R(10,leftBot-1,36,leftBot,SLATS)}clipAll()}
  // 白板
  R(75,23,93,37,ALU);R(76,24,92,36,WHITE);
  [[79,2,BXS],[81,3,BXM],[83,5,BXS],[85,7,BXM]].forEach(([xx,hg,m])=>R(xx,35-hg,xx,34,m));LN(78,33,89,26,NN);P(88,26,NN);P(89,27,NN);R(78,25,82,25,DARK3);
  // 隔断
  R(68,42,158,43,ALU);R(68,44,158,95,PART);R(98,44,98,95,PARTL);R(128,44,128,95,PARTL);
  [[70,48,NA],[75,49,NN],[80,48,NS],[71,54,NM],[77,54,NA],[84,53,WHITE]].forEach(([a,c,m])=>R(a,c,a+3,c+3,m));
  P(85,56,NN);P(86,54,NN);P(86,55,NN);P(86,56,NN);P(87,55,NN);P(76,50,DARK3);P(77,51,DARK3);P(81,50,DARK3);
  // 隔断顶上的空纸杯
  for(let i=0;i<d.cups;i++){const a=104+i*5;R(a,38,a+2,41,WHITE);P(a,41,WHITES);P(a+2,38,WHITES);R(a,39,a+2,39,BXA)}
  // 台灯的光
  const lamp=d.lamp;
  if(lamp>0){for(let y=57;y<=69;y++){const cxx=144-(y-57)*.15,hw=4+(y-57)*1.05;for(let xx=Math.floor(cxx-hw);xx<=cxx+hw;xx++){if(xx>158)continue;const q=Math.abs(xx-cxx)/hw;
      if(lamp<.5){if(bay(xx,y)<.3)I(xx,y,A1);continue}I(xx,y,q<.55?A3:bay(xx,y)<(1-q)*2.2?A3:A2);if((xx&1)&&(y&1))E(xx,y,1,.72,.36,lamp*2.2)}}}
  // 桌下、桌面
  R(68,72,157,95,UNDER);
  R(68,70,157,70,DESK);R(68,71,157,71,DESKE);R(69,72,70,95,DESKE);
  if(lamp>.5){for(let xx=126;xx<=157;xx++){const q=Math.abs(xx-144)/16;I(xx,70,q<.6?A3:A2);if(bay(xx,71)<1-q)I(xx,71,A1)}}
  R(148,72,157,95,CAB);R(148,79,157,79,CABL);R(148,87,157,87,CABL);R(148,72,148,95,CABL);[75,83,91].forEach(y=>R(151,y,154,y,CABL));
  R(138,80,146,95,DARK);R(138,80,138,95,DARK2);R(140,86,144,86,DARK2);R(140,89,144,89,DARK2);I(140,83,(Math.floor(T*3)%5<3||reduced)?S3:S0);if(h2(Math.floor(T*9),1)<.4&&!reduced)I(142,83,A2);
  R(72,86,79,95,BXM);R(72,86,79,86,DARK3);R(73,83,78,85,WHITE);R(74,82,76,82,WHITES);LN(77,80,79,83,TRUNK);
  // 显示器
  R(123,63,126,67,DARK2);R(119,68,130,69,DARK2);R(112,46,137,62,DARK);
  if(!d.code){RI(113,47,136,61,B3);RI(113,47,136,48,M1);I(115,47,B3);let y=59;for(let i=S.chat.length-1;i>=0&&y>=50;i--,y-=3){const m=S.chat[i];
      if(m.r)RI(135-m.w,y,134,y+1,S2);else{RI(115,y,114+m.w,y+1,[M2,M3,B1][m.c]);I(114,y,[N0,A2,M0][m.c])}}
    for(let y=47;y<=61;y+=2)for(let xx=113;xx<=136;xx+=2)E(xx,y,.9,.95,1,1.5)}
  else{RI(113,47,136,61,F0);RI(113,47,136,47,F1);I(114,47,N0);I(116,47,A2);const n=S.code.length;
    S.code.forEach((L,i)=>{const y=49+i*2,ind=(L.s%3)*2;for(let k=0;k<L.n&&k<20-ind;k++){if((k+L.s)%5===4)continue;I(115+ind+k,y,k<3?N1:(k+L.s)%7<2?A2:(L.s&1)?S2:M2)}
      if(i===n-1&&(Math.floor(T*2.5)&1||reduced))I(115+ind+Math.min(L.n,19-ind),y,B3)});
    for(let y=47;y<=61;y+=2)for(let xx=113;xx<=136;xx+=2)E(xx,y,.45,.6,1,.85)}
  I(137,45,M1);I(138,46,M1);I(138,47,M1);R(138,48,140,52,WHITE);P(139,49,LANY);P(139,50,LANY);R(138,48,140,48,LANY);
  // 键盘、鼠标、小物
  R(100,68,111,69,WHITES);for(let xx=101;xx<=110;xx+=2)P(xx,68,DARK3);R(114,69,115,69,WHITES);
  // 手机
  {const jx=S.buzz>0&&!reduced?(Math.floor(T*30)&1?1:-1):0,lit=S.phoneLit>0;R(71+jx,68,76+jx,69,DARK);if(lit){RI(72+jx,68,75+jx,68,B3);E(73,67,.9,.95,1,2.5)}
   if(S.badge>0)I(76+jx,67,N0);
   if(S.toast>0){const up=Math.min(1,(3-S.toast)*6,S.toast*6),ty=Math.round(60-up*2);RI(69,ty,77,ty+6,B3);RI(69,ty,77,ty,M2);I(73,ty+7,B3);
     [...S.toastN].forEach((ch,ci)=>{const g=DIG[ch];for(let i=0;i<15;i++)if(g[i]==='1')I(70+ci*4+i%3,ty+1+(i/3|0),F0)});E(73,ty+3,.9,.95,1,4)}}
  // 咖啡杯（桌上）
  if(S.cup==='desk'&&!(S.sip>0)){R(81,66,84,69,WHITE);P(85,67,WHITES);P(85,68,WHITES);R(81,66,84,66,BASKD);steam(82.5,64,d.steam,T)}
  // 枸杞保温杯
  R(88,63,90,69,GLASSM);R(88,62,90,62,DARK2);P(89,66,NN);P(88,68,NN);P(90,67,NN);P(89,69,BXA);
  // 台灯
  R(145,68,150,69,DARK);R(147,58,147,67,DARK);LN(147,58,144,56,DARK);R(142,52,145,52,DARK2);R(141,53,146,53,DARK2);R(140,54,147,55,DARK2);
  if(lamp>0){RI(141,56,146,56,lamp>.5?A3:A1);E(144,57,1,.75,.4,lamp*6)}
  // 耳机（桌上 / 伸手去拿）
  if(!d.hp||d.reach>0){let ex=140,ey=66;if(d.reach>0){const q=c01((d.reach-.3)/.6);ex=lerp(140,103,q);ey=lerp(66,57,q)}
    if(!d.fw&&d.b>=.65&&d.b<1.3){/* 刚摘下 */}
    ex=Math.round(ex);ey=Math.round(ey);R(ex,ey,ex+4,ey,WHITE);R(ex,ey+1,ex,ey+3,WHITE);R(ex+4,ey+1,ex+4,ey+3,WHITE);P(ex,ey+3,WHITES);P(ex+4,ey+3,WHITES)}
  // 文件架
  R(162,32,190,95,SHELFIN);R(162,32,163,95,SHELF);R(189,32,190,95,SHELF);[32,48,64,80,94].forEach(y=>R(162,y,190,y+(y===94?1:0),SHELF));
  R(167,38,176,47,BAG);R(167,38,176,38,BASKD);P(170,36,BASKD);P(173,36,BASKD);R(170,37,173,37,BASKD);R(170,42,173,43,BXN);
  R(180,43,186,44,WHITE);R(180,45,187,45,BXM);R(181,46,186,47,WHITE);
  R(166,53,173,63,DARK2);R(166,52,172,52,DARK3);R(166,53,166,63,DARK3);R(168,57,172,60,DARK);R(166,62,174,63,DARK);
  const mOn=d.wantShelf&&S.pose==='stand';I(172,54,mOn?(d.brew?(Math.floor(T*4)&1?A3:A1):S3):S0);if(mOn)E(172,54,1,.8,.4,2);
  if(S.cup==='machine'){R(169,59,171,61,WHITE);if(d.brew){I(170,58,A0);steam(170,56,1,T);steam(167,50,.8,T+3)}}
  R(178,55,183,63,GLASSM);R(178,54,183,54,DARK2);[[179,57,BXA],[181,58,BXN],[180,60,BXS],[182,61,BXA],[179,62,BXN],[182,57,BXS]].forEach(([a,c,m])=>P(a,c,m));
  [BXM,BXA,BXS,BXN,BXM,WHITES].forEach((m,i)=>{const a=165+i*4;R(a,67+(i%2),a+2,79,m);P(a+1,71,WHITE);P(a+1,72,WHITE)});
  for(let y=85;y<=93;y++)for(let xx=165;xx<=176;xx++)P(xx,y,(xx+y)&1?BASK:BASKD);R(165,85,176,85,BASKD);
  LN(180,83,182,93,BXS,2);R(183,83,185,93,BXA);R(186,82,187,93,BXM);
  // 发财树
  R(172,27,179,31,WHITES);R(173,26,178,26,WHITE);LN(175,18,176,25,TRUNK);LN(176,18,175,25,TRUNK);
  [[171,10,6],[177,8,6],[174,5,7],[168,14,5],[180,13,6]].forEach(([a,c,w],i)=>{R(a,c,a+w-1,c+3,LEAF);R(a+1,c-1,a+w-2,c-1,LEAF);R(a+1,c,a+w-3,c+1,LEAFL);if(i===1||i===3){P(a+w-1,c+3,LEAFY);P(a+w-2,c+3,LEAFY);P(a,c+2,LEAFY)}});
  P(167,19,LEAFY);P(182,20,LEAFY);
  // 椅垫、椅子
  for(let y=98;y<=108;y++)for(let xx=74;xx<=118;xx++){const q=((xx-96)/22)**2+((y-103)/5.5)**2;if(q<1&&((xx+y)&1))P(xx,y,MAT)}
  for(let xx=-7;xx<=7;xx++)if((xx+96)&1)V(96+xx,104,shdI);
  LN(96,99,88,102,DARK);LN(96,99,104,102,DARK);R(95,99,97,102,DARK);P(88,103,HAIR);P(104,103,HAIR);P(96,103,HAIR);R(95,88,97,98,DARK2);
  R(87,82,105,85,DARK);R(87,82,105,82,DARK2);R(86,74,87,79,DARK);R(105,74,106,79,DARK);
  if(S.pose==='sit')drawPersonSit(d,T);
  else{for(let y=63;y<=81;y++)for(let xx=89;xx<=103;xx++){if(y===63||xx===89||xx===103||y===81)P(xx,y,DARK);else if((xx+y)&1)P(xx,y,DARK3)}drawPersonStand(d,T)}
  // 灰尘
  if(!reduced&&dayL>.4&&d.blinds<.8)for(let i=0;i<6;i++){const xx=24+h2(i,1)*56+Math.sin(T*.3+i*2)*5,y=40+((h2(i,2)*60+T*(1.2+i*.2))%62);if(xx>12+((y-40)*.5)&&Math.floor(T*2+i)%4)V(xx,y,litI)}
  // 飞进来的气泡
  for(const o of S.bubbles)if(!o.blocked){const t=o.t;bubbleSprite(lerp(o.x0,o.x1,t),lerp(o.y0,o.y1,t)-Math.sin(t*Math.PI)*16,t,o.col)}
  // 老板路过
  if(S.boss>0&&!reduced){const q=1-S.boss/.5,bx=Math.round(-50+q*290);for(let y=78;y<H+MG;y++)for(let xx=bx-26;xx<=bx+26;xx++){const dx=xx-bx,inH=dx*dx+(y-90)*(y-90)<150,inB=y>100&&Math.abs(dx)<14+(y-100)*1.6;
      if((inH||inB)&&((xx+y)&1))I(xx,y,F0)}}
  finishLight();
  for(let i=0,j=0;i<buf.length;i++,j+=4){const c=PAL[buf[i]];rgba[j]=c[0];rgba[j+1]=c[1];rgba[j+2]=c[2];rgba[j+3]=255}
  return{lampI:lamp,night:c01(sstep(17.4,20.2,hh)+1-sstep(1.5,3.6,hh))}}

/* ───────────── 布局 ───────────── */
const L={W:1,H:1,dpr:1,capH:1,capW:1,th:1,winH:1,winW:1,k:1,R:1,ox:0,oy:0,travel:1};
function layout(){const r=comp.getBoundingClientRect();
  // Quantize the backing scale to the author's 112px world, so a compact
  // header shows the same complete room instead of clipping or adding margins.
  const worldScale=Math.max(1,Math.round(r.height*Math.min(window.devicePixelRatio||1,3)/112));
  const dpr=112*worldScale*1.32/(Math.max(1,r.height)*(1-2*.046));
  L.dpr=dpr;L.W=Math.max(2,Math.round(r.width*1.5*dpr));L.H=Math.max(2,Math.round(r.height*1.7*dpr));
  if(cv.width!==L.W||cv.height!==L.H){cv.width=L.W;cv.height=L.H}
  L.capH=r.height*dpr/1.32;L.capW=L.capH*1.85;L.th=L.capH*.046;L.winH=L.capH-2*L.th;L.winW=L.capW-2*L.th;
  let k=Math.max(1,Math.floor(L.winH/112));if((112*(k+1)-L.winH)/(112*(k+1))<=.12)k++;L.k=k;
  L.R=L.winH/2-L.capH*.032;L.travel=L.winW-L.winH;L.ox=Math.round(L.W/2-k*96);L.oy=Math.round(L.H/2-k*56);
  sw.style.width=L.capW/dpr+'px';sw.style.height=L.capH/dpr+'px';sw.style.left=(r.width-L.capW/dpr)/2+'px';sw.style.top=(r.height-L.capH/dpr)/2+'px'}

/* ───────────── WebGL2 合成 ───────────── */
const FS=`#version 300 es
precision highp float;
uniform sampler2D uW,uL;uniform vec2 uRes,uOrg,uLamp;uniform float uK,uCapH,uLx,uR,uS,uP,uNight,uLampI,uT;uniform vec3 uShA,uShB;
out vec4 o;
float sdCap(vec2 p,vec2 hs){float r=hs.y;vec2 q=vec2(max(abs(p.x)-(hs.x-r),0.),p.y);return length(q)-r;}
vec2 grCap(vec2 p,vec2 hs){float r=hs.y;vec2 q=vec2(sign(p.x)*max(abs(p.x)-(hs.x-r),0.),p.y);return q/max(length(q),1e-4);}
vec3 lightAt(vec2 wc){vec2 ts=vec2(72.,42.);vec2 st=wc/vec2(192.,112.)*ts-.5;vec2 i=floor(st),f=st-i;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w2=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,w3=f*f*f/6.;
  vec2 g0=w0+w1,g1=w2+w3,h0=w1/g0-1.+i+.5,h1=w3/g1+1.+i+.5;
  return g0.y*(g0.x*texture(uL,vec2(h0.x,h0.y)/ts).rgb+g1.x*texture(uL,vec2(h1.x,h0.y)/ts).rgb)+g1.y*(g0.x*texture(uL,vec2(h0.x,h1.y)/ts).rgb+g1.x*texture(uL,vec2(h1.x,h1.y)/ts).rgb);}
vec3 scene(vec2 p){vec2 wc=(p-uOrg)/uK;ivec2 t=ivec2(clamp(floor(wc)+14.,vec2(0.),vec2(219.,139.)));vec3 c=texelFetch(uW,t,0).rgb;vec3 l=lightAt(wc);return 1.-(1.-c)*(1.-l);}
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 studio(vec3 r){float k=smoothstep(.35,.92,dot(r,normalize(vec3(-.55,-.68,.48))));float f=smoothstep(.5,.95,dot(r,normalize(vec3(.25,.85,.45))));
  return vec3(1.)*k*1.05+vec3(.8,.85,1.)*f*.16+vec3(.10,.11,.13);}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y),c=uRes*.5,q=p-c;float Hh=uCapH;vec2 hs=vec2(Hh*1.85,Hh)*.5;float th=Hh*.046;vec2 hw=hs-th;
  float dO=sdCap(q,hs),dW=sdCap(q,hw);vec3 lampC=vec3(1.,.70,.34);vec2 lp=uLamp;
  // 外面：两层柔影 + 台灯漏光
  float s1=sdCap(q-vec2(0.,Hh*.11),hs),s2=sdCap(q-vec2(0.,Hh*.03),hs);
  float sh=.15*(1.-smoothstep(-Hh*.14,Hh*.30,s1))+.20*(1.-smoothstep(-Hh*.03,Hh*.075,s2));sh*=mix(1.,.7,uNight);
  vec3 col=vec3(.02,.03,.07)*sh;float a=sh;
  float lk=uLampI*exp(-max(dO,0.)/(Hh*.15))*exp(-length(p-lp)/(Hh*.55))*mix(.25,1.,uNight);
  col+=lampC*lk*.42;a+=lk*.06;
  float ef=smoothstep(0.,Hh*.12,min(min(p.x,uRes.x-p.x),min(p.y,uRes.y-p.y)));col*=ef;a*=ef;
  // 窗口
  if(dW<1.){
    vec3 w=scene(p);
    vec2 Lc=vec2(uLx,c.y);float R=uR*(1.+.012*uP);vec2 rr=vec2(R*(1.+.2*uS),R*(1.-.075*uS));
    float ls=length((p-Lc-vec2(0.,R*(.09+.08*uP)))/rr);w*=1.-(.32+.10*uP)*(1.-smoothstep(.78,1.2+.16*uP,ls));
    float st=sdCap(q-vec2(0.,Hh*.05),hw);w*=1.-.36*smoothstep(-Hh*.06,Hh*.012,st);
    w*=1.-.26*smoothstep(-Hh*.05,0.,dW);
    float dg=q.x*.8+q.y;w+=.045*smoothstep(Hh*.26,0.,abs(dg+Hh*.38))+.022*smoothstep(Hh*.07,0.,abs(dg-Hh*.32));
    vec2 d=p-Lc,e=d/rr;float r=length(e);
    if(r<1.03){
      float tt=clamp((r-.7)/.3,0.,1.),t2=tt*tt;
      vec3 lc=vec3(scene(Lc+d*(.8065+.418*t2)).r,scene(Lc+d*(.8065+.44*t2)).g,scene(Lc+d*(.8065+.462*t2)).b);
      lc*=1.-.52*t2*tt;
      float en=e.y/max(r,1e-3);
      lc+=vec3(1.,.96,.88)*.40*smoothstep(.68,.9,r)*(1.-smoothstep(.9,1.,r))*pow(max(en,0.),2.2);
      vec2 u=e-vec2(-.06,-.60);lc+=.13*exp(-(u.x*u.x/.22+u.y*u.y/.028));
      lc=lc*1.03+.012*uP;
      w=mix(w,lc,clamp((1.-r)*R,0.,1.));
    }
    float wa=clamp(.5-dW,0.,1.);col=mix(col,w,wa);a=mix(a,1.,wa);
  }
  // 外壳
  if(dO<1.&&dW>-1.){
    float u=clamp(dW/th,0.,1.),m=u*2.-1.;vec2 g=grCap(q,hs);
    vec3 n=normalize(vec3(g*m*.92,sqrt(max(.02,1.-.85*m*m))));
    vec3 rf=reflect(vec3(0.,0.,-1.),n);
    vec3 base=mix(uShA,uShB,uNight);
    float dif=.80+.22*max(dot(n,normalize(vec3(-.4,-.6,.7))),0.);
    float fr=mix(.07,1.,pow(1.-n.z,2.6));
    vec3 env=studio(rf)*mix(1.,.55,uNight);
    vec3 sc=base*dif*(1.-fr*.5)+env*fr*mix(.75,.6,uNight);
    sc*=mix(.66,1.,smoothstep(0.,.5,u));
    vec2 tl=lp-p;float ld=length(tl);sc+=lampC*uLampI*.55*exp(-ld/(Hh*.42))*(.35+.65*max(dot(g*sign(m+.001),tl/max(ld,1.)),0.))*mix(.3,1.,uNight);
    float sa=clamp(.5-dO,0.,1.)*clamp(.5+dW,0.,1.);col=mix(col,sc,sa);a=mix(a,1.,sa);
  }
  col+=(hash(gl_FragCoord.xy+fract(uT)*61.)-.5)*1.5/255.*step(.002,a);
  o=vec4(col,a);}`;
const VS=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
let gl=null,U={},texW,texL,ctx2=null,off=null,offCtx=null,offImg=null;
function initGL(){try{gl=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true});if(!gl)return false;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
  const pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  for(const n of['uW','uL','uRes','uOrg','uLamp','uK','uCapH','uLx','uR','uS','uP','uNight','uLampI','uT','uShA','uShB'])U[n]=gl.getUniformLocation(pr,n);
  gl.bindVertexArray(gl.createVertexArray());
  const tex=(unit,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
  texW=tex(0,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,BW,BH,0,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
  texL=tex(1,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,LW,LH,0,gl.RGBA,gl.UNSIGNED_BYTE,lightTex);
  gl.uniform1i(U.uW,0);gl.uniform1i(U.uL,1);
  gl.uniform3f(U.uShA,PAL[B3][0]/255,PAL[B3][1]/255,PAL[B3][2]/255);gl.uniform3f(U.uShB,PAL[F1][0]/255,PAL[F1][1]/255,PAL[F1][2]/255);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});cv.addEventListener('webglcontextrestored',()=>{initGL();wake()});
  return true}catch(err){gl=null;return false}}
function init2D(){const n=cv.cloneNode(false);cv.replaceWith(n);ctx2=n.getContext('2d');cv2=n;off=document.createElement('canvas');off.width=BW;off.height=BH;offCtx=off.getContext('2d');offImg=offCtx.createImageData(BW,BH)}
let cv2=null,WS={lampI:0,night:0},sStr=0,sVel=0,press=0;
function upload(){if(gl){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texW);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,BW,BH,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texL);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,LW,LH,gl.RGBA,gl.UNSIGNED_BYTE,lightTex)}
  else if(offCtx){offImg.data.set(rgba);offCtx.putImageData(offImg,0,0)}}
function render(){const lx=L.W/2+(x-.5)*L.travel;
  if(gl){gl.viewport(0,0,L.W,L.H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes,L.W,L.H);gl.uniform2f(U.uOrg,L.ox,L.oy);gl.uniform2f(U.uLamp,L.ox+144.5*L.k,L.oy+60*L.k);
    gl.uniform1f(U.uK,L.k);gl.uniform1f(U.uCapH,L.capH);gl.uniform1f(U.uLx,lx);gl.uniform1f(U.uR,L.R);gl.uniform1f(U.uS,sStr);gl.uniform1f(U.uP,press);
    gl.uniform1f(U.uNight,WS.night);gl.uniform1f(U.uLampI,WS.lampI);gl.uniform1f(U.uT,S.T);gl.drawArrays(gl.TRIANGLES,0,3)}
  else if(ctx2){const c=ctx2;if(cv2.width!==L.W||cv2.height!==L.H){cv2.width=L.W;cv2.height=L.H}c.clearRect(0,0,L.W,L.H);
    const cap=(w,h)=>{const x0=L.W/2-w/2,y0=L.H/2-h/2,r=h/2;c.beginPath();c.moveTo(x0+r,y0);c.arcTo(x0+w,y0,x0+w,y0+h,r);c.arcTo(x0+w,y0+h,x0,y0+h,r);c.arcTo(x0,y0+h,x0,y0,r);c.arcTo(x0,y0,x0+w,y0,r);c.closePath()};
    cap(L.capW,L.capH);c.fillStyle=WS.night>.5?css(F1):css(B3);c.fill();
    c.save();cap(L.winW,L.winH);c.clip();c.imageSmoothingEnabled=false;c.drawImage(off,L.ox-MG*L.k,L.oy-MG*L.k,BW*L.k,BH*L.k);c.restore();
    c.beginPath();c.arc(lx,L.H/2,L.R,0,Math.PI*2);c.fillStyle='rgba(255,255,255,.28)';c.fill();c.lineWidth=Math.max(1,L.capH*.012);c.strokeStyle='rgba(20,26,60,.35)';c.stroke()}}

/* ───────────── 交互与手感 ───────────── */
let drag=false,target=null,gx=0,x0=0,sx0=0,moved=0,arrived=true,checked=false,lastUp=0,stageName='';
function setChecked(c){if(c===checked)return;checked=c;sw.setAttribute('aria-checked',String(c));sw.dispatchEvent(new Event('change',{bubbles:true}));onChange?.(c?'dark':'light')}
function toggle(){if(sw.disabled)return;target=checked?0:1;arrived=false;setChecked(!checked);wake()}
sw.addEventListener('pointerdown',e=>{if(sw.disabled||e.button)return;try{sw.setPointerCapture(e.pointerId)}catch(_){}drag=true;moved=0;sx0=e.clientX;x0=x;gx=x;target=null;wake()});
sw.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-sx0;moved=Math.max(moved,Math.abs(dx));gx=clamp(x0+dx/(L.travel/L.dpr),0,1)});
const up=()=>{if(!drag)return;drag=false;lastUp=performance.now();if(moved<4)toggle();else{v=clamp(v,-3,3);target=(x+v*.09>=.5)?1:0;arrived=false;setChecked(target===1)}wake()};
sw.addEventListener('pointerup',up);sw.addEventListener('pointercancel',up);
sw.addEventListener('click',e=>{if(e.detail>0&&performance.now()-lastUp<450)return;toggle()});
sw.addEventListener('keydown',e=>{if(sw.disabled)return;let s=0;if(e.key==='ArrowRight'||e.key==='ArrowUp')s=.04;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')s=-.04;else if(e.key==='Home')s=-2;else if(e.key==='End')s=2;else return;
  e.preventDefault();target=null;v=0;x=clamp(Math.round((x+s)*100)/100,0,1);setChecked(x>=.5);wake()});

function physics(dt){const px=x;
  if(drag){x+=(gx-x)*(1-Math.exp(-34*dt));v=(x-px)/dt}
  else if(target!==null){if(reduced){x=target;v=0;target=null;arrived=true;return updateClock(dt)}const om=9.5;v+=(-2*om*v-om*om*(x-target))*dt;x+=v*dt;
    if(x<0){x=0;v=0}else if(x>1){x=1;v=0}
    if(!arrived&&Math.abs(x-target)<.014){arrived=true;if(!reduced)sVel-=2.6}
    if(Math.abs(x-target)<.0006&&Math.abs(v)<.01){x=target;v=0;target=null}}
  else v=0;
  press+=((drag?1:0)-press)*(1-Math.exp(-14*dt));
  if(reduced){sStr=0;sVel=0}else{const tg=Math.min(1,Math.abs(v)*.42),n=2,hdt=dt/n;for(let i=0;i<n;i++){sVel+=(170*(tg-sStr)-11*sVel)*hdt;sStr+=sVel*hdt}}
  startCd-=dt;if(!reduced&&Math.abs(v)>3.4&&startCd<=0){startCd=1.5;if(S.pose==='sit'){S.startle=1.5;S.boss=.5}else S.jump=.45}
  updateClock(dt);
}
function updateClock(dt){
  // 时钟
  if(x>.999){dwell=reduced?26:Math.min(26,dwell+dt);hRaw=21.5+1.9*dwell/26;wasRight=true}
  else if(wasRight||mode==='back'){if(wasRight){hLeave=21.5+1.9*dwell/26;wasRight=false;mode='back'}
    if(x<.001){mode='fwd';dwell=0;hRaw=12}else hRaw=36+(hLeave-36)*x}
  else hRaw=12+9.5*x}
function settled(){return!drag&&target===null&&Math.abs(sStr)<.003&&Math.abs(sVel)<.03&&press<.01}
function stageOf(){if(hRaw>=24)return hRaw<27.8?'结束专注':hRaw<31.7?'休息':'可以打扰';if(x>.999||hRaw>=21.5)return'专注';return hRaw<14?'可以打扰':'进入专注'}

let raf=0,last=0,acc=1,visible=true,onscreen=true,idleFrames=0;
function worldTick(dt){const d=derive();sim(dt,d);WS=drawWorld(derive());upload();stage.style.setProperty('--night',WS.night.toFixed(3));
  const n=stageOf();if(n!==stageName){stageName=n;live.textContent=n}}
function frame(now){raf=0;const dt=Math.min(.05,Math.max(.001,(now-last)/1000));last=now;
  physics(dt);acc+=dt;const st=settled();
  if(acc>=1/30||(reduced&&st)){worldTick(Math.min(acc,.1));acc=0}
  render();
  if(reduced&&st){idleFrames++;if(idleFrames>2)return}else idleFrames=0;
  if(visible&&onscreen)raf=requestAnimationFrame(frame)}
function wake(){idleFrames=0;if(!raf&&visible&&onscreen){last=performance.now();raf=requestAnimationFrame(frame)}}

/* ───────────── 启动 ───────────── */
if(!initGL())init2D();
layout();
new ResizeObserver(()=>{layout();acc=1;wake();if(!raf)render()}).observe(comp);
new IntersectionObserver(es=>{onscreen=es[0].isIntersecting;if(onscreen)wake()}).observe(comp);
document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)wake()});
mqRM.addEventListener('change',e=>{reduced=e.matches;wake()});
S.code.forEach(l=>l.max=l.n+6);
wake();
function setTheme(next, { immediate = false } = {}) {
  const nextChecked = next === 'dark';
  if (nextChecked === checked && !immediate) return;
  checked = nextChecked;
  sw.setAttribute('aria-checked', String(checked));
  if (immediate) {
    x = checked ? 1 : 0; v = 0; target = null; drag = false;
    mode = 'fwd'; wasRight = checked; dwell = checked ? 26 : 0;
    hRaw = checked ? 23.4 : 12; prevH = hRaw;
    sStr = sVel = press = 0;
    worldTick(0); render();
  } else { target = checked ? 1 : 0; arrived = false; }
  wake();
}
setTheme(theme, { immediate: true });
return { setTheme, button: sw };
}
