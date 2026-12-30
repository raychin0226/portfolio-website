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

// Header hide-on-scroll-down / reveal-on-scroll-up. Stays visible near the top
// of the page and while the work-page mobile menu is open.
(function initHeaderScrollHide() {
  const header = document.querySelector('header');
  if (!header) return;

  let lastY = window.scrollY;
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const goingDown = y > lastY;

    if (document.body.classList.contains('is-menu-open')) {
      header.classList.remove('nav-hidden');
    } else if (goingDown && y > header.offsetHeight) {
      header.classList.add('nav-hidden');
    } else {
      header.classList.remove('nav-hidden');
    }

    lastY = y;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });
})();

// Email buttons (mailto: links): clicking still tries to open the visitor's mail
// app as normal, but since that silently does nothing when no mail client is
// configured, we also copy the address to the clipboard and show a toast so the
// click always gives visible confirmation.
(function initMailtoFeedback() {
  const links = document.querySelectorAll('a[href^="mailto:"]');
  if (!links.length) return;

  let toast;
  let hideTimer;
  function showToast(message) {
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'mailto-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  }

  links.forEach((link) => {
    link.addEventListener('click', () => {
      const email = link.href.replace(/^mailto:/, '').split('?')[0];
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email)
          .then(() => showToast('Email copied — ' + email))
          .catch(() => showToast(email));
      } else {
        showToast(email);
      }
    });
  });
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

// Work page mobile menu: the hamburger button shows/hides the project list and
// the About/Work/Email/social links together (both collapse under the same
// toggle). Only present on work.html, so this is a no-op elsewhere.
(function initWorkMobileMenu() {
  const toggle = document.querySelector('.work-menu-toggle');
  if (!toggle) return;

  const close = () => {
    document.body.classList.remove('is-menu-open');
    toggle.setAttribute('aria-expanded', 'false');
  };

  toggle.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('is-menu-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.work-sidebar-nav a, .work-topnav a').forEach((link) => {
    link.addEventListener('click', close);
  });
})();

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

// About page: pin the Who I Am / Approach / Philosophy rows and reveal one at a
// time as the visitor scrolls through the track, instead of showing all three
// at once. Mirrors the scroll-position + rAF-throttling approach above.
(function initBioScrollReveal() {
  const track = document.querySelector('[data-bio-track]');
  const panels = Array.from(document.querySelectorAll('[data-bio-panel]'));
  if (!track || !panels.length) return;

  const setActive = (index) => {
    panels.forEach((panel, i) => panel.classList.toggle('is-active', i === index));
  };

  let ticking = false;

  const updateActive = () => {
    const rect = track.getBoundingClientRect();
    const distance = track.offsetHeight - window.innerHeight;
    const progress = distance > 0 ? (-rect.top) / distance : 0;
    const clamped = Math.min(Math.max(progress, 0), 1);
    const index = Math.min(panels.length - 1, Math.floor(clamped * panels.length));
    setActive(index);
    ticking = false;
  };

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateActive);
      ticking = true;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateActive();
})();

// BMW original UI screenshot walkthrough; works with mouse, touch and keyboard.
(function initBMWWalkthrough(){
  document.querySelectorAll('.bmw-walkthrough').forEach(function(gallery){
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
  });
})();

// BMW case-study video: swap the YouTube thumbnail for an embedded iframe on click.
(function initBMWVideo(){
  document.querySelectorAll('.bmw-video').forEach(function(el){
    const videoId=el.dataset.videoId;
    function load(){
      el.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+videoId+'?autoplay=1&rel=0" title="Project video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
    }
    el.addEventListener('click',load);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();load();}});
  });
})();

// BMW sketches gallery: page through 14 photos three at a time, click a thumbnail to preview it large.
(function initBMWSketches(){
  document.querySelectorAll('.bmw-sketches').forEach(function(root){
    const groups=JSON.parse(root.dataset.groups);
    const base=root.dataset.base||'images/work/bmw/sketches';
    const items=[];
    groups.forEach(function(g){
      for(let i=1;i<=g.total;i++){
        items.push({
          src:base+'/'+g.folder+'/'+g.prefix+'-'+String(i).padStart(2,'0')+'.'+g.ext,
          alt:g.label+' '+i+' of '+g.total,
          caption:g.caption
        });
      }
    });
    const total=items.length;
    const previewImg=root.querySelector('.bmw-sketches__preview-img');
    const captionEl=root.querySelector('.bmw-sketches__caption');
    const thumbs=Array.from(root.querySelectorAll('.bmw-sketches__thumb'));
    const upArrow=root.querySelector('.bmw-sketches__arrow--up');
    const downArrow=root.querySelector('.bmw-sketches__arrow--down');

    let windowStart=0; // 0-based index of first visible thumbnail
    let selected=0;

    function render(){
      thumbs.forEach((btn,i)=>{
        const idx=windowStart+i;
        const item=items[idx];
        const img=btn.querySelector('img');
        img.src=item.src;
        img.alt=item.alt;
        btn.dataset.index=String(idx);
        btn.classList.toggle('is-active',idx===selected);
      });
      upArrow.disabled=windowStart===0;
      downArrow.disabled=windowStart>=total-3;
    }

    function select(idx){
      selected=idx;
      const item=items[idx];
      previewImg.src=item.src;
      previewImg.alt=item.alt+' — '+item.caption;
      captionEl.textContent=item.caption;
      render();
    }

    thumbs.forEach(btn=>{
      btn.addEventListener('click',()=>select(Number(btn.dataset.index)));
    });
    upArrow.addEventListener('click',()=>{windowStart=Math.max(0,windowStart-1);render();});
    downArrow.addEventListener('click',()=>{windowStart=Math.min(total-3,windowStart+1);render();});

    render();
  });
})();

