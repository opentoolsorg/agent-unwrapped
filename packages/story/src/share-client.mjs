/** Inlined into story.html — git-wrapped-style ending sheets (share + save). */

export const shareClientSource = `
function platformShareUrl(platform,text,url,title){
 const msg=(t,u)=>{t=String(t||'').trim();u=String(u||'').trim();if(!u)return t;if(!t)return u;if(t.includes(u))return t;return t+'\\n\\n'+u};
 const compose=msg(text,url);
 const enc=(s)=>encodeURIComponent(s);
 if(platform==='twitter'){
  const max=280;const body=compose;let out=body;if(out.length>max)out=out.slice(0,max-1).trimEnd()+'…';
  return 'https://twitter.com/intent/tweet?text='+enc(out);
 }
 if(platform==='linkedin')return 'https://www.linkedin.com/feed/?shareActive=true&text='+enc(compose);
 if(platform==='threads')return 'https://www.threads.net/intent/post?text='+enc(compose);
 if(platform==='bluesky')return 'https://bsky.app/intent/compose?text='+enc(compose);
 if(platform==='reddit')return 'https://www.reddit.com/submit?'+new URLSearchParams({title:title||compose.slice(0,120)||'My Agent Wrapped',url:url||''});
 if(platform==='whatsapp')return 'https://wa.me/?text='+enc(compose);
 return url||'';
}
function initEndingUi(){
 const meta=typeof exportMeta!=='undefined'&&exportMeta?exportMeta:{captions:{},shareUrl:location.href,files:{}};
 const captions=meta.captions||{};
 const defaultKey=meta.defaultCaption||'twitter';
 const initial=captions[defaultKey]||captions.default||caption(story);
 const url=meta.shareUrl||'https://github.com/princepal9120/agent-unwrapped';
 const getText=()=>{const area=$('#share-sheet [data-caption]');return(area&&area.value)||initial};
 const backdrop=$('#sheet-backdrop');
 const shareSheet=$('#share-sheet');
 const saveSheet=$('#save-sheet');
 const area=$('#share-sheet [data-caption]');
 if(area)area.value=initial;
 function openSheet(which){backdrop.hidden=false;shareSheet.hidden=which!=='share';saveSheet.hidden=which!=='save';document.body.classList.add('sheet-open')}
 function closeSheets(){backdrop.hidden=true;shareSheet.hidden=true;saveSheet.hidden=true;document.body.classList.remove('sheet-open')}
 backdrop?.addEventListener('click',closeSheets);
 document.querySelectorAll('[data-close-sheet]').forEach((b)=>b.addEventListener('click',closeSheets));
 $('#ending-share')?.addEventListener('click',()=>{if(navigator.share){navigator.share({title:'agent-unwrapped',text:getText(),url}).catch(()=>openSheet('share'))}else openSheet('share')});
 $('#ending-save')?.addEventListener('click',()=>openSheet('save'));
 $('#ending-replay')?.addEventListener('click',()=>{playing=false;sync();show(0)});
 shareSheet?.querySelectorAll('[data-share]').forEach((btn)=>{
  btn.addEventListener('click',()=>{const p=btn.dataset.share;
   if(p==='copy-link'){navigator.clipboard.writeText(url).catch(()=>{});const label=btn.dataset.label||'Copy link';btn.textContent='Link copied ✓';setTimeout(()=>{btn.textContent=label},1400);return}
   const href=platformShareUrl(p,getText(),url,story.private?'My Agent Wrapped':getText().slice(0,80));
   if(href)window.open(href,'_blank','noopener,noreferrer');
  });
 });
 const saveFormats=[
  {id:'story',label:'Story',ratio:'9:16',hint:'Best for Reels, TikTok, and portrait posts',fileKey:'videoPortrait',fallback:'cardPortrait',dl:'wrapped-portrait.mp4'},
  {id:'feed',label:'Feed',ratio:'4:5',hint:'Best for LinkedIn and Instagram feed',fileKey:'videoFeed',fallback:'card',dl:'wrapped-feed.mp4'},
  {id:'card',label:'Card',ratio:'4:5 still',hint:'PNG share card from this summary',fileKey:'card',canvas:true,dl:'agent-unwrapped-card.png'},
 ];
 let savePick='card';
 function fileExists(key){const f=meta.files&&meta.files[key];return!!f}
 function renderSaveTiles(){
  const host=$('#save-formats'); if(!host)return;
  host.innerHTML=saveFormats.map((f)=>"<button type=\\"button\\" class=\\"save-tile"+(savePick===f.id?' on':'')+"\\" data-save-pick=\\""+f.id+"\\"><b>"+f.label+"</b><small>"+f.ratio+"</small></button>").join('');
  host.querySelectorAll('[data-save-pick]').forEach((btn)=>btn.addEventListener('click',()=>{savePick=btn.dataset.savePick;renderSaveTiles();updateSaveHint()}));
 }
 function updateSaveHint(){
  const fmt=saveFormats.find((f)=>f.id===savePick)||saveFormats[2];
  const hint=$('#save-hint'); if(hint)hint.textContent=fmt.hint;
  const dl=$('#save-download'); if(dl)dl.textContent='Download '+fmt.label.toLowerCase()+(fmt.canvas?' image':'');
 }
 function runSave(){
  const fmt=saveFormats.find((f)=>f.id===savePick)||saveFormats[2];
  if(fmt.canvas){const a=document.createElement('a');a.download=fmt.dl;a.href=$('#card').toDataURL('image/png');a.click();return}
  const key=fileExists(fmt.fileKey)?fmt.fileKey:fmt.fallback;
  const href=(meta.files&&meta.files[key])||null;
  if(href){const a=document.createElement('a');a.download=fmt.dl;a.href=href;a.click()}
 }
 renderSaveTiles(); updateSaveHint();
 $('#save-download')?.addEventListener('click',runSave);
 window.__endingConfetti=()=>{
  if(still)return;
  const root=$('#confetti-root'); if(!root||root.dataset.done)return;
  root.dataset.done='1';
  const colors=['#b7ff4d','#ff4d9d','#52e5ff','#ffd166','#7c5cff'];
  for(let i=0;i<36;i++){const p=document.createElement('i');p.style.setProperty('--x',Math.random()*100+'%');p.style.setProperty('--r',(Math.random()*360)+'deg');p.style.setProperty('--d',(2+Math.random()*1.5)+'s');p.style.setProperty('--c',colors[i%colors.length]);root.appendChild(p);setTimeout(()=>p.remove(),3200)}
 };
}
function initShareBar(){initEndingUi()}
`.trim();