// Page loader — covers the page with a branded screen + top progress bar until
// everything (images, fonts) has finished loading, then fades out.
(function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;
  const bar = loader.querySelector('.loader-bar');

  let progress = 0;
  const tick = setInterval(() => {
    progress += (90 - progress) * 0.1;
    if (bar) bar.style.width = progress + '%';
  }, 100);

  const finish = () => {
    clearInterval(tick);
    if (bar) bar.style.width = '100%';
    setTimeout(() => loader.classList.add('is-loaded'), 300);
  };

  if (document.readyState === 'complete') {
    finish();
  } else {
    window.addEventListener('load', finish);
  }
})();

// Smooth scrolling with a safe fallback when the external Lenis library is unavailable.
// Respect reduced-motion preferences and let the browser manage touch scrolling.
if (typeof Lenis !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  });
  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
}

// Work page: expand the sidebar dot/label for whichever project is currently in view.
// Uses scroll-position comparison (not IntersectionObserver rootMargin, which proved
// unreliable with large percentage margins) — whichever section's top is closest to
// (without passing) the viewport midpoint is "current".
(function initWorkSidebarScrollSpy() {
  const projects = Array.from(document.querySelectorAll('.main-project-wrapper[id]'));
  const navItems = document.querySelectorAll('.sidebar-nav-item[data-project]');
  if (!projects.length || !navItems.length) return;

  const setCurrent = (id) => {
    navItems.forEach((item) => {
      item.classList.toggle('is-current', item.dataset.project === id);
    });
  };

  let ticking = false;

  const updateCurrent = () => {
    const line = window.innerHeight / 2;
    let current = projects[0];

    for (const section of projects) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= line) {
        current = section;
      }
    }

    setCurrent(current.id);
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateCurrent);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  updateCurrent();
})();

// BMW original UI screenshot walkthrough; works with mouse, touch and keyboard.
(function initBMWWalkthrough(){
  const gallery=document.querySelector('.bmw-walkthrough');
  if(!gallery)return;
  const slides=Array.from(gallery.querySelectorAll('.bmw-walkthrough__slide'));
  const prev=gallery.querySelector('[data-direction="-1"]');
  const next=gallery.querySelector('[data-direction="1"]');
  const count=gallery.querySelector('.bmw-walkthrough__count');
  let index=0;
  function goTo(n){
    index=Math.max(0,Math.min(slides.length-1,n));
    slides.forEach((el,i)=>{const active=i===index;el.classList.toggle('is-active',active);el.setAttribute('aria-hidden',String(!active));});
    prev.disabled=index===0;next.disabled=index===slides.length-1;
    count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
  }
  prev.addEventListener('click',()=>goTo(index-1));
  next.addEventListener('click',()=>goTo(index+1));
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();goTo(index+(e.key==='ArrowRight'?1:-1));}});
  goTo(0);
})();
