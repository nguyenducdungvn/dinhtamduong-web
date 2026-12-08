/* Định Tâm Đường: báo khi một clip YouTube được dẫn tới không còn công khai.
   Kiểm tra nhẹ bằng ảnh thu nhỏ của YouTube (ảnh giữ chỗ 120x90 = clip không còn công khai). */
(function(){
  var ME=document.currentScript&&document.currentScript.src||'';var BASE=ME.replace(/clip-mat\.js.*$/,'');
  var TT={}, CHO={}, MAP=null, dangTai=null;
  function idOf(h){var m=/(?:youtu\.be\/|[?&]v=|\/live\/|\/shorts\/|\/embed\/)([\w-]{11})/.exec(h||'');return m?m[1]:null;}
  function napMap(cb){ if(MAP) return cb(); if(dangTai){dangTai.push(cb);return;} dangTai=[cb];
    var s=document.createElement('script'); s.src=BASE+'clip-ngay.js';
    s.onload=function(){MAP=window.DTD_CLIP||{};dangTai.forEach(function(f){f()});};
    s.onerror=function(){MAP={};dangTai.forEach(function(f){f()});}; document.head.appendChild(s); }
  function kiem(id,cb){ if(TT[id]) return cb(TT[id]); (CHO[id]=CHO[id]||[]).push(cb); if(CHO[id].length>1) return;
    var im=new Image(), xong=false; function bao(t){ if(xong) return; xong=true; TT[id]=t; CHO[id].forEach(function(f){f(t)}); }
    im.onload=function(){ bao(im.naturalWidth===120?'mat':'con'); }; im.onerror=function(){ bao('khong-ro'); };
    setTimeout(function(){bao('khong-ro')},8000); im.src='https://i.ytimg.com/vi/'+id+'/mqdefault.jpg'; }
  function ngayVN(d){ if(!d) return ''; var p=d.split('-'); return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:d; }
  function hop(a,id){ napMap(function(){
    var r=MAP[id]||[], ngay=ngayVN(r[0]), kenh=r[1]==='TD'?'kênh Trương Dũng':(r[1]==='DVB'?'kênh Đoàn Văn Báu':''), ten=r[2]||(a.textContent||'').trim();
    var nen=document.createElement('div'); nen.setAttribute('role','dialog'); nen.setAttribute('aria-modal','true');
    nen.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(20,30,24,.45);display:flex;align-items:center;justify-content:center;padding:18px';
    var h=document.createElement('div'); h.style.cssText='max-width:460px;background:#fff;color:#1d2a22;border-radius:16px;padding:22px 22px 18px;font:16px/1.6 "Be Vietnam Pro",system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.25)';
    var t='<b style="display:block;font-size:18px;margin-bottom:8px">Clip này không còn xuất hiện công khai</b>';
    if(ten) t+='<p style="margin:0 0 8px">“'+ten.replace(/[<>&]/g,'')+'”</p>';
    t+='<p style="margin:0 0 8px">'+(ngay?'Clip được đăng ngày <b>'+ngay+'</b>'+(kenh?' trên '+kenh:'')+'. ':'')+'Hiện nay YouTube không còn cho xem công khai: có thể chủ kênh đã ẩn, để riêng tư hoặc đã xoá.</p>';
    t+='<p style="margin:0 0 14px;color:#56645b;font-size:14px">Trang vẫn giữ mốc thời gian và phần ghi chép để người xem biết clip và nội dung ấy từng có mặt.</p>';
    t+='<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><a href="'+a.href+'" target="_blank" rel="noopener" style="color:#2F5E3F">Vẫn thử mở YouTube</a><button type="button" style="border:0;background:#2F5E3F;color:#fff;border-radius:999px;padding:8px 18px;font:inherit;cursor:pointer">Đã hiểu</button></div>';
    h.innerHTML=t; nen.appendChild(h); document.body.appendChild(nen);
    function dong(){ nen.remove(); a.focus&&a.focus(); }
    h.querySelector('button').onclick=dong; nen.onclick=function(e){ if(e.target===nen) dong(); };
    document.addEventListener('keydown',function k(e){ if(e.key==='Escape'){ dong(); document.removeEventListener('keydown',k);} });
    h.querySelector('button').focus(); }); }
  function danhDau(a){ if(a.dataset.clipMat) return; a.dataset.clipMat='1'; a.title='Clip không còn công khai';
    var s=document.createElement('span'); s.textContent=' (đã ẩn hoặc xoá)'; s.style.cssText='font-size:.82em;color:#9a5a12;white-space:nowrap'; a.appendChild(s); }
  var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); var a=e.target, id=idOf(a.href); if(id) kiem(id,function(t){ if(t==='mat') danhDau(a); }); }); },{rootMargin:'200px'}):null;
  function quet(goc){ (goc.querySelectorAll?goc:document).querySelectorAll('a[href*="youtu"]').forEach(function(a){ if(a.dataset.clipXem||a.closest('[role=dialog]')) return; a.dataset.clipXem='1'; if(io) io.observe(a); }); }
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[href*="youtu"]'); if(!a||a.closest('[role=dialog]')) return; var id=idOf(a.href); if(!id) return;
    if(TT[id]==='mat'){ e.preventDefault(); hop(a,id); } },true);
  function batDau(){ quet(document); if('MutationObserver' in window) new MutationObserver(function(ms){ ms.forEach(function(m){ m.addedNodes.forEach(function(n){ if(n.nodeType===1) quet(n.matches&&n.matches('a')?n.parentNode:n); }); }); }).observe(document.body,{childList:true,subtree:true}); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',batDau); else batDau();
})();
