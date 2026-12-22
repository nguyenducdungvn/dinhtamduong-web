/* Trang Tra theo chủ đề (chu-de.html). Nguồn: data/doan.json, data/the.json */
(function(){
const $=i=>document.getElementById(i),esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const so=n=>n.toLocaleString('vi-VN'),pt=x=>x>0&&x<.001?'dưới 0,1%':(x*100).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const hms=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const dmy=d=>d.split('-').reverse().join('/'),th=m=>+m.slice(5)+'/'+m.slice(0,4);
const TEN={TD:'Trương Dũng',DVB:'Đoàn Văn Báu'},MAU={TD:'var(--td)',DVB:'var(--dvb)'},KE=['TD','DVB'];
const KHONG=/^Chủ kênh (bình luận về một vụ việc hoặc nhân vật|nói về một chủ đề cảnh báo|nói về nội dung có nhắc tới người)/;
const P=new URLSearchParams(location.search);
let the=(P.get('the')||'').split(',').filter(Boolean),kenh=P.get('kenh')||'',noi=P.get('noi')||'',tu=P.get('tu')||'',den=P.get('den')||'',xep=P.get('xep')||'moi',hien=15,CLIP=[],NHOM=[],T={},THANG=[],NOI=[];
Promise.all(['data/doan.json','data/the.json'].map(u=>fetch(u).then(r=>r.json()))).then(([G,N])=>{
  NHOM=N;N.forEach(g=>g[2].forEach(t=>T[t[0]]={ten:t[1],mt:t[2]}));the=the.filter(t=>T[t]);
  CLIP=G.clip.filter(c=>c.kenh).map(c=>({...c,k:c.kenh==='Trương Dũng'?'TD':'DVB',m:c.ngay.slice(0,7)}));
  THANG=[...new Set(CLIP.map(c=>c.m))].sort();const n={};CLIP.forEach(c=>c.doan.forEach(d=>(d.noi||[]).forEach(x=>n[x]=(n[x]||0)+1)));
  NOI=Object.entries(n).sort((a,b)=>b[1]-a[1]);
  $('cd-dan').textContent=`Trong ${so(CLIP.length)} clip của hai kênh, mỗi đoạn được gắn một đến bốn chủ đề và nơi chốn được nhắc tới. Chọn một chủ đề để xem các đoạn có mốc phút, rồi bấm mốc để tự nghe.`;
  loc();ve();
}).catch(()=>{$('cd-ra').innerHTML='<p>Chưa tải được chỉ mục. Mời bạn tải lại trang.</p>';});
function loc(){
  const o=(L,v)=>L.map(([a,b])=>`<option value="${esc(a)}"${a===v?' selected':''}>${esc(b)}</option>`).join('');
  const M=THANG.map(m=>[m,th(m)]);
  $('cd-loc').innerHTML=`<label>Kênh<select data-l="kenh">${o([['','Cả hai kênh'],['TD','Trương Dũng'],['DVB','Đoàn Văn Báu']],kenh)}</select></label>
<label>Nơi được nhắc tới<select data-l="noi">${o([['','Mọi nơi'],...NOI.map(([a,b])=>[a,a+' ('+so(b)+')'])],noi)}</select></label>
<label>Từ tháng<select data-l="tu">${o([['','Đầu'],...M],tu)}</select></label><label>Đến tháng<select data-l="den">${o([['','Nay'],...M],den)}</select></label>
<label>Xếp clip<select data-l="xep">${o([['moi','Mới trước'],['cu','Cũ trước'],['nhieu','Nói nhiều nhất']],xep)}</select></label>`;
}
const trong=c=>(!kenh||c.k===kenh)&&(!tu||c.m>=tu)&&(!den||c.m<=den),hop=d=>(!noi||(d.noi||[]).includes(noi))&&the.every(t=>(d.the||[]).includes(t));
function lg(){return `<div class="cd-lg">${KE.filter(k=>!kenh||k===kenh).map(k=>`<span style="--m:${MAU[k]}">Kênh ${TEN[k]}</span>`).join('')}</div>`;}
function ve(){
  const u=new URLSearchParams();if(the.length)u.set('the',the.join(','));if(kenh)u.set('kenh',kenh);if(noi)u.set('noi',noi);if(tu)u.set('tu',tu);if(den)u.set('den',den);if(xep!=='moi')u.set('xep',xep);
  history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:''));
  const A=CLIP.filter(trong),tong={TD:0,DVB:0};A.forEach(c=>c.doan.forEach(d=>tong[c.k]+=d.kt-d.bd));
  if(!the.length&&!noi)return bang(A,tong);
  ketqua(A,tong);
}
function bang(A,tong){
  const n={},g={};A.forEach(c=>c.doan.forEach(d=>(d.the||[]).forEach(t=>{n[t]=(n[t]||0)+1;(g[t]=g[t]||{TD:0,DVB:0})[c.k]+=d.kt-d.bd;})));
  const ks=KE.filter(k=>tong[k]),ti=(t,k)=>g[t]?g[t][k]/tong[k]:0,mx=Math.max(...Object.keys(T).flatMap(t=>ks.map(k=>ti(t,k))),.001);
  $('cd-ra').innerHTML=lg()+`<p class="tk-mien" style="margin:8px 0 0">Vạch dài là chủ đề chiếm nhiều thời gian phát của kênh đó. Con số bên phải là số đoạn. Một đoạn có thể thuộc vài chủ đề.</p><div class="cd-bang">`+NHOM.map(([k,t,L])=>`<section class="cd-nhom"><h2>${esc(t)}</h2>`+L.map(([a,b,m])=>`<button type="button" class="cd-t" data-the="${a}" title="${esc(m)}"><b>${esc(b)}</b><i>${so(n[a]||0)}</i><span class="cd-v">${ks.map(k=>`<span style="background:${MAU[k]};width:${(ti(a,k)/mx*100).toFixed(1)}%" title="${TEN[k]}: ${pt(ti(a,k))} thời gian phát"></span>`).join('')}</span></button>`).join('')+'</section>').join('')+'</div>';
}
function ketqua(A,tong){
  const R=[],q={TD:{d:0,s:0,c:0},DVB:{d:0,s:0,c:0}},M={},MT={},cung={};
  A.forEach(c=>{const kk=c.k+c.m;let s=0;const ds=c.doan.filter(d=>{MT[kk]=(MT[kk]||0)+d.kt-d.bd;if(!hop(d))return false;s+=d.kt-d.bd;(d.the||[]).forEach(t=>{if(!the.includes(t))cung[t]=(cung[t]||0)+1;});return true;});
    if(ds.length){R.push({c,ds,s});q[c.k].d+=ds.length;q[c.k].s+=s;q[c.k].c++;M[kk]=(M[kk]||0)+s;}});
  if(xep==='cu')R.reverse();else if(xep==='nhieu')R.sort((a,b)=>b.s-a.s);
  const ten=[...the.map(t=>T[t].ten),...(noi?[noi]:[])].join(' + ');document.title=ten+' · Tra theo chủ đề';
  let h=`<div class="cd-chon"><button type="button" class="nhat" data-ve>← Mọi chủ đề</button>${the.map(t=>`<button type="button" data-bo="${t}" aria-label="Bỏ chủ đề ${esc(T[t].ten)}">${esc(T[t].ten)} ✕</button>`).join('')}${noi?`<button type="button" data-bonoi aria-label="Bỏ nơi ${esc(noi)}">${esc(noi)} ✕</button>`:''}</div><div class="cd-kq"><h2>${esc(ten)}</h2>${the.length===1?`<p class="mt">Gồm: ${esc(T[the[0]].mt)}.</p>`:''}`;
  const ks=KE.filter(k=>!kenh||k===kenh);
  h+='<div class="cd-so">'+ks.map(k=>`<div style="border-left:5px solid ${MAU[k]}"><b>${so(q[k].d)} đoạn</b><span>kênh ${TEN[k]}, trong ${so(q[k].c)} clip, ${tong[k]?pt(q[k].s/tong[k]):'0%'} thời gian phát</span></div>`).join('')+'</div>';
  const ds=THANG.filter(m=>(!tu||m>=tu)&&(!den||m<=den));if(R.length&&ds.length>2)h+=bieudo(ds,ks,M,MT);
  const C=Object.entries(cung).filter(([t])=>!'md kt bl'.includes(t)).sort((a,b)=>b[1]-a[1]).slice(0,8);
  if(C.length&&the.length<3)h+=`<div class="cd-cung">Hay đi cùng, bấm để thu hẹp:<div class="cd-the">${C.map(([t,n])=>`<button type="button" data-the="${t}">${esc(T[t].ten)} (${so(n)})</button>`).join('')}</div></div>`;
  h+=R.length?R.slice(0,hien).map(x=>clip(x)).join(''):'<p>Không có đoạn nào khớp. Mời bạn bỏ bớt điều kiện lọc.</p>';
  if(R.length>hien)h+=`<p class="tk-them"><button type="button" class="nut vien" data-them>Xem thêm clip (còn ${so(R.length-hien)})</button></p>`;
  $('cd-ra').innerHTML=h+'</div>';tip();
}
function clip({c,ds}){
  const mo=ds.length>6?ds.slice(0,6):ds;
  const li=d=>`<li><a href="https://youtu.be/${c.id}?t=${d.bd}" target="_blank" rel="noopener" title="Mở clip tại phút này">${hms(d.bd)}</a><div>${KHONG.test(d.tom_tat)?'<em>Đoạn bình luận về người hoặc vụ việc, trang không tóm tắt lại. Mời tự nghe.</em>':esc(d.tom_tat)}<div class="cd-the">${(d.the||[]).filter(t=>!the.includes(t)).map(t=>`<button type="button" data-the="${t}">${esc(T[t].ten)}</button>`).join('')}${(d.noi||[]).filter(x=>x!==noi).map(x=>`<button type="button" data-noi="${esc(x)}">${esc(x)}</button>`).join('')}</div></div></li>`;
  return `<article class="cd-clip"><h3>${esc(c.tieu_de_kenh)}</h3><p class="nho">Tiêu đề của kênh · kênh ${TEN[c.k]} · ${dmy(c.ngay)} · ${ds.length} đoạn khớp</p><ul>${mo.map(li).join('')}</ul>${ds.length>6?`<details><summary class="nho" style="cursor:pointer">Xem ${ds.length-6} đoạn nữa</summary><ul>${ds.slice(6).map(li).join('')}</ul></details>`:''}</article>`;
}
function bieudo(ds,ks,M,MT){
  const hep=innerWidth<640,W=hep?350:960,L=40,H1=hep?96:88,g=38,v=(k,m)=>MT[k+m]?(M[k+m]||0)/MT[k+m]:null,mx=Math.max(...ks.flatMap(k=>ds.map(m=>v(k,m)||0)),.005);
  const b=[.01,.02,.05,.1,.2,.3,.5,1].find(x=>x>=mx)||1,bw=(W-L)/ds.length,H=ks.length*(H1+g)+18;let s=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Phần thời gian phát dành cho chủ đề này theo tháng">`;
  ks.forEach((k,i)=>{const y0=i*(H1+g)+g+H1;s+=`<text class="k" x="0" y="${y0-H1-10}">Kênh ${TEN[k]}</text>`;[0,b/2,b].forEach(t=>{const y=y0-H1*t/b;s+=`<line x1="${L}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--vien)"/><text x="${L-5}" y="${y+4}" text-anchor="end">${(t*100).toLocaleString('vi-VN',{maximumFractionDigits:1})}%</text>`;});
    ds.forEach((m,j)=>{const x=L+j*bw+1,w=Math.max(2,Math.min(bw-2,24)),z=v(k,m),hh=z?Math.max(1,H1*z/b):0,r=Math.min(4,w/2,hh);if(hh)s+=`<path fill="${MAU[k]}" d="M${x},${y0}v${-(hh-r)}q0,${-r} ${r},${-r}h${w-2*r}q${r},0 ${r},${r}v${hh-r}z"/>`;
      s+=`<rect x="${L+j*bw}" y="${y0-H1}" width="${bw}" height="${H1}" fill="transparent" data-tip="Tháng ${th(m)}, kênh ${TEN[k]}: ${z==null?'không có clip':pt(z)}"/>`;});});
  ds.forEach((m,j)=>{if(j%(hep?6:3)===0&&L+j*bw<W-46)s+=`<text x="${L+j*bw}" y="${H-4}">${th(m)}</text>`;});
  return `<div class="cd-bd"><h3>Theo tháng</h3><p>Phần thời gian phát của mỗi kênh dành cho các đoạn khớp. Hai kênh dùng chung một thang.</p>${s}</svg><div class="cd-tip"></div><details><summary>Xem bảng số</summary><table><tr><th>Tháng</th>${ks.map(k=>`<th>${TEN[k]}</th>`).join('')}</tr>${ds.map(m=>`<tr><td>${th(m)}</td>${ks.map(k=>`<td>${v(k,m)==null?'–':pt(v(k,m))}</td>`).join('')}</tr>`).join('')}</table></details></div>`;
}
function tip(){const b=document.querySelector('.cd-bd');if(!b)return;const t=b.querySelector('.cd-tip');b.addEventListener('pointermove',e=>{const x=e.target.dataset&&e.target.dataset.tip;if(!x){t.style.display='none';return;}t.textContent=x;t.style.display='block';const r=b.getBoundingClientRect();t.style.left=Math.max(4,Math.min(e.clientX-r.left+12,r.width-t.offsetWidth-6))+'px';t.style.top=(e.clientY-r.top-38)+'px';});b.addEventListener('pointerleave',()=>t.style.display='none');}
const len=()=>$('cd-loc').scrollIntoView({block:'start'});
document.addEventListener('change',e=>{const l=e.target.dataset&&e.target.dataset.l;if(!l)return;const v=e.target.value;if(l==='kenh')kenh=v;if(l==='noi')noi=v;if(l==='tu')tu=v;if(l==='den')den=v;if(l==='xep')xep=v;hien=15;ve();});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.closest('#cd-ra'))return;const d=b.dataset;
  if(d.the){if(!the.includes(d.the))the=[...the,d.the].slice(-3);}else if(d.noi){noi=d.noi;loc();}else if('ve' in d){the=[];noi='';loc();document.title='Tra theo chủ đề · Định Tâm Đường';}else if(d.bo){the=the.filter(x=>x!==d.bo);}else if('bonoi' in d){noi='';loc();}else if('them' in d){hien+=30;ve();return;}else return;
  hien=15;ve();len();});
})();
