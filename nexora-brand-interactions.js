/* Nexora brand interactions: restrained GSAP reveals for the added brand and build story. */
(()=>{'use strict';
 const init=()=>{
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!window.gsap||!window.ScrollTrigger)return;
  const gsap=window.gsap,ST=window.ScrollTrigger;gsap.registerPlugin(ST);
  const lab=document.querySelector('.nx-build-lab');
  if(lab){
   gsap.fromTo('.nx-build-copy > *',{autoAlpha:0,y:22},{autoAlpha:1,y:0,duration:.7,stagger:.09,ease:'power3.out',scrollTrigger:{trigger:lab,start:'top 78%',once:true}});
   gsap.fromTo('.nx-build-visual',{autoAlpha:0,y:34,rotateY:-8},{autoAlpha:1,y:0,rotateY:-4,duration:1,ease:'power3.out',scrollTrigger:{trigger:lab,start:'top 78%',once:true}});
   gsap.fromTo('.nx-visual-metrics > div,.nx-board-columns > div',{autoAlpha:0,y:12},{autoAlpha:1,y:0,duration:.55,stagger:.1,ease:'power2.out',scrollTrigger:{trigger:'.nx-build-visual',start:'top 72%',once:true}});
  }
  const proof=document.querySelector('.nx-trust-commitment');
  if(proof)gsap.fromTo(proof.querySelectorAll('.nx-trust-items > div'),{autoAlpha:0,x:18},{autoAlpha:1,x:0,duration:.6,stagger:.12,ease:'power2.out',scrollTrigger:{trigger:proof,start:'top 82%',once:true}});
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches&&lab){
   const visual=lab.querySelector('.nx-build-visual');
   visual.addEventListener('pointermove',e=>{const r=visual.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;gsap.to(visual,{rotateY:-4+x*3,rotateX:1-y*2,duration:.35,ease:'power2.out',overwrite:true})});
   visual.addEventListener('pointerleave',()=>gsap.to(visual,{rotateY:-4,rotateX:1,duration:.5,ease:'power2.out',overwrite:true}));
  }
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>ST.refresh());
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
