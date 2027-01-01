// 3D cursor: a small board that turns with your movement and changes colour. Mouse only.
{
const fine=matchMedia('(hover:hover) and (pointer:fine)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
if(fine.matches&&!calm.matches){
const root=document.documentElement,make=(c,n)=>{const e=document.createElement('div');e.className=c;if(n)e.innerHTML=n;return e};
const box=make('cur-box');box.setAttribute('aria-hidden','true');
const ghosts=Array.from({length:12},()=>box.appendChild(make('cur-ghost')));
const board=box.appendChild(make('cur-board','<i>P</i><i>P</i><i></i><i></i><i></i><i></i>')),dot=box.appendChild(make('cur-dot'));
document.body.append(box);
const colours=['#ff5c8a','#2f6bff','#ff8a1f','#8a46ff','#12b5a6','#f2385a'];let c=0;
const paint=()=>box.style.setProperty('--c',colours[c++%colours.length]);paint();setInterval(paint,1800);
let mx=0,my=0,x=0,y=0,vx=0,vy=0,rx=-20,ry=28,wx=0,wy=0,size=1,big=1,last=0,busy=false,seen=false;
const tail=ghosts.map(()=>({x:0,y:0,rx:0,ry:0})),near=(r,rest)=>Math.round((r-rest)/360)*360+rest;
// one small step of movement; slow screens run several per frame so it never overshoots
const step=f=>{
  vx+=((mx-x)*.27-vx*.42)*f;vy+=((my-y)*.27-vy*.42)*f;x+=vx*f;y+=vy*f;
  const still=1-Math.min(1,Math.hypot(vx,vy)/5),drag=Math.pow(.91,f);
  wy=(wy+vx*.13*f)*drag;wx=(wx-vy*.13*f)*drag;
  rx+=wx*f+(near(rx,-20)-rx)*.07*still*f;ry+=wy*f+(near(ry,28)-ry)*.07*still*f;size+=(big-size)*.16*f;
  let a={x,y,rx,ry};
  for(const g of tail){const k=.68*f;g.x+=(a.x-g.x)*k;g.y+=(a.y-g.y)*k;g.rx+=(a.rx-g.rx)*k;g.ry+=(a.ry-g.ry)*k;a=g}
};
const frame=t=>{
  let left=Math.max(.2,Math.min((t-last)/16.7,8));last=t;
  while(left>0){step(Math.min(left,1));left-=1}
  const speed=Math.hypot(vx,vy);
  const pull=Math.min(speed/70,.55),way=Math.atan2(vy,vx)*57.3;
  board.style.transform=`translate3d(${x}px,${y}px,0) rotate(${way}deg) scale(${size*(1+pull)},${size*(1-pull*.35)}) rotate(${-way}deg) perspective(260px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  tail.forEach((g,i)=>{const s=ghosts[i].style;s.opacity=Math.min(speed/26,1)*(.62-i*.048);s.transform=`translate3d(${g.x}px,${g.y}px,0) perspective(260px) rotateX(${g.rx}deg) rotateY(${g.ry}deg) scale(${1-i*.06})`});
  if(speed<.05&&Math.abs(wx)+Math.abs(wy)<.05&&Math.abs(near(rx,-20)-rx)+Math.abs(near(ry,28)-ry)<.2&&Math.abs(big-size)<.01){busy=false;return}
  requestAnimationFrame(frame)};
const wake=()=>{if(!busy){busy=true;last=performance.now();requestAnimationFrame(frame)}};
addEventListener('pointermove',e=>{
  if(e.pointerType!='mouse'){root.classList.remove('cur');return}
  mx=e.clientX+25;my=e.clientY+25;
  if(!seen){seen=true;x=mx;y=my;tail.forEach(g=>{g.x=x;g.y=y;g.rx=rx;g.ry=ry})}
  root.classList.add('cur');dot.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;
  big=e.target.closest?.('a,button')?1.45:1;wake()},{passive:true});
addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){wy+=34;paint();wake()}});
root.addEventListener('mouseleave',()=>{root.classList.remove('cur');seen=false});
}
}
