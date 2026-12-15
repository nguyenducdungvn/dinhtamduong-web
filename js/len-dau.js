// Nút "lên đầu trang" nhỏ, cố định góc dưới bên phải (hiện khi đã cuộn xuống), kèm nút tìm kiếm
// cho những trang chưa có lối vào trang Tìm kiếm. hau_ky.py chép tệp này vào js/ và gắn vào mọi trang.
(function () {
  var me = document.currentScript, goc = me ? me.src.replace(/js\/len-dau\.js.*$/, '') : '';
  function dung() {
    var css = document.createElement('style');
    css.textContent = '.ld-hop{position:fixed;right:16px;bottom:16px;z-index:70;display:flex;flex-direction:column;gap:8px;align-items:center}' +
      '.ld-nut{width:42px;height:42px;border-radius:50%;border:1px solid rgba(47,94,63,.35);background:#2F5E3F;color:#fff;display:flex;align-items:center;justify-content:center;' +
      'box-shadow:0 4px 14px rgba(0,0,0,.18);cursor:pointer;text-decoration:none;font:600 18px/1 system-ui,sans-serif;transition:opacity .2s,transform .2s;padding:0}' +
      '.ld-nut:hover{background:#1F3A28;color:#fff}.ld-nut:focus-visible{outline:3px solid #E1C27A;outline-offset:2px}' +
      '.ld-nut.tim{background:#FBFCF9;color:#2F5E3F}.ld-nut.tim:hover{background:#EAF1E6;color:#1F3A28}' +
      '.ld-an{opacity:0;transform:translateY(8px);pointer-events:none}' +
      '@media print{.ld-hop{display:none}}';
    document.head.appendChild(css);
    var hop = document.createElement('div'); hop.className = 'ld-hop';
    // tránh đè nút nhạc (truyện) và nút sơ đồ trang: đặt chồng lên trên các nút đó
    if (document.querySelector('.nhac-nut, .nut-so-do')) { hop.style.bottom = '68px'; hop.style.zIndex = '55'; } // lời mời bật nhạc (z 61) nổi lên trên
    var coTim = /tim-kiem\.html/.test(location.pathname) || document.querySelector('header a[href$="tim-kiem.html"], nav a[href$="tim-kiem.html"]');
    if (!coTim) {
      var t = document.createElement('a'); t.className = 'ld-nut tim'; t.href = goc + 'tim-kiem.html';
      t.title = 'Tìm kiếm trên trang'; t.setAttribute('aria-label', 'Tìm kiếm trên trang');
      t.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
      hop.appendChild(t);
    }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ld-nut ld-an';
    b.title = 'Lên đầu trang'; b.setAttribute('aria-label', 'Lên đầu trang');
    b.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    b.onclick = function () {
      var nhe = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: nhe ? 'auto' : 'smooth' });
      var dau = document.querySelector('header a, a, button'); if (dau) try { dau.focus({ preventScroll: true }); } catch (e) {}
    };
    hop.appendChild(b); document.body.appendChild(hop);
    var cho = false;
    function xem() { cho = false; b.classList.toggle('ld-an', window.scrollY < 500); }
    window.addEventListener('scroll', function () { if (!cho) { cho = true; requestAnimationFrame(xem); } }, { passive: true });
    xem();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dung); else dung();
})();
