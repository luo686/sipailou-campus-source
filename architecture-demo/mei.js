function meiFilm(b,solo=false){
 const [sign,roof,old,yard]=b.gallery;
 const image=(photo,alt,first=false)=>`<img src="${photo}" alt="${alt}" ${first?'fetchpriority="high"':'loading="lazy"'}>`;
 return `<div class="mei">
 <div class="m-progress"></div>
 <div class="m-open"><div class="m-shot" style="--yard:url('${yard.photo}')">
 <div class="m-panels" role="img" aria-label="林间小径通向梅庵">${[[0,89,13,16],[11,79,24,27],[21,71,38,20],[71,21,30,27],[79,10,12,22],[90,0,5,14],[29,29,0,0]].map(([l,r,t,a],i)=>`<div style="--l:${l}%;--r:${r}%;--t:${t}%;--b:${a}%;--delay:${[12,7,2,4,9,14,0][i]}%"><i></i></div>`).join('')}</div>
 <div class="m-title"><small>东南大学　／　四牌楼校区</small><h1>梅庵</h1><span>MEI AN</span></div>
 <div class="m-cue">向下滚动<i></i></div>
 <div class="m-line">六朝松旁，<br>曾有三间茅屋。</div></div></div>
 <section class="m-pair"><figure>${image(old.photo,old.caption)}<figcaption>1920 年代　·　梅庵</figcaption></figure>
 <div><small>一　／　得名</small><h2>三间茅屋，<br>一个人的别号。</h2><p>${b.sections[0].body}</p></div></section>
 <section class="m-wide">${image(b.photo,b.photoCaption)}<div><small>二　／　琴声</small><h2>在这里，<br>有人听琴。</h2><p>${b.sections[1].body.split('1921')[0]}</p></div></section>
 <section class="m-words"><small>1921 — 1923</small><h2>也有人在这里议事。</h2><p>1921${b.sections[1].body.split('1921')[1]}</p></section>
 <div class="m-dissolve"><div class="m-shot"><div class="m-track">
 ${[[b.photo,'树影下的外墙'],[roof.photo,'中式坡屋面'],[sign.photo,'柳诒徵题写的匾额']].map(([src,label])=>`<figure>${image(src,label)}<figcaption>${label}</figcaption></figure>`).join('')}
 </div><div class="m-label">三　／　檐下的题字</div></div></div>
 <section class="m-words"><small>1947</small><h2>抬头，再读「梅庵」。</h2><p>${b.sections[2].body}</p></section>
 <img class="m-return" src="${yard.photo}" loading="lazy" alt="梅庵庭院"><section class="m-end"><small>四　／　回到庭院</small><p>${b.sections[3].body}</p>
 <details><summary>建筑资料与图片署名</summary>${b.facts.map(f=>`<p>${f.label}　${f.value}</p>`).join('')}${b.gallery.map(g=>`<p>${g.caption} · ${g.credit}</p>`).join('')}${b.sources.map(s=>`<a href="${s.url}" target="_blank" rel="noopener">${s.title} ↗</a>`).join('')}</details>
 ${solo?'<a href="#top">回到开场 ↑</a>':'<a href="#buildings">← 返回建筑列表</a>'}</section></div>`;
}
