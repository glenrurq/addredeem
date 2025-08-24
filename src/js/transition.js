(function () {
  const KEY = 'tx-pos';
  function readPos(){
    try{ return JSON.parse(sessionStorage.getItem(KEY)) || null; }catch{ return null; }
  }
  function savePos(x,y){
    try{ sessionStorage.setItem(KEY, JSON.stringify({x,y})); }catch{}
  }

  function mountCover(){
    const cover = document.createElement('div');
    cover.className = 'page-cover';
    document.body.appendChild(cover);
    return cover;
  }

  function setVars(el, x, y){
    el.style.setProperty('--tx-x', typeof x === 'number' ? x + 'px' : x || '50vw');
    el.style.setProperty('--tx-y', typeof y === 'number' ? y + 'px' : y || '50vh');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const cover = mountCover();

    const last = readPos();
    if (last) setVars(cover, last.x, last.y); else setVars(cover, '50vw', '50vh');

    cover.classList.add('from-full');
    requestAnimationFrame(() => cover.classList.remove('from-full'));

    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a) return;

      const url = new URL(a.getAttribute('href'), location.href);
      const sameOrigin = url.origin === location.origin;
      const sameTab = !a.target || a.target === '_self';
      const isAnchor = url.hash && url.pathname === location.pathname;
      const isDownload = a.hasAttribute('download');

      if (!sameOrigin || !sameTab || isAnchor || isDownload) return;

      e.preventDefault();

      const x = e.clientX, y = e.clientY;
      savePos(x,y);
      setVars(cover, x, y);

      cover.classList.add('to-full');
      cover.addEventListener('transitionend', () => { location.href = url.href; }, { once:true });
    }, { capture:true });
  });
})();
