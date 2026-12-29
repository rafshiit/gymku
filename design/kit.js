/* Kit GymKu mobile: tiap fungsi mengembalikan HTML satu komponen. */
const Kit=(()=>{
/* Ikon: Phosphor 2.1.1 (MIT). Garis = regular, solid = fill. */
const GARIS={
 home:'<path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/>',
 barbel:'<path d="M248,120h-8V88a16,16,0,0,0-16-16H208V64a16,16,0,0,0-16-16H168a16,16,0,0,0-16,16v56H104V64A16,16,0,0,0,88,48H64A16,16,0,0,0,48,64v8H32A16,16,0,0,0,16,88v32H8a8,8,0,0,0,0,16h8v32a16,16,0,0,0,16,16H48v8a16,16,0,0,0,16,16H88a16,16,0,0,0,16-16V136h48v56a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16v-8h16a16,16,0,0,0,16-16V136h8a8,8,0,0,0,0-16ZM32,168V88H48v80Zm56,24H64V64H88V192Zm104,0H168V64h24V175.82c0,.06,0,.12,0,.18s0,.12,0,.18V192Zm32-24H208V88h16Z"/>',
 buku:'<path d="M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z"/>',
 grafik:'<path d="M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z"/>',
 atur:'<path d="M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z"/>',
 x:'<path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/>',
 minus:'<path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128Z"/>',
 plus:'<path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"/>',
 check:'<path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z"/>'};
const SOLID={
 home:'<path d="M224,120v96a8,8,0,0,1-8,8H160a8,8,0,0,1-8-8V164a4,4,0,0,0-4-4H108a4,4,0,0,0-4,4v52a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V120a16,16,0,0,1,4.69-11.31l80-80a16,16,0,0,1,22.62,0l80,80A16,16,0,0,1,224,120Z"/>',
 barbel:'<path d="M200,64V192a16,16,0,0,1-16,16H168a16,16,0,0,1-16-16V136H104v56a16,16,0,0,1-16,16H72a16,16,0,0,1-16-16V64A16,16,0,0,1,72,48H88a16,16,0,0,1,16,16v56h48V64a16,16,0,0,1,16-16h16A16,16,0,0,1,200,64ZM36,72H32A16,16,0,0,0,16,88v32H8.27A8.18,8.18,0,0,0,0,127.47,8,8,0,0,0,8,136h8v32a16,16,0,0,0,16,16h4a4,4,0,0,0,4-4V76A4,4,0,0,0,36,72Zm220,55.47a8.18,8.18,0,0,0-8.25-7.47H240V88a16,16,0,0,0-16-16h-4a4,4,0,0,0-4,4V180a4,4,0,0,0,4,4h4a16,16,0,0,0,16-16V136h8A8,8,0,0,0,256,127.47Z"/>',
 buku:'<path d="M240,56V200a8,8,0,0,1-8,8H160a24,24,0,0,0-24,23.94,7.9,7.9,0,0,1-5.12,7.55A8,8,0,0,1,120,232a24,24,0,0,0-24-24H24a8,8,0,0,1-8-8V56a8,8,0,0,1,8-8H88a32,32,0,0,1,32,32v87.73a8.17,8.17,0,0,0,7.47,8.25,8,8,0,0,0,8.53-8V80a32,32,0,0,1,32-32h64A8,8,0,0,1,240,56Z"/>',
 grafik:'<path d="M232,208a8,8,0,0,1-8,8H32a8,8,0,0,1,0-16h8V136a8,8,0,0,1,8-8H72a8,8,0,0,1,8,8v64H96V88a8,8,0,0,1,8-8h32a8,8,0,0,1,8,8V200h16V40a8,8,0,0,1,8-8h40a8,8,0,0,1,8,8V200h8A8,8,0,0,1,232,208Z"/>'};
const icon=(n,solid)=>`<svg class="ico" viewBox="0 0 256 256" aria-hidden="true">${(solid?SOLID:GARIS)[n]}</svg>`;
const TABS=[['Beranda','home'],['Latihan','barbel'],['Katalog','buku'],['Progres','grafik']];

const header=({judul,sub,aksi})=>`<header class="k-header"><div><h1 class="t-headline">${judul}</h1><p class="t-sub">${sub}</p></div>${aksi?`<button aria-label="${aksi.label}">${icon(aksi.ikon)}</button>`:''}</header>`;
/* angka: HTML; satuan pakai unit() supaya beda dari ketebalan, bukan ukuran */
const unit=t=>`<span class="w-reg">${t}</span>`;
const hero=({angka,kalimat,chart})=>`<section class="k-hero"><div class="t-display num">${angka}</div><p class="t-sub">${kalimat}</p>${chart?`<svg data-chart role="img" aria-label="${chart}"></svg>`:''}</section>`;
const tombol=({label,ikon})=>`<div class="k-actions utama"><button class="k-btn t-body w-semi">${ikon?icon(ikon):''}${label}</button></div>`;
const stepper=items=>`<div class="k-actions">${items.map(s=>`<div class="k-stepper"><button data-step="${s.id}" data-d="${-s.langkah}" aria-label="Kurangi ${s.label}">${icon('minus')}</button><span class="t-sub">${s.label}</span><button data-step="${s.id}" data-d="${s.langkah}" aria-label="Tambah ${s.label}">${icon('plus')}</button></div>`).join('')}</div>`;
const insight=({judul,isi})=>`<aside class="k-insight"><p class="t-body w-semi">${judul}</p><p class="t-sub">${isi}</p></aside>`;
const chips=(items,aktif)=>`<div class="k-chips" role="group" aria-label="Filter">${items.map(c=>`<button class="t-sub" data-chip="${c.id}" aria-pressed="${c.id===aktif}">${c.label}</button>`).join('')}</div>`;
const row=({label,sub,bawah,nilai,tag,status=''})=>`<div class="k-row ${status}"><div class="kiri ${bawah?'tumpuk':''}"><div class="t-body">${label}</div>${sub||bawah?`<div class="t-sub num">${sub||bawah}</div>`:''}</div><div class="kanan">${tag?`<span class="tag t-sub w-semi">${tag}</span>`:''}<span class="t-body w-semi num">${nilai}</span></div></div>`;
const list=({judul,sub,baris})=>`<section><div class="k-list-title"><h2 class="t-title">${judul}</h2>${sub?`<span class="t-sub">${sub}</span>`:''}</div>${baris.map(row).join('')}</section>`;
const tabbar=aktif=>`<nav class="k-tabbar" aria-label="Navigasi utama">${TABS.map(([l,i])=>`<button class="t-caption" ${l===aktif?'aria-current="page"':''}>${icon(i,l===aktif)}${l}</button>`).join('')}</nav>`;
const melayang=({miring=0,isi})=>`<div class="k-float" style="transform:rotate(${Math.max(-3,Math.min(3,miring))}deg)">${isi}</div>`;
const minggu=hari=>`<div class="minggu t-sub">${hari.map(([h,s],i)=>`<div>${h}<span class="${i===hari.length-1?'kini':s?'isi':''}">${s||'–'}</span></div>`).join('')}</div>`;
const hitung=({label,persen,sisa})=>`<div class="hitung"><span class="t-sub">${label}</span><i style="--p:${persen}%"></i><span class="t-body w-semi num">${sisa}</span></div>`;

/* Bar chart untuk slot hero. 1 warna, muda ke tua: makin baru makin tua.
   Digambar 1:1 piksel supaya label tetap 12/16. Batang selalu mulai dari 0. */
const RAMP=['#3b82f6','#2f6fe4','#265dcb','#1f4bad','#193b8c','#142b66'];
function chart(svg,{titik,max,langkah,format}){
 const T='class="t-caption num"',n=titik.length,L=34,H=168;let lebar=1;
 function draw(h){
  const W=svg.clientWidth;lebar=(W-L)/n;
  const B=Math.min(32,lebar-12),X=i=>L+lebar*(i+.5),Y=v=>H-30-v/max*(H-54);
  let o='';
  for(let v=0;v<=max;v+=langkah)o+=`<line x1="${L}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(15,23,42,.13)"/><text ${T} x="0" y="${Y(v)+4}">${v}</text>`;
  titik.forEach((p,i)=>{const x=X(i)-B/2,y=Y(p.v),w=RAMP[n===1?5:Math.round(i/(n-1)*5)];
   o+=`<path d="M${x} ${Y(0)}V${y+4}q0-4 4-4h${B-8}q4 0 4 4V${Y(0)}z" fill="${w}"/><text ${T} x="${X(i)}" y="${H-6}" text-anchor="middle">${p.d}</text>`});
  (h==null?[0,n-1]:[h]).forEach(i=>o+=`<text class="t-caption w-semi num" x="${X(i)}" y="${Y(titik[i].v)-6}" text-anchor="middle">${format(titik[i].v)}</text>`);
  svg.innerHTML=o;
 }
 svg.onpointermove=svg.onpointerdown=e=>draw(Math.max(0,Math.min(n-1,Math.floor((e.clientX-svg.getBoundingClientRect().left-L)/lebar))));
 svg.onpointerleave=()=>draw();
 new ResizeObserver(()=>draw()).observe(svg);draw();
}
const STATUS='<svg viewBox="0 0 74 13" aria-hidden="true"><rect y="8" width="3" height="5" rx="1"/><rect x="5" y="5.5" width="3" height="7.5" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" width="3" height="13" rx="1"/><path d="M33 2.2c2.7 0 5.1 1 7 2.7l1.3-1.4A12 12 0 0 0 33 .3a12 12 0 0 0-8.300 3.2L26 4.900a10 10 0 0 1 7-2.700zm0 4.300c1.500 0 2.900.6 4 1.500l1.300-1.400a8 8 0 0 0-10.600 0L29 8a6 6 0 0 1 4-1.500zm0 4.100-2 .8 2 1.600 2-1.600z"/><rect x="47.500" y=".5" width="22" height="12" rx="3.500" fill="none" stroke="currentColor" opacity=".45"/><rect x="49.500" y="2.500" width="15" height="8" rx="2"/><rect x="71" y="4.500" width="1.500" height="4" rx=".7" opacity=".5"/></svg>';
const screen=({jam,langit,tab,isi,aksi})=>`<div class="screen" data-tab="${tab}"><div class="sky sky-${langit}"></div><div class="status t-body w-semi num"><span>${jam}</span>${STATUS}</div><div class="content">${isi.join('')}</div>${aksi}${tabbar(tab)}<div class="homebar"></div></div>`;
return{icon,header,unit,hero,tombol,stepper,insight,chips,row,list,tabbar,melayang,minggu,hitung,chart,screen};
})();
