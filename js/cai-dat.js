// Nút "Cài lên máy" (Android, máy tính) và lời hướng dẫn cho iPhone. Không hiện khi đã mở như ứng dụng.
(function(){
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('/sw.js').catch(function(){});
  var daCai = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (daCai || location.protocol === 'file:') return;
  try { if (localStorage.getItem('dtd-an-nut-cai')) return; } catch (e) {}
  var hoan = null, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  function nut(chu, bam) {
    var d = document.createElement('div'); d.className = 'nut-cai';
    d.innerHTML = '<button type="button" class="cai">' + chu + '</button><button type="button" class="tat" aria-label="Ẩn">×</button>';
    d.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:60;display:flex;gap:4px;align-items:center;font:600 14px/1.2 "Be Vietnam Pro",system-ui,sans-serif';
    var b = d.querySelector('.cai'), x = d.querySelector('.tat');
    b.style.cssText = 'border:0;border-radius:999px;background:#2F5E3F;color:#fff;padding:10px 16px;box-shadow:0 6px 18px rgba(0,0,0,.2);cursor:pointer;font:inherit';
    x.style.cssText = 'border:0;border-radius:50%;width:28px;height:28px;background:rgba(0,0,0,.45);color:#fff;cursor:pointer;font:16px/1 system-ui';
    b.onclick = bam; x.onclick = function(){ d.remove(); try { localStorage.setItem('dtd-an-nut-cai', '1'); } catch (e) {} };
    document.body.appendChild(d); return d;
  }
  addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); hoan = e;
    var d = nut('📲 Cài lên máy', function(){ hoan.prompt(); hoan.userChoice.then(function(){ d.remove(); }); }); });
  if (ios) setTimeout(function(){ var d = nut('📲 Cài lên iPhone', function(){
    alert('Trên iPhone, iPad: mở trang bằng Safari, bấm nút Chia sẻ (hình vuông có mũi tên lên), rồi chọn “Thêm vào MH chính” (Add to Home Screen).'); }); }, 2500);
})();
