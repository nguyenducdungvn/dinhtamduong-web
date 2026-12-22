/* Chỉ mục theo đoạn trong chi-muc.html: có thẻ chủ đề, vẽ dần 40 clip mỗi lượt cho nhẹ. Dùng el, fold, dmy, dur của trang. */
(function(){
const SEGN={'phat-phap':'Phật pháp, tu tập','hoi-dap':'Hỏi đáp','canh-bao':'Cảnh báo','binh-luan':'Bình luận vụ việc','doi-song':'Đời sống, trò chuyện','am-nhac':'Âm nhạc','khac':'Khác'};
const hms=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
Promise.all([fetch('data/doan.json').then(r=>r.json()),fetch('data/the.json').then(r=>r.json()).catch(()=>[])]).then(([G,N])=>{
  window.DTD_SEG={};const BY={},T={};N.forEach(g=>g[2].forEach(t=>T[t[0]]=t[1]));
  const cnt={};let tong=0;G.clip.forEach(c=>{DTD_SEG[c.id]=c.doan.length;BY[c.id]=c;c.doan.forEach(d=>{cnt[d.nhom]=(cnt[d.nhom]||0)+1;tong++;});});dispatchEvent(new Event('dtdseg'));
  let pick=null,hien=40;const chips=document.getElementById('chipsSeg'),box=document.getElementById('segClips');
  const them=el('button',{class:'more',type:'button'},'Xem thêm clip');them.onclick=()=>{hien+=60;ve();};box.after(them);
  const mk=(k,l)=>{const b=el('button',{class:'chip',type:'button','aria-pressed':String(pick===k)});b.append(l,el('i',{},(k?cnt[k]:tong).toLocaleString('vi-VN')));b.onclick=()=>{pick=k;hien=40;box.replaceChildren();ve();};return b;};
  function the(c,mo){
    const ds=c.doan.filter(d=>!pick||d.nhom===pick),det=el('details',{class:'clipcard',id:'c-'+c.id});let xong=false;
    const sum=el('summary');sum.append(c.tieu_de_kenh+' ',el('small',{},`· ${c.kenh?'kênh '+c.kenh+' · ':''}${dmy(c.ngay)} · ${dur(c.thoi_luong)} · ${ds.length} đoạn · tiêu đề của kênh`));det.append(sum);
    const dung=()=>{if(xong)return;xong=true;const ul=el('ul',{class:'seglist'});ds.forEach(d=>{const li=el('li'),tx=el('div');
      tx.append(el('span',{class:'tag'},SEGN[d.nhom]||d.nhom),' ',d.tom_tat);if(d.cau_hoi)tx.append(el('span',{class:'q'},d.cau_hoi));
      const h=[...(d.the||[]).filter(t=>T[t]).map(t=>[T[t],'chu-de.html?the='+t]),...(d.noi||[]).map(x=>[x,'chu-de.html?noi='+encodeURIComponent(x)])];
      if(h.length){const k=el('div',{class:'kw'});k.append('Chủ đề: ');h.forEach(([t,u],i)=>{if(i)k.append(' · ');k.append(el('a',{href:u},t));});tx.append(k);}
      if(d.tu_khoa&&d.tu_khoa.length)tx.append(el('div',{class:'kw'},'Từ khoá: '+d.tu_khoa.join(', ')));
      li.append(el('a',{class:'t',href:`https://youtu.be/${c.id}?t=${d.bd}`,target:'_blank',rel:'noopener'},hms(d.bd)),tx);ul.append(li);});det.append(ul);};
    det.addEventListener('toggle',()=>{if(det.open)dung();});if(mo){dung();det.open=true;}return det;
  }
  function ve(){
    chips.replaceChildren(mk(null,'Tất cả'),...Object.keys(SEGN).filter(k=>cnt[k]).map(k=>mk(k,SEGN[k])));
    const L=G.clip.filter(c=>!pick||c.doan.some(d=>d.nhom===pick)),co=new Set([...box.children].map(x=>x.id));
    L.slice(0,hien).forEach(c=>{if(!co.has('c-'+c.id))box.append(the(c,!!pick));});them.hidden=L.length<=hien;them.textContent=`Xem thêm clip (còn ${(L.length-hien).toLocaleString('vi-VN')})`;
  }
  function toi(){const m=/^#c-([\w-]{11})$/.exec(location.hash);if(!m||!BY[m[1]])return;let x=document.getElementById('c-'+m[1]);if(!x){x=the(BY[m[1]],true);box.prepend(x);}x.open=true;x.scrollIntoView();}
  ve();toi();addEventListener('hashchange',toi);
  document.getElementById('segSrc').textContent=`${G.clip.length.toLocaleString('vi-VN')} clip, ${tong.toLocaleString('vi-VN')} đoạn · dựng ${dmy(G.dung)}. ${G.ghi_chu}`;
}).catch(()=>{document.getElementById('segSrc').textContent='Chưa tải được chỉ mục theo đoạn.';});
})();
