/* Opens a book on top of the page, and plays the opening film. The books turn their own pages (books/book.js) and talk to this page with messages.
   A link like /#read-maple opens that book right away, and the browser's back button closes it. Without JavaScript the links simply open the book's own page. */
(function(){
  var reader=document.getElementById('reader'),frame=document.getElementById('frame'),close=document.getElementById('close');
  var isOpen=false,arrived=false,loaded=false,fly=null,from=null;
  var at='about:blank';function go(u){at=u;frame.contentWindow.location.replace(u)}   // replace: a book must not add its own steps to the back button
  function target(r){                                   // where the closed book lies inside its page
    var vw=document.documentElement.clientWidth,vh=innerHeight,m=vw<760,w=m?Math.min(vw-28,(vh-150)*r):Math.min((vw-90)/2,(vh-170)*r),h=w/r;
    return{left:(vw-w)/2,top:(vh-(h+62))/2,width:w};
  }
  function finish(){
    if(!isOpen||!arrived||!loaded||reader.classList.contains('ready'))return;   // the book reports ready and the frame reports loaded: once is enough
    reader.classList.add('ready');close.focus({preventScroll:true});
    setTimeout(function(){if(fly){var f=fly;fly=null;f.style.opacity='0';setTimeout(function(){f.remove()},400)}
      if(isOpen&&frame.contentWindow)frame.contentWindow.postMessage({book:'open'},'*')},250);
    // a phone shows one page at a time: don't stop on an empty inside cover
    if(document.documentElement.clientWidth<760)setTimeout(function(){try{var d=frame.contentDocument,p=d.querySelector('.leaf .face.back');if(isOpen&&p&&!p.textContent.trim()&&!p.querySelector('img,svg'))d.getElementById('next').click()}catch(e){}},700);
  }
  function open(key,el){
    if(isOpen)return;var a=document.querySelector('.book[data-book="'+key+'"]');if(!a)return;
    isOpen=true;arrived=loaded=false;from=el||a;
    var c=a.querySelector('img'),r=c.getBoundingClientRect(),seen=el===a&&r.bottom>0&&r.top<innerHeight;
    if(seen&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
      var t=target(c.naturalWidth/c.naturalHeight||.71);fly=new Image();fly.src=c.currentSrc||c.src;fly.className='fly';fly.alt='';
      fly.style.left=r.left+'px';fly.style.top=r.top+'px';fly.style.width=r.width+'px';document.body.appendChild(fly);void fly.offsetWidth;
      fly.style.transform='translate('+(t.left-r.left)+'px,'+(t.top-r.top)+'px) scale('+t.width/r.width+')';
    }
    setTimeout(function(){arrived=true;finish()},fly?740:60);
    reader.classList.add('on');reader.setAttribute('aria-hidden','false');document.body.classList.add('reading');
    go(a.href);
  }
  function shut(){
    if(!isOpen)return;isOpen=false;reader.classList.remove('on','ready');reader.setAttribute('aria-hidden','true');document.body.classList.remove('reading');
    if(fly){fly.remove();fly=null}setTimeout(function(){if(!isOpen)go('about:blank')},450);if(from)from.focus({preventScroll:true});
  }
  function leave(){if(history.state&&history.state.read)history.back();else{history.replaceState(null,'',location.pathname);shut()}}
  document.addEventListener('click',function(e){
    var a=e.target.closest('a[data-book]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    e.preventDefault();history.pushState({read:1},'','#read-'+a.dataset.book);open(a.dataset.book,a);
  });
  addEventListener('popstate',function(){var m=location.hash.match(/^#read-(.+)/);if(m)open(m[1]);else shut()});
  frame.addEventListener('load',function(){if(isOpen&&at.indexOf('about:blank')<0){loaded=true;finish()}});
  addEventListener('message',function(e){if(e.origin!==location.origin&&e.origin!=='null')return;var d=e.data||{};if(d.book==='ready'){loaded=true;finish()}if(d.book==='close')leave()});
  close.addEventListener('click',leave);
  document.addEventListener('keydown',function(e){if(!isOpen)return;if(e.key==='Escape')leave();
    if(e.key==='Tab'&&document.activeElement!==close){e.preventDefault();close.focus()}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')frame.contentWindow.postMessage({book:'key',key:e.key},'*')});
  var h=location.hash.match(/^#read-(.+)/);if(h)open(h[1]);
})();

/* Plays the build once. If the video can't play, or the visitor asked for less motion, the finished picture is simply there. */
(function(){
  var h=document.querySelector('.hero'),v=h.querySelector('video'),b=h.querySelector('.again');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.remove();return}
  function end(){h.classList.remove('on');b.hidden=false}
  function stopped(e){if(e&&e.name==='AbortError')return;end()}                                   // only paused for a moment: not the end
  function start(){b.hidden=true;v.currentTime=0;var p=v.play();if(p)p.catch(stopped)}
  v.addEventListener('playing',function(){b.hidden=true;h.classList.add('on')});
  v.addEventListener('timeupdate',function(){if(v.duration&&v.currentTime>v.duration-1.5)h.classList.remove('on')});   // the lit room melts into the lit house
  v.addEventListener('ended',end);b.addEventListener('click',start);
  new IntersectionObserver(function(e){if(v.ended||b.hidden===false)return;e[e.length-1].isIntersecting?v.play().catch(stopped):v.pause()},{threshold:.15}).observe(h);
  start();
})();
