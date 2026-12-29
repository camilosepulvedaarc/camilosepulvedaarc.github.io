/* =========================================================
   BOOK ENGINE — turns the pages. Shared by every book.
   You don't need to edit this file to add a new book.
   ========================================================= */
(function(){
const embedded=window.self!==window.top;           // true when opened from the bookshelf
if(embedded)document.documentElement.classList.add('embedded');
// Page size (width x height) is set per book with data-page="540x760" on #book
const _sz=(document.getElementById('book').dataset.page||'540x760').split('x').map(Number);
const W=_sz[0],H=_sz[1];
document.documentElement.style.setProperty('--pw',W+'px');document.documentElement.style.setProperty('--ph',H+'px');
const view=document.getElementById('view'),scaler=document.getElementById('scaler'),book=document.getElementById('book');
const leaves=[...document.querySelectorAll('.leaf')],N=leaves.length;
const baseL=document.getElementById('baseL'),baseR=document.getElementById('baseR');
const lbl=document.getElementById('lbl'),prevB=document.getElementById('prev'),nextB=document.getElementById('next'),hint=document.getElementById('hint');
// Page names under the arrows come from each page's title (or its data-title="...")
function title(face){if(!face)return'';if(face.dataset.title)return face.dataset.title;const h=face.querySelector('h2');return h?h.textContent.trim():''}
function spreadName(i){
  if(i===0)return'Cover';if(i===N)return'Back cover';
  const a=title(leaves[i-1].querySelector('.face.back')),b=title(leaves[i].querySelector('.face.front'));
  return[a,b].filter(Boolean).join(' · ')||'Pages';
}
let f=0,side='R',mob=false;
// On a phone the page that was on the left stays out of view while a page turns (2026-12-28)
function zs(){const busy=leaves.some(L=>L._anim);leaves.forEach((L,i)=>{if(!L._anim)L.style.zIndex=L.classList.contains('flipped')?i+1:N-i;L.style.visibility=(i===f||i===f-1||(busy&&i>=f-2&&i<=f+1))&&!(mob&&busy&&i===(side==='L'?f-2:f-1))?'':'hidden'})}
// Pinch-zoom check (the whole page zooms, also when the book is open inside the shelf page) (2026-12-21)
function zoomed(){try{const v=(embedded?parent:window).visualViewport;return !!v&&v.scale>1.01}catch(e){return false}}
function layout(){
  if(zoomed())return; // never resize the book while zoomed in
  const vw=document.documentElement.clientWidth,vh=document.documentElement.clientHeight;
  const was=mob; mob=vw<760;
  if(mob&&!was) side=f===0?'R':'L';
  const avail=vh-(mob?150:170);
  let s=mob?Math.min((vw-28)/W,avail/H):Math.min((vw-90)/(2*W),avail/H);
  s=Math.max(.2,Math.min(s,1.3));
  view.classList.add('ready');view.classList.toggle('mob',mob);
  view.style.width=(mob?W:2*W)*s+'px';view.style.height=H*s+'px';
  scaler.style.transform='scale('+s+')';
  position();
}
function position(){
  const tx=mob?(side==='L'?0:-W):(f===0?-W/2:f===N?W/2:0);
  book.style.transform='translateX('+tx+'px)';
  baseR.classList.toggle('on',f<N);baseL.classList.toggle('on',f>0);
  zs();
  let n;
  if(mob) n=f===0?'Front':f===N?'Back':'Page '+(side==='L'?2*f-1:2*f);
  else n=f===0?'Front':f===N?'Back':'Pages '+(2*f-1)+'–'+(2*f);
  const nm=(mob&&f>0&&f<N)?(title(side==='L'?leaves[f-1].querySelector('.face.back'):leaves[f].querySelector('.face.front'))||spreadName(f)):spreadName(f);
  lbl.innerHTML='<b>'+nm+'</b>'+n;
  prevB.disabled=f===0&&(!mob||side==='R');nextB.disabled=f===N;
  if(f>0)hint.classList.add('off');
}
// iPhones keep drawing the words on the side of the paper that faces away, mirrored. So the class bk (see engine.css) hides that side,
// and a turn ends when it has really ended, not after a fixed second (2026-12-28)
function flip(i,val){
  const L=leaves[i];L._anim=true;L.style.zIndex=N+5;L.classList.add('turning');[i-1,i,i+1].forEach(k=>{if(leaves[k])leaves[k].style.visibility=''});
  requestAnimationFrame(()=>L.classList.toggle('flipped',val));
  const away=()=>{L.classList.toggle('bk',new DOMMatrix(getComputedStyle(L).transform).m11<0);if(L._anim)requestAnimationFrame(away)};requestAnimationFrame(away);
  const done=()=>{clearTimeout(L._t);L._anim=false;L.classList.remove('turning');L.classList.toggle('bk',L.classList.contains('flipped'));zs()};
  L.ontransitionend=e=>{if(e.target===L&&e.propertyName==='transform')done()};
  clearTimeout(L._t);L._t=setTimeout(done,3000);
}
function next(){
  if(f>=N)return;
  if(mob){if(side==='R'){flip(f,true);f++;side='L'}else side='R'}
  else{flip(f,true);f++}
  position();
}
function prev(){
  if(mob){if(side==='L'){f--;flip(f,false);side='R'}else{if(f===0)return;side='L'}}
  else{if(f<=0)return;f--;flip(f,false)}
  position();
}
prevB.onclick=prev;nextB.onclick=next;
view.addEventListener('click',e=>{
  if(e.target.closest('.zb'))return;
  const r=view.getBoundingClientRect(),x=(e.clientX-r.left)/r.width;
  if(mob){x<.3?prev():next()}
  else{if(f===0)next();else if(f===N)prev();else(x<.5?prev():next())}
});
// One-finger swipe turns the page. A two-finger pinch, or panning while zoomed in, never does.
let sx=null,multi=false;
view.addEventListener('touchstart',e=>{if(e.touches.length>1)multi=true;if(e.touches.length===1&&!multi)sx=e.touches[0].clientX},{passive:true});
view.addEventListener('touchmove',e=>{if(e.touches.length>1){multi=true;sx=null}},{passive:true});
view.addEventListener('touchend',e=>{if(e.touches.length===0){const ok=sx!==null&&!multi&&!zoomed();const dx=ok?e.changedTouches[0].clientX-sx:0;sx=null;multi=false;if(Math.abs(dx)>40){e.preventDefault();dx<0?next():prev()}}});
view.addEventListener('touchcancel',()=>{sx=null;multi=false});
const lb=document.getElementById('lb'),li=lb.querySelector('img');
function key(k){
  if(lb.classList.contains('on')){if(k==='Escape')lb.classList.remove('on');return}
  if(k==='ArrowRight')next();
  if(k==='ArrowLeft')prev();
  if(k==='Escape'&&embedded)parent.postMessage({book:'close'},'*');
}
document.addEventListener('keydown',e=>key(e.key));
document.querySelectorAll('.zb').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();li.style.width='';li.onload=()=>{if(innerWidth<760){const r=li.naturalWidth/li.naturalHeight;li.style.width=(r>1?260:150)+'vw';lb.scrollTo((lb.scrollWidth-lb.clientWidth)/2,0)}};li.src=b.dataset.full;lb.classList.add('on');lb.classList.toggle('pan',innerWidth<760)}));
lb.addEventListener('click',()=>lb.classList.remove('on'));
// Messages from the bookshelf page: open the cover, or pass on arrow keys
addEventListener('message',e=>{
  const d=e.data||{};
  if(d.book==='open'&&f===0)next();
  if(d.book==='key')key(d.key);
});
function fit(){document.querySelectorAll('.cv-word').forEach(el=>{let fs=108;el.style.fontSize=fs+'px';const max=W-52-40;while(el.scrollWidth>max&&fs>50){fs-=2;el.style.fontSize=fs+'px'}})}
addEventListener('resize',layout);if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(!zoomed())layout()}); // re-fit once zoomed back out
layout();fit();if(document.fonts)document.fonts.ready.then(fit);
if(embedded)parent.postMessage({book:'ready'},'*');
})();
