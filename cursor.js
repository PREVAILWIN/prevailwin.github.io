// 3D cursor: a glossy ball that rolls with your movement and changes colour. Mouse only.
{
const fine=matchMedia('(hover:hover) and (pointer:fine)'),calm=matchMedia('(prefers-reduced-motion:reduce)');
if(fine.matches&&!calm.matches){
const root=document.documentElement,make=(t,c)=>{const e=document.createElement(t);e.className=c;return e};
const box=make('div','cur-box');box.setAttribute('aria-hidden','true');
const ghosts=Array.from({length:12},()=>box.appendChild(make('div','cur-ghost')));
const ball=box.appendChild(make('canvas','cur-ball')),dot=box.appendChild(make('div','cur-dot'));
document.body.append(box);
const N=92,ctx=ball.getContext('2d'),img=ctx.createImageData(N,N);ball.width=ball.height=N;
// colour pairs the ball moves through
const pairs=[['#ff3d7f','#ffc21a'],['#2f6bff','#3fe0d0'],['#ff7a1a','#8a2bff'],['#8a46ff','#ff6fb5'],['#08a88a','#ffe14a'],['#f2385a','#4f7bff']];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let c=0,now=[...rgb(pairs[0][0]),...rgb(pairs[0][1])],goal=now;
const paint=()=>{c=(c+1)%pairs.length;goal=[...rgb(pairs[c][0]),...rgb(pairs[c][1])];box.style.setProperty('--c',pairs[c][0])};
// every pixel of the ball: its place on the sphere, and the light falling on it
const px=[];
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const u=(i+.5)/N*2-1,v=(j+.5)/N*2-1,d=Math.hypot(u,v);if(d>1)continue;
  const z=Math.sqrt(1-d*d),lit=Math.max(0,-.5*u-.62*v+.6*z);
  px.push([(j*N+i)*4,u,v,z,.42+.72*lit,Math.pow(Math.max(0,-.36*u-.45*v+.82*z),38)*210+Math.pow(1-z,4)*46,Math.min(1,(1-d)*N/2.6)*255]);
}
let m=[1,0,0,0,1,0,0,0,1];
// turn the ball by a about the screen's x axis and b about its y axis
const turn=(a,b)=>{const s=Math.sin,k=Math.cos,A=[1,0,0,0,k(a),-s(a),0,s(a),k(a)],B=[k(b),0,s(b),0,1,0,-s(b),0,k(b)],mul=(p,q)=>p.map((_,i)=>{const r=i/3|0,o=i%3;return p[r*3]*q[o]+p[r*3+1]*q[o+3]+p[r*3+2]*q[o+6]});
  m=mul(A,mul(B,m));
  // keep the three directions square to each other
  let l=Math.hypot(m[0],m[1],m[2]);m[0]/=l;m[1]/=l;m[2]/=l;const q=m[0]*m[3]+m[1]*m[4]+m[2]*m[5];m[3]-=q*m[0];m[4]-=q*m[1];m[5]-=q*m[2];l=Math.hypot(m[3],m[4],m[5]);m[3]/=l;m[4]/=l;m[5]/=l;
  m[6]=m[1]*m[5]-m[2]*m[4];m[7]=m[2]*m[3]-m[0]*m[5];m[8]=m[0]*m[4]-m[1]*m[3]};
turn(-.5,.6);
const draw=()=>{const D=img.data;
  for(const [k,u,v,z,lit,shine,edge] of px){
    const a=m[0]*u+m[3]*v+m[6]*z,b=m[1]*u+m[4]*v+m[7]*z,e=m[2]*u+m[5]*v+m[8]*z;
    const o=a*b*e>0?0:3,w=1-Math.min(1,Math.max(0,(Math.min(Math.abs(a),Math.abs(b),Math.abs(e))-.05)/.05));
    for(let i=0;i<3;i++)D[k+i]=(now[o+i]*(1-w)+255*w)*lit+shine;
    D[k+3]=edge}
  ctx.putImageData(img,0,0)};
let mx=0,my=0,x=0,y=0,vx=0,vy=0,wx=0,wy=0,size=1,big=1,last=0,busy=false,seen=false;
const tail=ghosts.map(()=>({x:0,y:0}));
// one small step of movement; slow screens run several per frame so it never overshoots
const step=f=>{
  vx+=((mx-x)*.27-vx*.42)*f;vy+=((my-y)*.27-vy*.42)*f;x+=vx*f;y+=vy*f;
  const drag=Math.pow(.93,f);wy=(wy+vx*.0035*f)*drag;wx=(wx-vy*.0035*f)*drag;turn(wx*f,wy*f);
  size+=(big-size)*.16*f;now=now.map((n,i)=>n+(goal[i]-n)*.07*f);
  let a={x,y};for(const g of tail){g.x+=(a.x-g.x)*.68*f;g.y+=(a.y-g.y)*.68*f;a=g}
};
const frame=t=>{
  let left=Math.max(.2,Math.min((t-last)/16.7,8));last=t;
  while(left>0){step(Math.min(left,1));left-=1}
  const speed=Math.hypot(vx,vy),pull=Math.min(speed/150,.3),way=Math.atan2(vy,vx)*57.3;
  draw();
  ball.style.transform=`translate3d(${x}px,${y}px,0) rotate(${way}deg) scale(${size*(1+pull)},${size*(1-pull*.5)}) rotate(${-way}deg)`;
  tail.forEach((g,i)=>{const s=ghosts[i].style;s.opacity=Math.min(speed/22,1)*(.6-i*.045);s.transform=`translate3d(${g.x}px,${g.y}px,0) scale(${size*(.9-i*.065)})`});
  if(speed<.05&&Math.abs(wx)+Math.abs(wy)<.001&&Math.abs(big-size)<.01&&now.every((n,i)=>Math.abs(n-goal[i])<1)){busy=false;return}
  requestAnimationFrame(frame)};
const wake=()=>{if(!busy){busy=true;last=performance.now();requestAnimationFrame(frame)}};
setInterval(()=>{if(root.classList.contains('cur')&&!document.hidden){paint();wake()}},2200);
addEventListener('pointermove',e=>{
  if(e.pointerType!='mouse'){root.classList.remove('cur');return}
  mx=e.clientX+24;my=e.clientY+24;
  if(!seen){seen=true;x=mx;y=my;vx=vy=0;tail.forEach(g=>{g.x=x;g.y=y})}
  root.classList.add('cur');dot.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0)`;
  big=e.target.closest?.('a,button')?1.4:1;wake()},{passive:true});
addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){wy+=.5;wx-=.2;paint();wake()}});
root.addEventListener('mouseleave',()=>{root.classList.remove('cur');seen=false});
}
}
