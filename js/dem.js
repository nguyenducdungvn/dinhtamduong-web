/* Bộ đếm, thả tim, chia sẻ: không cookie, không IP; chỉ một mã ngẫu nhiên lưu trên trình duyệt (localStorage). */
(function () {
  const API = 'https://dtd-dem.nddzungx.workers.dev';
  let vid = localStorage.getItem('dtd_vid');
  if (!vid || !/^[a-z0-9]{8,40}$/i.test(vid)) {
    vid = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
    localStorage.setItem('dtd_vid', vid);
  }
  window.DTD = { API, vid };
  // Mã trang: lấy từ đường dẫn (/ -> home, /nguoi-xem.html -> nguoi-xem, /van-chuong/hoi-1.html -> vc-hoi-1)
  const path = location.pathname.replace(/\/+$/, '/');
  let site = path.replace(/^\//, '').replace(/\.html$/, '').replace(/\/index$/, '/').replace(/\/$/, '');
  if (!site || site === 'index') site = 'home';
  site = site.replace(/^van-chuong\/?/, 'vc-').replace(/^vc-$/, 'vc-muc-luc').replace(/[^a-z0-9-]/gi, '-').toLowerCase().slice(0, 40);
  const f = n => Number(n || 0).toLocaleString('vi-VN');
  const ico = {
    mat: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    tim: '<path d="M12 21s-7.5-4.6-9.5-9.2C1 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 6 3.7 4.5 7.3C19.5 16.4 12 21 12 21z"/>',
    chia: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    nguoi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'
  };
  const svg = (k, fill) => `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ico[k]}</svg>`;
  const css = `.dtd-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;font-size:14px;color:var(--text-secondary,#666);margin:10px 0 4px;font-family:inherit}
.dtd-bar .i{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}.dtd-bar b{color:var(--text-primary,inherit);font-weight:600}
.dtd-bar button{display:inline-flex;align-items:center;gap:5px;font:inherit;color:inherit;background:transparent;border:1px solid var(--border,#ccc);border-radius:999px;padding:3px 11px;cursor:pointer}
.dtd-bar button:hover{border-color:currentColor}.dtd-bar button.on{color:#d0344f;border-color:#d0344f}
.dtd-bar .live{width:8px;height:8px;border-radius:50%;background:#2fa84f;display:inline-block}
.dtd-menu{position:absolute;z-index:50;background:var(--surface-1,#fff);border:1px solid var(--border,#ccc);border-radius:10px;padding:6px;box-shadow:0 6px 20px rgba(0,0,0,.15);display:grid;gap:2px;min-width:190px}
.dtd-menu a,.dtd-menu button{display:block;text-align:left;font:inherit;font-size:14px;color:inherit;background:none;border:0;padding:7px 10px;border-radius:6px;cursor:pointer;text-decoration:none}
.dtd-menu a:hover,.dtd-menu button:hover{background:var(--bg,#f3f3f3)}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const bar = document.createElement('div'); bar.className = 'dtd-bar'; bar.setAttribute('aria-live', 'off'); bar.hidden = true;
  const h1 = document.querySelector('main h1') || document.querySelector('h1');
  if (h1) h1.insertAdjacentElement('afterend', bar); else document.body.prepend(bar);
  const old = document.getElementById('dem'); if (old) old.hidden = true;
  let S = null;
  const ve = () => {
    if (!S) return;
    bar.innerHTML =
      `<span class="i" title="Lượt xem trang này">${svg('mat')}<b>${f(S.trang_nay)}</b> lượt xem</span>` +
      `<button type="button" class="thich${S.da_thich ? ' on' : ''}" aria-pressed="${S.da_thich}" title="Thả tim">${svg('tim', S.da_thich)}<b>${f(S.thich)}</b></button>` +
      `<button type="button" class="chia" title="Chia sẻ trang này">${svg('chia')}Chia sẻ${S.chia_se ? ` <b>${f(S.chia_se)}</b>` : ''}</button>` +
      `<span class="i" title="Đang xem trang này / đang trên toàn trang"><i class="live"></i><b>${f(S.dang_xem_trang)}</b> đang xem bài này · <b>${f(S.dang_xem)}</b> trên trang</span>` +
      `<span class="i" title="Số người đã ghé trang và tổng lượt xem toàn trang">${svg('nguoi')}<b>${f(S.nguoi)}</b> người đã ghé · <b>${f(S.tong)}</b> lượt</span>`;
    bar.hidden = false;
  };
  const nhan = s => { if (s && !s.loi) { S = s; ve(); } };
  const post = (p, extra) => fetch(API + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ site, vid }, extra || {})) }).then(r => r.json()).then(nhan).catch(() => {});
  post('/hit');
  setInterval(() => { if (!document.hidden) post('/ping'); }, 60000);
  let menu = null;
  const dong = () => { if (menu) { menu.remove(); menu = null; } };
  document.addEventListener('click', e => { if (menu && !menu.contains(e.target) && !e.target.closest('.chia')) dong(); });
  bar.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || !S) return;
    if (b.classList.contains('thich')) {
      const bat = !S.da_thich; S.da_thich = bat; S.thich += bat ? 1 : -1; ve();
      post('/thich', { bat });
    } else if (b.classList.contains('chia')) {
      const url = location.href.split('#')[0], title = document.title;
      const ghi = () => post('/chia-se');
      if (navigator.share && matchMedia('(pointer:coarse)').matches) {
        try { await navigator.share({ title, url }); ghi(); } catch (x) {}
        return;
      }
      if (menu) return dong();
      menu = document.createElement('div'); menu.className = 'dtd-menu';
      menu.innerHTML = `<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}">Chia sẻ lên Facebook</a>` +
        `<button type="button" class="chep">Chép đường dẫn</button>`;
      const r = b.getBoundingClientRect();
      menu.style.left = (r.left + scrollX) + 'px'; menu.style.top = (r.bottom + scrollY + 6) + 'px';
      document.body.appendChild(menu);
      menu.addEventListener('click', ev => {
        const t = ev.target;
        if (t.classList.contains('chep')) { navigator.clipboard && navigator.clipboard.writeText(url); t.textContent = 'Đã chép đường dẫn'; ghi(); setTimeout(dong, 900); }
        else if (t.tagName === 'A') { ghi(); setTimeout(dong, 300); }
      });
    }
  });
})();
