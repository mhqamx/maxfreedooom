import * as THREE from 'three';

// A glass gallery above the studio. Its doors use the shared portal controller.
export function createNoiseFloor({box, material, texture, sign, point, scene}) {
  const shell=material('#293549');shell.userData.dayColor='#b5c6ce';
  const frame=material('#7e8caa');frame.userData.dayColor='#577186';
  const glass=material('#24354b',.08,{transparent:true,opacity:.88});glass.userData.dayColor='#a7c6ce';
  box(12.1,2.95,.2,0,8.63,-3.4,shell);
  box(.18,2.95,7,-6,8.63,0,shell);box(.18,2.95,7,6,8.63,0,shell);
  box(12.65,.2,7.5,0,10.22,0,'#d6c9b5');
  box(12.1,.12,7,0,10.37,0,'#69757c');
  for(const x of [-5.95,-1.04,1.74,5.95])box(.1,2.85,.15,x,8.64,3.62,frame);
  for(const y of [7.3,9.98])box(12.25,.09,.18,0,y,3.65,frame);
  box(2.25,1.8,.06,-3.5,8.62,3.55,glass);box(2.25,1.8,.06,3.87,8.62,3.55,glass);
  // Typography and binary waves read as a small exhibition through the glazing.
  const artwork=texture(1024,512,(c,w,h)=>{
    c.fillStyle='#182637';c.fillRect(0,0,w,h);
    c.textAlign='center';c.font='16px monospace';
    for(let row=0;row<24;row++)for(let col=0;col<60;col++){
      const x=col*17+9,y=row*19+33;
      const distance=Math.hypot((x-500)/1.8,y-260);
      const wave=(Math.cos(distance*.055)+1)/2;
      c.fillStyle=`rgba(172,202,218,${.12+wave*.72})`;
      c.fillText((row+col)%3===0?'1':'0',x,y);
    }
    c.fillStyle='#e3d8f5';c.font='32px "Songti SC",serif';c.fillText('万物不过是波的暂留',w/2,55);
  });
  sign(2.15,1.7,-3.5,8.62,3.61,artwork,.3);
  sign(2.15,1.7,3.85,8.62,3.61,artwork,.3);
  const plaque=texture(1024,128,(c,w,h)=>{
    c.fillStyle='#253144';c.fillRect(0,0,w,h);c.strokeStyle='#9da5c5';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);
    c.fillStyle='#e2daf1';c.font='44px "Songti SC",serif';c.fillText('噪音乐园',48,81);
    c.font='25px monospace';c.fillStyle='#a8d0cd';c.fillText('3F / NOISE PARADISE',420,77);
  });
  sign(4.4,.55,.35,10.02,3.99,plaque,.45);
  box(2.46,2.28,.15,.35,8.55,3.72,'#172438');
  box(2.22,2.13,.04,.35,8.55,3.82,material('#b3a4d8',.45));
  box(2.65,.12,.86,.35,7.4,3.86,frame);
  const doors=[];
  for(const offset of [-.55,.55]){
    const door=new THREE.Group();door.position.x=.35+offset;
    door.userData.restX=door.position.x;door.userData.slideDirection=Math.sign(offset);scene.add(door);doors.push(door);
    box(1.06,2.14,.06,0,8.55,3.9,material('#4b5379',.12,{transparent:true,opacity:.86}),0,door);
    for(const dx of [-.53,.53])box(.045,2.18,.08,dx,8.55,3.94,frame,0,door);
    for(const y of [7.47,9.63])box(1.1,.045,.08,0,y,3.94,frame,0,door);
    box(.035,.36,.07,offset<0?.4:-.4,8.5,3.99,'#dbd1f3',0,door);
    door.traverse(obj=>obj.userData.dynamic=true);
  }
  point('#b5a5ed',4,5,.35,9.1,4.3);
  return doors;
}
