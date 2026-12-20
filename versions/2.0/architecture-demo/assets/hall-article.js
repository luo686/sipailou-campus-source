'use strict';

// Render the approved article in its own style scope, using the page's native scroll.
let hallArticleContent;
let hallArticleFonts;
const hallArticleAssetURL=new URL('hall-article/content.js?v=18',document.currentScript?.src||new URL('assets/hall-article.js?v=18',location.href)).href;
function loadHallArticleContent() {
  if(window.CampusHallArticleContent?.version===18)return Promise.resolve(window.CampusHallArticleContent);
  return new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=true;script.src=hallArticleAssetURL;
    script.onload=()=>{
      script.remove();
      const content=window.CampusHallArticleContent;
      if(content?.version!==18||!Array.isArray(content.fonts)||!Array.isArray(content.scripts))return reject(Error('Invalid hall article content'));
      resolve(content);
    };
    script.onerror=()=>{script.remove();reject(Error('Hall article content could not be loaded'));};
    document.head.append(script);
  });
}
function prepareHallArticle() {
  hallArticleContent ||= loadHallArticleContent().catch(error => {
    hallArticleContent = null;
    throw error;
  });
  return hallArticleContent;
}

// Warm the small text payload without loading photos, fonts or the map.
if (location.hash === '#building/hall') {
  prepareHallArticle().catch(() => {});
} else if (!navigator.connection?.saveData && (!location.hash || location.hash === '#home')) {
  const warm = () => prepareHallArticle().catch(() => {});
  if (window.requestIdleCallback) requestIdleCallback(warm, {timeout: 2000});
  else setTimeout(warm, 1200);
}