// Instagram account chooser: a trigger (icon button or footer link) opens a small
// menu offering a choice of Instagram accounts to visit. Present on multiple pages
// and possibly multiple times per page, so every instance is handled independently.
(function initIgChooser() {
  const choosers = document.querySelectorAll('.ig-chooser');
  if (!choosers.length) return;

  const close = (chooser) => {
    chooser.classList.remove('is-open');
    chooser.querySelector('.ig-chooser__trigger')?.setAttribute('aria-expanded', 'false');
    const menu = chooser.querySelector('.ig-chooser__menu');
    if (menu) menu.style.setProperty('--ig-shift', '0px');
  };

  const closeAll = (except) => {
    choosers.forEach((chooser) => {
      if (chooser !== except) close(chooser);
    });
  };

  // Keeps the footer variant's centered menu from spilling past the viewport
  // edge, since its trigger can sit anywhere from the far left to far right
  // of the page depending on layout width.
  const keepInViewport = (chooser) => {
    if (!chooser.classList.contains('ig-chooser--footer')) return;
    const menu = chooser.querySelector('.ig-chooser__menu');
    if (!menu) return;
    const margin = 12;
    const rect = menu.getBoundingClientRect();
    const overflowRight = rect.right - (window.innerWidth - margin);
    const overflowLeft = margin - rect.left;
    let shift = 0;
    if (overflowRight > 0) shift = -overflowRight;
    else if (overflowLeft > 0) shift = overflowLeft;
    menu.style.setProperty('--ig-shift', `${shift}px`);
  };

  choosers.forEach((chooser) => {
    const trigger = chooser.querySelector('.ig-chooser__trigger');
    if (!trigger) return;

    trigger.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = !chooser.classList.contains('is-open');
      closeAll(chooser);
      chooser.classList.toggle('is-open', isOpen);
      trigger.setAttribute('aria-expanded', String(isOpen));
      if (isOpen) keepInViewport(chooser);
    });
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.ig-chooser')) closeAll(null);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll(null);
  });
})();

// Home page services: on hover-capable devices, each of the 3 cards starts
// title-only (centered), and hovering one crossfades the OTHER two from their
// own title into that card's info (one real, one still blank — more info
// slots land later); the hovered card's title stays centered, not pinned to
// the top. On touch/mobile, each card just shows its own first info slot
// permanently, stacked under its title.
(function initServiceHoverSwap() {
  const list = document.querySelector('[data-service-list]');
  if (!list) return;

  const items = Array.from(list.querySelectorAll('[data-service-item]'));
  if (!items.length) return;

  const infoEls = items.map((item) => item.querySelector('[data-service-info]'));
  const slots = items.map((item, i) => [0, 1].map((slot) => {
    const template = item.querySelector(`[data-service-slot="${i}-${slot}"]`);
    return template ? template.innerHTML.trim() : '';
  }));

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!canHover) {
    infoEls.forEach((el, i) => { if (el) el.innerHTML = slots[i][0]; });
    return;
  }

  const FADE_MS = 220;
  const cardState = items.map(() => ({ showingInfo: false, html: '', timer: null }));

  const setCard = (index, showingInfo, html) => {
    const state = cardState[index];
    if (state.showingInfo === showingInfo && state.html === html) return;

    const item = items[index];
    if (state.timer) clearTimeout(state.timer);

    item.classList.add('is-transitioning');
    state.timer = setTimeout(() => {
      if (infoEls[index]) infoEls[index].innerHTML = html;
      item.classList.toggle('is-showing-info', showingInfo);
      item.classList.remove('is-transitioning');
      state.showingInfo = showingInfo;
      state.html = html;
      state.timer = null;
    }, FADE_MS);
  };

  let activeIndex = null;

  const activate = (index) => {
    if (index === activeIndex) return;
    activeIndex = index;
    const others = items.map((_, i) => i).filter((i) => i !== index);
    setCard(index, false, '');
    setCard(others[0], true, slots[index][0]);
    setCard(others[1], true, slots[index][1]);
  };

  const collapseAll = () => {
    activeIndex = null;
    items.forEach((_, i) => setCard(i, false, ''));
  };

  list.addEventListener('mouseover', (event) => {
    const item = event.target.closest('[data-service-item]');
    if (!item || !list.contains(item)) return;
    activate(items.indexOf(item));
  });

  list.addEventListener('mouseleave', collapseAll);
})();
