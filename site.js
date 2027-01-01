{
const reel=document.getElementById('reel'),big=document.getElementById('big'),pic=document.getElementById('pic');
const move=d=>reel.scrollBy({left:d*(reel.firstElementChild.offsetWidth+18),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
document.getElementById('prev').onclick=()=>move(-1);
document.getElementById('next').onclick=()=>move(1);
reel.onkeydown=e=>{if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();move(e.key=='ArrowRight'?1:-1)}};
reel.onclick=e=>{const i=e.target.closest('button')?.querySelector('img');if(i){pic.src=i.src;pic.alt=i.alt;big.showModal()}};
big.onclick=e=>{if(e.target!=pic)big.close()};
// scroll effects: each item rises once as it arrives, in order
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
const show=(el,i,gap)=>{el.style.setProperty('--d',Math.min(i,6)*gap+'s');el.classList.replace('wait','go')};
const done=e=>{if(e.animationName=='rise'&&e.target.classList.contains('go')){e.target.classList.remove('go');e.target.style.removeProperty('--d')}};
document.addEventListener('animationend',done);
const hide=q=>{const a=[...document.querySelectorAll(q)];a.forEach(el=>el.classList.add('wait'));return a};
// the large top margin also shows anything a menu link jumps past
const opt={rootMargin:'99999px 0px -40px 0px'};
const ones=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach((e,i)=>{ones.unobserve(e.target);show(e.target,i,.07)}),opt);
hide('main h2,main .in>.lead,.two>*,.in>h3,.three>div,.arrows,.coral .head .btn,.work a,.cv h3,.cv dt,.cv dd,.kit>div,footer h2,footer .lead,.mail,.links').forEach(el=>ones.observe(el));
// these arrive as a set, one after another
const sets=new IntersectionObserver(es=>es.filter(e=>e.isIntersecting).forEach(e=>{sets.unobserve(e.target);[...e.target.children].forEach((c,i)=>show(c,i,.14))}),{...opt,rootMargin:'99999px 0px -90px 0px'});
hide('.path>li,.reel>button,.phones>img');
document.querySelectorAll('.path,.reel,.phones').forEach(el=>sets.observe(el));
}
}
