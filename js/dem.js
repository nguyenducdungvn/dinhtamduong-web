/* Bộ đếm người xem: không cookie, không IP; chỉ một mã ngẫu nhiên lưu trên trình duyệt (localStorage). */
(function () {
  const API = 'https://dtd-dem.nddzungx.workers.dev';
  let vid = localStorage.getItem('dtd_vid');
  if (!vid || !/^[a-z0-9]{8,40}$/i.test(vid)) {
    vid = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
    localStorage.setItem('dtd_vid', vid);
  }
  window.DTD = { API, vid };
  const box = document.getElementById('dem');
  const site = (box && box.dataset.site) || 'home';
  const f = n => Number(n || 0).toLocaleString('vi-VN');
  const show = s => {
    if (!box || !s || s.loi) return;
    box.innerHTML = `<span><b>${f(s.dang_xem)}</b> đang xem</span><span><b>${f(s.hom_nay)}</b> người xem hôm nay</span><span><b>${f(s.tong)}</b> lượt xem cộng dồn</span>`;
    box.hidden = false;
  };
  const post = p => fetch(API + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ site, vid }) }).then(r => r.json()).then(show).catch(() => {});
  post('/hit');
  setInterval(() => { if (!document.hidden) post('/ping'); }, 60000);
})();
