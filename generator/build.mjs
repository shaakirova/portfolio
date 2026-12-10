import { readFile, writeFile, readdir, mkdir, copyFile } from 'node:fs/promises';
const dist = new URL('../generated/',import.meta.url);
const file = path => new URL(path,dist);
const rows = (await readFile(new URL('projects.tsv',import.meta.url),'utf8')).trim().split('\n').map(line => {
 const [id,slug,category,title,type,desc,existing] = line.split('\t');
 return {id,slug,category,title,type,desc,existing};
});
const caseDetails = JSON.parse(await readFile(new URL('case-details.json',import.meta.url),'utf8'));
const names = {all:'Все',products:'Продукты и интерфейсы',web:'Сайты',analytics:'Аналитика',decks:'Презентации',graphics:'Графика'};
const media = await readdir(file('media/'));
const decks = JSON.parse(await readFile(file('media/decks.json'),'utf8'));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const parts = p => media.filter(m => m.startsWith(p.id+'-') && m.endsWith('.jpg')).sort();
const clips = {13:'tracker.mp4',32:'deepsweep.mp4',37:'glasses.mp4'};
const video = p => media.includes(clips[p.id]) ? clips[p.id] : '';
const cover = p => decks[p.id] ? p.id+'-deck-cover.jpg' : media.includes(p.id+'-cover.jpg') ? p.id+'-cover.jpg' : parts(p)[0];
const directory = p => 'work/'+p.slug+'/index.html';
function frame(title,desc,depth,main,home=false,deck=false) {
 return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta name="theme-color" content="#f5f4ee"><link rel="icon" type="image/svg+xml" href="'+depth+'favicon.svg"><link rel="stylesheet" href="'+depth+'style.css"></head><body><a class="skip" href="#main">К содержанию</a><header class="wrap top"><a class="logo" href="'+depth+'index.html" aria-label="OOOPS! — портфолио">OOOPS!</a><span class="mono">Портфолио студии</span><a class="toplink" href="https://ooops.agency/">Сайт студии ↗</a></header>'+main+'<footer class="foot"><div class="wrap"><strong>OOOPS!</strong><a class="mono" href="https://ooops.agency/#contact">Обсудить проект ↗</a></div></footer>'+(home?'<script src="filter.js" defer></script>':'')+(deck?'<script src="'+depth+'deck.js" defer></script>':'')+'</body></html>';
}
const tags = p => caseDetails[p.slug]?.alsoAnalytics ? p.category+' analytics' : p.category;
const tabs=Object.entries(names).map(([key,label])=>'<a href="'+(key==='all'?'?':'?type='+key)+'" class="filter" data-type="'+key+'" aria-current="'+(key==='all')+'">'+label+' <small>'+(key==='all'?rows.length:rows.filter(r=>tags(r).split(' ').includes(key)).length)+'</small></a>').join('');
const promoted = ['sofe','time-lab','dvor-deti','calendar','credit-dashboard'];
const ordered = [...promoted.map(slug=>rows.find(p=>p.slug===slug)),...rows.filter(p=>!promoted.includes(p.slug))];
const visual = (p,i) => {
 const highlight = caseDetails[p.slug]?.highlight;
 if (highlight) return '<div class="analytics-preview"><strong>'+esc(highlight[0])+'</strong><span>'+esc(highlight[1])+'</span></div>';
 if (p.slug==='sofe') return '<div class="sofe-previews">'+[1,0,2].map(n=>'<img src="media/21-'+n+'.jpg" alt="" decoding="async">').join('')+'</div>';
 if (cover(p)) return '<img src="media/'+cover(p)+'" alt="" loading="'+(i<2?'eager':'lazy')+'" decoding="async">';
 return '<span class="title-cover '+p.slug+'">'+esc(p.title)+'<small>'+esc(p.type)+'</small></span>';
};
const cards=ordered.map((p,i)=>'<a class="card" data-type="'+tags(p)+'" href="'+directory(p)+'"><div class="card-art '+(p.category==='decks'?'deck-card':([1,4,5,6,7,8,9,10,11,13,14,35,43].includes(+p.id)?'contain':''))+'">'+visual(p,i)+(p.category==='decks'?'':'<span class="badge mono">'+names[p.category]+'</span>')+'</div><div class="card-caption"><div><h2>'+esc(p.title)+'</h2><span class="type">'+esc(p.type)+'</span></div><span class="arrow" aria-hidden="true">↗</span></div></a>').join('\n');
const landing='<main id="main" class="wrap"><section class="hero"><div class="hero-kicker mono"><span class="dot"></span> OOOPS! / Digital-портфолио</div><h1>Работы<span>.</span></h1><p>Исследуем рынки и продукты, проектируем сайты и интерфейсы, создаём презентации и айдентику. Выберите направление или листайте весь каталог.</p><div class="index mono" aria-hidden="true">OOOPS! STUDIO<br>01 — '+rows.length+'</div></section><div class="toolbar"><nav class="filters" aria-label="Фильтр по типу работы">'+tabs+'</nav><span class="counter mono" aria-live="polite">'+rows.length+' / '+rows.length+'</span></div><section class="grid" data-filter="all" aria-label="Работы">'+cards+'</section></main>';
await writeFile(file('index.html'),frame('Работы — OOOPS!','Портфолио OOOPS!: сайты, продукты, аналитика, презентации и графика.', '',landing,true));
for(const [i,p] of rows.entries()){
 const info = caseDetails[p.slug] ?? {};
 const flow=media.includes(p.id+'-flow.jpg')?'../../media/'+p.id+'-flow.jpg':'';
 const mediaHTML=flow?'<figure class="full-project"><img src="'+flow+'" alt="'+esc(p.title)+' — полный макет" decoding="async"><figcaption><a href="'+flow+'" target="_blank" rel="noopener">Открыть полный макет ↗</a></figcaption></figure>':parts(p).filter(m=>!m.endsWith('-cover.jpg')).map((m,j)=>'<figure><img src="../../media/'+m+'" alt="'+esc(info.captions?.[j] ?? p.title+' — фрагмент '+(j+1))+'" '+(j?'loading="lazy" ':'')+'decoding="async">'+(info.captions?.[j]?'<figcaption>'+esc(info.captions[j])+'</figcaption>':'')+'</figure>').join('');
 const deck=decks[p.id];
 const slideCover='../../media/'+p.id+'-deck-cover.jpg';
 const viewer=deck?'<section class="deck-viewer" aria-label="Слайды презентации" data-cover="'+slideCover+'" data-pack="../../media/'+p.id+'-deck-" data-ranges="'+esc(JSON.stringify(deck.ranges))+'"><div class="deck-stage"><img src="'+slideCover+'" alt="Обложка презентации"></div><div class="deck-controls"><div class="deck-nav"><button type="button" data-prev aria-label="Предыдущий слайд" disabled>←</button><select aria-label="Выбрать слайд">'+deck.ranges.map((_,j)=>'<option value="'+j+'">'+(j+1)+' / '+deck.ranges.length+'</option>').join('')+'</select><button type="button" data-next aria-label="Следующий слайд" '+(deck.ranges.length===1?'disabled':'')+'>→</button></div><span class="deck-status" role="status">1 из '+deck.ranges.length+'</span><a class="deck-full" href="'+slideCover+'" target="_blank" rel="noopener">Открыть в полном размере ↗</a></div></section>':'';
 const clip=video(p)?'<figure><video controls playsinline preload="none" '+(cover(p)?'poster="../../media/'+cover(p)+'" ':'')+'aria-label="'+esc(p.title)+' — демонстрация"><source src="../../media/'+video(p)+'" type="video/mp4"></video></figure>':'';
 const next=rows[(i+1)%rows.length];
 const highlight=info.highlight?'<aside class="analytics-highlight"><strong>'+esc(info.highlight[0])+'</strong><span>'+esc(info.highlight[1])+'</span></aside>':'';
 const source=info.source?'<a class="mono" href="https://github.com/ulko31/'+esc(info.source)+'">Подробнее о проекте на GitHub ↗</a>':'';
 const existing=p.existing?'<a class="mono" href="https://ooops.agency'+(p.existing.startsWith('/')?p.existing:'/portfolio/'+p.existing)+'">Кейс на сайте студии ↗</a>':'';
 const original=info.url?'<a class="demo-original mono" href="'+esc(info.url)+'" target="_blank" rel="noopener">'+esc(info.label)+' ↗</a>':'';
 const demo=info.embed?'<a class="demo-link" href="#demo">Попробовать в портфолио ↓</a>':info.url?'<a class="demo-link" href="'+esc(info.url)+'">'+esc(info.label)+' ↗</a>':'';
 const details=info.details?.length?'<div class="case-details'+(info.details.length===3?' three':'')+'">'+info.details.map(([label,copy])=>'<section><h2>'+esc(label)+'</h2><p>'+esc(copy)+'</p></section>').join('')+'</div>':'';
 const embed=info.embed?'<section id="demo" class="demo-section'+(p.slug==='sofe'?' demo-mobile':'')+'"><div class="demo-heading"><div><span class="mono">Рабочая версия</span><h2>Попробовать вживую</h2><p>'+esc(info.demoHint ?? '')+'</p></div>'+original+'</div><div class="demo-window"><iframe class="case-embed" src="'+esc(info.embed)+'" title="'+esc(p.title)+' — интерактивное демо" loading="lazy"></iframe></div></section>':'';
 const main='<main id="main" class="wrap case"><a class="back mono" href="../../index.html?type='+p.category+'">← '+names[p.category]+'</a><header class="case-header"><span class="mono">'+String(i+1).padStart(2,'0')+' / '+esc(p.type)+'</span><h1>'+esc(p.title)+'</h1><p class="case-intro">'+esc(p.desc)+'</p>'+demo+'</header>'+details+highlight+'<div class="case-layout'+(p.slug==='sofe'?' phone-gallery':'')+'">'+(viewer||clip+mediaHTML)+'</div>'+embed+'<nav class="more" aria-label="Дальше">'+existing+source+'<a class="mono" href="../'+next.slug+'/index.html">Далее: '+esc(next.title)+' →</a></nav></main>';
 await mkdir(file('work/'+p.slug+'/'),{recursive:true});
 await writeFile(file(directory(p)),frame(p.title+' — OOOPS!',p.desc,'../../',main,false,Boolean(deck)));
}
for (const n of ['style.css','filter.js','favicon.svg','deck.js']) await copyFile(new URL(n,import.meta.url),file(n));
console.log(rows.length+' страниц работ');
