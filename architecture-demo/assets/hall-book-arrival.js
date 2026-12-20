'use strict';
function openHallBookArrival(opener){
  if(document.querySelector('.hall-book-arrival'))return;
  const dialog=document.createElement('dialog');dialog.className='hall-book-arrival';
  dialog.setAttribute('aria-label','大礼堂 · 翻书导览');
  const frame=document.createElement('iframe');frame.title='大礼堂翻书与纸艺转场';frame.src='hall-book-demo.html?arrival=1&v=6';
  dialog.append(frame);document.body.append(dialog);
  const focus=opener||document.activeElement,overflow=document.documentElement.style.overflow;
  let closing=false,timer;
  const leave=()=>{if(dialog.open)dialog.close();};
  const finish=event=>{
    if(event.source!==frame.contentWindow||event.data?.type!=='campus:hall-book-complete'||closing)return;
    closing=true;dialog.classList.add('is-complete');
    timer=setTimeout(leave,matchMedia('(prefers-reduced-motion: reduce)').matches?0:360);
  };
  dialog.addEventListener('close',()=>{
    clearTimeout(timer);window.removeEventListener('message',finish);window.removeEventListener('hashchange',leave);
    dialog.remove();document.documentElement.style.overflow=overflow;
    if(focus?.isConnected)focus.focus({preventScroll:true});
  },{once:true});
  window.addEventListener('message',finish);window.addEventListener('hashchange',leave);
  dialog.showModal();document.documentElement.style.overflow='hidden';
}
