/** Inlined into story.html — opens share intents and local downloads (file:// safe). */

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
function initShareBar(){
 const meta=typeof exportMeta!=='undefined'&&exportMeta?exportMeta:{captions:{},shareUrl:location.href,files:{}};
 const bar=document.getElementById('sharebar'); if(!bar)return;
 const area=bar.querySelector('[data-caption]');
 const captions=meta.captions||{};
 const defaultKey=meta.defaultCaption||'twitter';
 const initial=captions[defaultKey]||captions.default||caption(story);
 if(area)area.value=initial;
 const url=meta.shareUrl||'https://github.com/opentoolsorg/agent-unwrapped';
 const getText=()=>(area&&area.value)||initial;
 bar.querySelectorAll('[data-share]').forEach(btn=>{
  btn.addEventListener('click',()=>{const p=btn.dataset.share; if(p==='copy'){navigator.clipboard.writeText(url).catch(()=>{});btn.textContent='Copied!';setTimeout(()=>{btn.textContent=btn.dataset.label||'Copy link'},1200);return}
   if(p==='copy-caption'){navigator.clipboard.writeText(getText()).catch(()=>{});btn.textContent='Copied!';setTimeout(()=>{btn.textContent=btn.dataset.label||'Copy caption'},1200);return}
   const href=platformShareUrl(p,getText(),url,story.private?'My Agent Wrapped':getText().slice(0,80));
   if(href)window.open(href,'_blank','noopener,noreferrer');
  });
 });
 bar.querySelectorAll('[data-download]').forEach(link=>{
  const key=link.dataset.download; const file=(meta.files&&meta.files[key])||key;
  if(file)link.setAttribute('href',file);
  link.toggleAttribute('hidden',!file);
 });
 if(navigator.share){const native=bar.querySelector('[data-native-share]'); if(native){native.hidden=false;native.addEventListener('click',async()=>{try{await navigator.share({title:'agent-unwrapped',text:getText(),url});}catch{}});}}
}
`.trim();