/* Nexora motion suite: progressive enhancement, reduced-motion safe, no extra runtime. */
(()=>{'use strict';
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=document.querySelectorAll('.nx-motion-reveal,.nx-motion-dashboard,.nx-motion-code,.nx-kinetic-row');
 if(reduce){reveal.forEach(el=>el.classList.add('is-in'));}
 else if('IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-in');observer.unobserve(entry.target);}}),{threshold:.14,rootMargin:'0px 0px -30px 0px'});
  reveal.forEach(el=>observer.observe(el));
 }else{reveal.forEach(el=>el.classList.add('is-in'));}
 // The prompt opens the existing Nexora AI assistant and hands the visitor's text to its composer.
 const promptForm=document.querySelector('.nx-prompt-form');
 if(promptForm)promptForm.addEventListener('submit',event=>{
  event.preventDefault();
  const field=promptForm.querySelector('input');const value=field?.value.trim();if(!value)return;
  const launcher=document.querySelector('.nx-chat-launcher');const chatInput=document.querySelector('.nx-chat-compose textarea');
  if(launcher&&chatInput){launcher.click();chatInput.value=value;chatInput.focus();}
  else{const contact=document.querySelector('#contact');const details=document.querySelector('#inquiry-details');if(details)details.value=value;contact?.scrollIntoView({behavior:reduce?'auto':'smooth'});}
 });
 // Gentle pointer depth is limited to fine pointers; no continuous mouse tracking.
 if(!reduce&&window.matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.querySelectorAll('.nx-motion-card').forEach(card=>{
   card.addEventListener('pointermove',event=>{const rect=card.getBoundingClientRect();const x=(event.clientX-rect.left)/rect.width-.5;const y=(event.clientY-rect.top)/rect.height-.5;card.style.setProperty('--nx-pointer-x',(x*4).toFixed(2)+'deg');card.style.setProperty('--nx-pointer-y',(y*-3).toFixed(2)+'deg');});
   card.addEventListener('pointerleave',()=>{card.style.removeProperty('--nx-pointer-x');card.style.removeProperty('--nx-pointer-y');});
  });
 }
})();
