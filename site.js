{
const reel=document.getElementById('reel'),big=document.getElementById('big'),pic=document.getElementById('pic');
const move=d=>reel.scrollBy({left:d*(reel.firstElementChild.offsetWidth+18),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
document.getElementById('prev').onclick=()=>move(-1);
document.getElementById('next').onclick=()=>move(1);
reel.onkeydown=e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();move(e.key=='ArrowRight'?1:-1)}};
reel.onclick=e=>{const i=e.target.closest('button')?.querySelector('img');if(i){pic.src=i.src;pic.alt=i.alt;big.showModal()}};
big.onclick=e=>{if(e.target!=pic)big.close()};
}
