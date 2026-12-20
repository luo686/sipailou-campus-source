(()=>{
'use strict';
const specs={
 'power-building':['POWER','1957','多翼平面',0,[2,1,0],'PLAN','空间组织','wusi'],
 wusi:['1954','1954','新民族形式',1,[4,0,1],'02','两层门头','qiangong'],
 qiangong:['QIANGONG','1987 重建','教学空间',1,[0,2,3],'1987','重建与现状','power-building']
};
const id=document.body.className,build=k=>window.CAMPUS_PUBLISHED_BUILDINGS.find(b=>b.id===k);
const b=build(id),[word,year,theme,cover,order,focus,subject,next]=specs[id],other=build(next),pics=b.gallery;
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],motion=matchMedia('(prefers-reduced-motion: reduce)');
const rule=(n,t,en)=>'<div class="rule"><b>'+n+'</b>'+t+'<small>'+en+'</small></div>';
const image=(n,priority='lazy')=>'<img loading="'+priority+'" src="'+pics[n].photo+'" alt="'+pics[n].caption+'">';
const shot=n=>'<button class="shot" data-photo="'+n+'" aria-label="查看原图 · '+pics[n].caption+'">'+image(n)+'</button><figcaption>'+pics[n].caption+'<span aria-hidden="true">↗</span></figcaption>';
const copy=n=>!b.sections[n]?"":'<h3>'+b.sections[n].title+'</h3><p>'+b.sections[n].body.replaceAll("\n","</p><p>")+'</p>';
const nextURL=next+'-story.html';
document.querySelector('main').innerHTML=`
<header class="bar"><a href="index.html#buildings" aria-label="返回建筑列表"><i></i>SEU</a><small>SIPAILOU　/　${b.number}</small><button id="open" aria-controls="menu" aria-expanded="false">目录 <b>＝</b></button></header>
<div id="top" class="hero">
<div class="cover">${image(cover,'eager')}<small class="label">${year}　/　${theme}</small></div>
<div class="type"><div class="word" aria-hidden="true">${[...word].map((c,i)=>'<span style="--n:'+i+'">'+c+'</span>').join('')}<i>.</i></div>
<div class="identity"><h1>${b.name}</h1><a href="#read">建筑解读 <b>↓</b></a></div></div></div>
<section id="read">${rule('01',theme,'ARCHITECTURE')}<p class="intro"></p>
<div class="spread"><figure>${shot(order[0])+copy(0)}</figure><figure>${shot(order[1])+copy(1)}</figure></div></section>
<section class="paper" id="study">${rule('02',subject,'IN FOCUS')}
<div class="study"><figure>${shot(order[2])}</figure><div><div class="big" aria-hidden="true">${focus}<i>.</i></div>${copy(2)}</div></div>
${b.sections[3]?copy(3):""}
<div id="lens"></div>
<div class="strip" aria-label="照片集">${pics.map((g,i)=>'<button data-photo="'+i+'" aria-label="查看原图 · '+g.caption+'">'+image(i)+'</button>').join('')}</div></section>
<footer id="archive">${rule('03','建筑档案','ARCHIVE')}
<dl class="facts">${b.facts.map(f=>'<div><dt>'+f.label+'</dt><dd>'+f.value+'</dd></div>').join('')}</dl>
<a class="btn" href="index.html#building/${id}-info">图集与校园地图 <b>↗</b></a>
<details><summary>史料与影像来源</summary>${b.sources.map(s=>'<a target="_blank" rel="noopener" href="'+s.url+'">'+s.title+' ↗</a>').join('')}
${pics.map(g=>'<p>'+g.caption+' · '+g.credit+'</p>').join('')}<p>页面采用黑白裁切，点击照片查看原图。署名共享的影像沿用原许可。</p><a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0 ↗</a></details>
<a class="next" href="${nextURL}"><small>下一座　/　${other.number}</small><strong>${other.name} <em>↗</em></strong></a>
<div class="bottom"><a href="index.html#buildings">← 建筑列表</a><a href="#top">回到顶部 ↑</a></div></footer>
<dialog id="menu" aria-label="章节目录"><div class="bar">${b.name}<button data-close>关闭　×</button></div><nav>
<a href="#top">开场<small>00</small></a><a href="#read">${theme}<small>01</small></a><a href="#study">${subject}<small>02</small></a><a href="#archive">建筑档案<small>03</small></a>
<a href="${nextURL}">${other.name}<small>下一座 ↗</small></a><a href="index.html#buildings">建筑列表<small>↗</small></a></nav></dialog>
<dialog id="viewer" aria-label="影像浏览"><div class="bar"><small></small><button data-close aria-label="关闭原图">×</button></div><img alt=""><div class="bar"><button aria-label="上一张">←</button><span aria-live="polite"></span><button aria-label="下一张">→</button></div></dialog>`;
const hero=$('.hero'),coverBox=$('.cover'),title=$('.word'),intro=$('.intro');
const lens=$('#lens');
if(id==='power-building'){
 lens.innerHTML='<h3>新旧影像对照</h3><p>拖动分界线，对照校史馆旧照与 2013 年的入口近景。两张照片的取景角度不同。</p><div class="compare">'+image(0)+'<div>'+image(2)+'</div><i></i><small>校史馆旧照</small><small>2013</small><input aria-label="旧照显示比例" type="range" min="0" max="100" value="50"></div>';
 const slider=$('.compare input');
 slider.oninput=()=>lens.style.setProperty('--split',slider.value+'%');
}else{
 const dates=id==='wusi';
 const scenes=dates?[
 ['1952','南京工学院成立，增设教学与实验用房成为校园建设的重要任务。',5],
 ['1954','五四楼建成。楼名取自这一年，南入口上方保留着这三个字。',1],
 ['2013','这一年的校园照片记录了南立面的青砖墙、成排的窗和浅色门头。',0]
 ]:[
 ['方格墙','小方格密集排列。沿着竖向边框向上看，可以辨认整片格墙的边界。',1],
 ['入口','入口上方的横梁和两侧的竖向构件，框出了写有楼名的墙面。',2],
 ['庭院','从庭院回望，连排的大窗和层间的横线构成尺度更大的网格。',3]
 ];
 lens.innerHTML='<h3>'+(dates?'校舍年表':'立面观察')+'</h3><div class="choices">'+scenes.map(item=>'<button type="button">'+item[0]+'</button>').join('')+'</div><div class="scene"><div class="view"></div><div aria-live="polite"><strong></strong><p></p><small></small></div></div>';
 const buttons=all('.choices button');
 function select(i){
  const [name,description,n]=scenes[i];
  buttons.forEach((v,k)=>v.setAttribute('aria-pressed',k===i));
  $('.view').innerHTML=image(n,'eager');$('.scene strong').textContent=name;
  $('.scene p').textContent=description;$('.scene small').textContent='配图 / '+pics[n].caption+(dates&&i<2?'（非当年影像）':'');
  if(!motion.matches){
   $('.scene strong').animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:500});
   $('.view img').animate([{clipPath:dates?'inset(0 0 100% 0)':'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:550,easing:'cubic-bezier(.22,.76,.2,1)'});
  }
 }
 buttons.forEach((v,i)=>v.onclick=()=>select(i));select(dates?1:0);
}
function fit(){title.style.setProperty('--fit',($('.type').clientWidth-2)/title.offsetWidth)}
fit();new ResizeObserver(fit).observe(hero);
const letters=[...b.intro].map(c=>{const s=document.createElement('span');s.textContent=c;intro.append(s);return s});
intro.setAttribute('aria-label',b.intro);
const ready=()=>{coverBox.classList.add('ready');all('.slice').forEach(e=>e.remove())};
if(motion.matches||location.hash) ready();
else{
 const grid=id==='qiangong',power=id==='power-building',cols=grid?5:power?3:1,rows=grid?5:power?1:4;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const el=document.createElement('div'),dx=100/cols,dy=100/rows;
 el.className='slice';el.setAttribute('aria-hidden','true');
 const inset=k=>[j*dy+k*dy,100-(i+1)*dx+k*dx,100-(j+1)*dy+k*dy,i*dx+k*dx].map(n=>n+'%').join(' ');
 el.style.cssText='--clip:'+inset(-.001)+';--start:'+inset(.495)+';--d:'+((grid?i+j:power?[1,0,2][i]:j)*.105)+'s;--x:'+(power?(i-1)*26:(j%2?16:-16))+'%;--y:'+(power?(i===1?42:-15):0)+'%';
 const layer=$('.cover img').cloneNode();layer.alt='';el.append(layer);coverBox.insertBefore(el,$('.label'));
 }
 setTimeout(ready,2300)
}
const menu=$('#menu'),viewer=$('#viewer');
$('#open').onclick=()=>{menu.showModal();$('#open').setAttribute('aria-expanded',true)};
menu.onclose=()=>$('#open').setAttribute('aria-expanded',false);
all('dialog').forEach(d=>d.onclick=e=>{if(e.target.closest('a,[data-close]'))d.close()});
let current=0;
function photo(n){
 current=(n+pics.length)%pics.length;
 const g=pics[current];$('#viewer img').src=g.photo;$('#viewer img').alt=g.caption;
 $('#viewer span').textContent=g.caption;$('#viewer small').textContent=b.name+'　/　'+(current+1)+' — '+pics.length;
}
all('[data-photo]').forEach(el=>el.onclick=()=>{photo(+el.dataset.photo);viewer.showModal()});
const controls=all('#viewer .bar:last-child button');
controls[0].onclick=()=>photo(current-1);controls[1].onclick=()=>photo(current+1);
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')photo(current-1);if(e.key==='ArrowRight')photo(current+1)};
let start;viewer.ontouchstart=e=>start=e.touches[0].clientX;viewer.ontouchend=e=>{let dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>55)photo(current-Math.sign(dx))};
if(!motion.matches){
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}));
 all('figure,.record,.study>div,.next').forEach(el=>{el.classList.add('wait');io.observe(el)});
}
const photos=all('.shot img'),head=$('header');
let prev=scrollY,ticking=false;
function draw(){
 ticking=false;
 if(Math.abs(scrollY-prev)>6){head.classList.toggle('away',scrollY>prev&&scrollY>80);prev=scrollY}
 if(motion.matches)return;
 const q=Math.max(0,Math.min(1,scrollY/hero.offsetHeight));
 hero.style.setProperty('--q',q);
 const r=intro.getBoundingClientRect(),p=(innerHeight*.85-r.top)/(.3*innerHeight+r.height*.65);
 letters.forEach((el,i)=>el.style.setProperty('--lit',Math.max(.36,Math.min(1,.36+(p*letters.length-i)*.18))));
 photos.forEach(el=>{const box=el.getBoundingClientRect();el.style.setProperty('--dy',Math.min(3.6,Math.max(-3.6,(box.top+box.height/2-innerHeight/2)/innerHeight*7))+'%')})
}
function queue(){if(!ticking){requestAnimationFrame(draw);ticking=true}}
draw();addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}));
})();