function mountHallArticle(host) {
  if (!host) return;
  host.dataset.articleState='loading';
  const controller = new AbortController();
  const {signal} = controller;
  const timers = new Set(), frames = new Set();
  const nativeDocument = document, nativeWindow = window;
  let shadow, body, mapObserver, mapOverflow, mapLocked = false;
  const listen = (target,type,callback,options={}) => target.addEventListener(type,callback,{
    ...(typeof options==='boolean'?{capture:options}:options),signal
  });
  const raf = callback => {
    const id = nativeWindow.requestAnimationFrame(time => {frames.delete(id);if(!signal.aborted)callback(time);});
    frames.add(id);return id;
  };
  const cancelFrame = id => {frames.delete(id);nativeWindow.cancelAnimationFrame(id);};
  const later = (callback,delay,...args) => {
    const id=nativeWindow.setTimeout(()=>{timers.delete(id);if(!signal.aborted)callback(...args);},delay);
    timers.add(id);return id;
  };
  const clearLater = id => {timers.delete(id);nativeWindow.clearTimeout(id);};
  const media = query => {
    const list=nativeWindow.matchMedia(query);
    return new Proxy(list,{get(target,key){
      if(key==='addEventListener')return (type,callback,options)=>listen(target,type,callback,options);
      const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
    }});
  };
  function readingState() {
    const rect=host.getBoundingClientRect();
    const header=nativeDocument.querySelector('.site-header');
    const reading=rect.top<=(header?.offsetHeight||0)&&rect.bottom>0;
    nativeDocument.body.classList.toggle('hall-article-reading',reading);
    body?.classList.toggle('article-in-view',reading);
  }
  host.dispose = () => {
    controller.abort();mapObserver?.disconnect();
    timers.forEach(id=>nativeWindow.clearTimeout(id));frames.forEach(id=>nativeWindow.cancelAnimationFrame(id));
    shadow?.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
    if(mapLocked)nativeDocument.documentElement.style.overflow=mapOverflow;
    nativeDocument.body.classList.remove('hall-article-reading');
    host.article = null;
  };
  prepareHallArticle();
  hallArticleContent.then(content=>{
    if(signal.aborted)return;
    shadow=host.attachShadow({mode:'open'});
    const style=nativeDocument.createElement('style');style.textContent=':host{display:block;min-width:0}'+content.style+'.article-body:not(.article-in-view) .floating-visit,.article-body:not(.article-in-view) .viewport-diffusion{visibility:hidden}';
    body=nativeDocument.createElement('div');body.className='article-body motion-pending';body.innerHTML=content.body;
    shadow.append(style,body);host.replaceChildren();
    // Keep the fallback typeface visible while each face loads independently.
    hallArticleFonts ||= content.fonts.map(font => {
      const face = new FontFace(font.family, font.source, {
        weight: font.weight, style: font.style, display: 'swap'
      });
      nativeDocument.fonts.add(face);
      face.load().catch(() => nativeDocument.fonts.delete(face));
      return face;
    });
    const state={};
    const scopedWindow=new Proxy(nativeWindow,{
      get(target,key){
        if(key in state)return state[key];
        if(key==='addEventListener')return (type,callback,options)=>listen(target,type,callback,options);
        if(key==='matchMedia')return media;
        const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
      },
      set(target,key,value){if(key==='hallReadingMotion'||key==='hallScrollReveal'){state[key]=value;return true;}return Reflect.set(target,key,value,target);}
    });
    const scopedFonts=new Proxy(nativeDocument.fonts,{get(target,key){
      if(key==='ready')return {then(callback){return target.ready.then(value=>{if(!signal.aborted)return callback(value);});}};
      const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
    }});
    const scopedDocument=new Proxy(nativeDocument,{get(target,key){
      if(key==='body'||key==='documentElement')return body;
      if(key==='fonts')return scopedFonts;
      if(key==='activeElement')return shadow.activeElement;
      if(key==='querySelector')return body.querySelector.bind(body);
      if(key==='querySelectorAll')return body.querySelectorAll.bind(body);
      if(key==='getElementById')return shadow.getElementById.bind(shadow);
      if(key==='addEventListener')return (type,callback,options)=>listen(target,type,callback,options);
      const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
    }});
    listen(body,'click',event=>{
      const link=event.target.closest('a[href]');
      const href=link?.getAttribute('href');
      if(!href?.startsWith('#'))return;
      const target=shadow.getElementById(href.slice(1));
      if(!target)return;
      event.preventDefault();
      const gap=(body.querySelector('.site-top')?.offsetHeight||94)+16;
      nativeWindow.scrollTo({top:Math.max(0,target.getBoundingClientRect().top+nativeWindow.scrollY-gap),behavior:media('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    });
    mapObserver=new MutationObserver(()=>{
      const expanded=body.classList.contains('map-expanded');
      if(expanded&&!mapLocked){mapOverflow=nativeDocument.documentElement.style.overflow;mapLocked=true;nativeDocument.documentElement.style.overflow='hidden';}
      else if(!expanded&&mapLocked){nativeDocument.documentElement.style.overflow=mapOverflow;mapLocked=false;}
    });
    mapObserver.observe(body,{attributes:true,attributeFilter:['class']});
    for(const code of content.scripts){
      if(signal.aborted)return;
      new Function('document','window','addEventListener','removeEventListener','requestAnimationFrame','cancelAnimationFrame','setTimeout','clearTimeout','matchMedia',code)(
        scopedDocument,scopedWindow,(type,callback,options)=>listen(nativeWindow,type,callback,options),nativeWindow.removeEventListener.bind(nativeWindow),raf,cancelFrame,later,clearLater,media
      );
    }
    body.classList.remove('motion-pending');
    host.article={root:shadow,get readingMotion(){return state.hallReadingMotion;},get scrollReveal(){return state.hallScrollReveal;}};
    host.dataset.articleState='ready';
    listen(nativeWindow,'scroll',readingState,{passive:true});listen(nativeWindow,'resize',readingState);
    readingState();
  }).catch(error=>{
    if(signal.aborted)return;
    console.error('Hall article load failed',error);
    host.dispose();host.dataset.articleState='failed';
    (shadow||host).innerHTML='<p class="hall-article-loading">建筑介绍暂时未能载入。<a href="hall-article.html">打开完整介绍 ↗</a></p>';
  });
}
