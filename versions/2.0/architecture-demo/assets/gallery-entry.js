(() => {
  'use strict';
  let dispose=()=>{};
  function mount(){
    dispose();
    const section=document.querySelector('.discovery-module');
    if(!section)return;
    section.setAttribute('aria-label',isEnglish?'Enter the 3D Gallery':'进入环形 Gallery');
    section.innerHTML=`<a class="gallery-entry" href="#gallery" aria-label="${isEnglish?'Enter the 3D Gallery':'进入环形 3D Gallery'}"><div class="gallery-entry-scene"><iframe title="${isEnglish?'Gallery motion preview':'Gallery 动效预览'}" tabindex="-1" aria-hidden="true" loading="lazy"></iframe></div><div class="gallery-entry-copy"><span class="gallery-entry-kicker">CAMPUS / GALLERY</span><span class="gallery-entry-title">${isEnglish?'A walk through the gallery':'走进一座影像馆'}</span><span class="gallery-entry-action">${isEnglish?'Enter Gallery':'进入 Gallery'} <span aria-hidden="true">↗</span></span></div></a>`;
    const frame=section.querySelector('iframe');
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.some(entry=>entry.isIntersecting);
      if(visible&&!frame.dataset.active){frame.dataset.active='true';frame.src='campus-gallery.html?preview&v=cats-6';}
      else if(!visible&&frame.dataset.active){delete frame.dataset.active;frame.src='about:blank';}
    },{rootMargin:'180px 0px'});
    observer.observe(section);
    dispose=()=>{observer.disconnect();frame.removeAttribute('src');};
  }
  document.getElementById('app').addEventListener('campus:render',mount);
  mount();
})();
