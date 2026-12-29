/* 3 layar GymKu, disusun hanya dari Kit. */
const Layar=(()=>{
const {unit}=Kit;
const id=n=>String(n).replace('.',','),f1=n=>n.toFixed(1).replace('.',',');

function beranda(el){
el.innerHTML=Kit.screen({jam:'17.28',langit:'langit',tab:'Beranda',isi:[
 Kit.header({judul:'Leg Day',sub:'Rabu, 30 Desember',aksi:{label:'Pengaturan',ikon:'atur'}}),
 Kit.hero({angka:'6 '+unit('hari'),kalimat:'sejak <b>kaki</b> terakhir dilatih. Paling lama dibanding Push (3&nbsp;hari) dan Pull (1&nbsp;hari).'}),
 Kit.melayang({miring:-2,isi:Kit.minggu([['Kam','Legs'],['Jum'],['Sab'],['Min','Push'],['Sen'],['Sel','Pull'],['Rab','Legs']])}),
 Kit.list({judul:'Rencana hari ini',sub:'17 set, ±65 menit',baris:[
  {label:'Barbell Back Squat',sub:'4 × 6–8',nilai:'80 kg'},
  {label:'Romanian Deadlift',sub:'3 × 8–10',nilai:'60 kg'},
  {label:'Leg Press Machine',sub:'3 × 10–12',nilai:'120 kg'},
  {label:'Leg Curl',sub:'3 × 10–12',nilai:'35 kg'},
  {label:'Standing Calf Raise',sub:'4 × 12–15',nilai:'50 kg'}]})
],aksi:Kit.tombol({label:'Mulai Leg Day'})});
}

function latihan(el){
el.innerHTML=Kit.screen({jam:'17.38',langit:'ungu',tab:'Latihan',isi:[
 Kit.header({judul:'Barbell Back Squat',sub:'Leg Day, gerakan 1 dari 5',aksi:{label:'Akhiri sesi',ikon:'x'}}),
 Kit.hero({angka:`<span data-val="kg">80</span> ${unit('kg ×')} <span data-val="reps">6</span>`,kalimat:'<b>Set 3 dari 4.</b> Set yang sama 24 Des: 77,5 kg × 6.'}),
 Kit.stepper([{id:'kg',label:'Beban',langkah:2.5},{id:'reps',label:'Reps',langkah:1}]),
 Kit.melayang({miring:1.5,isi:Kit.hitung({label:'Istirahat',persen:48,sisa:'1:12'})}),
 Kit.list({judul:'Set hari ini',baris:[
  {label:'Set 1',sub:'24 Des: 75 × 8',tag:'PR',nilai:'80 × 7'},
  {label:'Set 2',sub:'24 Des: 77,5 × 7',nilai:'80 × 7'},
  {label:'Set 3',sub:'24 Des: 77,5 × 6',nilai:'Berikutnya',status:'aktif'},
  {label:'Set 4',sub:'24 Des: tidak ada',nilai:'Belum',status:'nanti'},
  {label:'Romanian Deadlift',bawah:'Setelah squat',nilai:'3 × 8–10, 60 kg'}]})
],aksi:Kit.tombol({label:'Selesai set 3',ikon:'check'})});
const val={kg:80,reps:6};
el.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const k=b.dataset.step;val[k]=Math.max(k==='kg'?20:1,val[k]+ +b.dataset.d);el.querySelector(`[data-val=${k}]`).textContent=id(val[k])});
}

/* Progres. Set terbaik tiap Leg Day; 1RM dihitung dengan Epley, sama seperti app. */
const S=[[0,'30 Nov',70,8],[5,'5 Des',70,9],[11,'11 Des',72.5,8],[17,'17 Des',75,7],[24,'24 Des',77.5,7],[30,'30 Des',80,7]]
 .map(([t,d,kg,r])=>({t,d,kg,r,rm:Math.round(kg*(1+r/30)*10)/10}));
const M={
 rm:{label:'Estimasi 1RM',skala:{max:100,langkah:25},insight:{judul:'Naiknya makin cepat',isi:'Dua sesi terakhir naik 3,1 kg per sesi. Tiga kenaikan sebelumnya rata-rata 1,3 kg.'}},
 kg:{label:'Beban maks',skala:{max:80,langkah:20},insight:{judul:'Naiknya stabil',isi:'Beban bertambah 2,5 kg di tiap sesi sejak 11 Desember.'}}};
function progres(el,k='rm'){
 const m=M[k],a=S[0][k],z=S.at(-1)[k];
 el.innerHTML=Kit.screen({jam:'18.42',langit:'toska',tab:'Progres',isi:[
  Kit.header({judul:'Barbell Back Squat',sub:m.label+', 30 hari terakhir'}),
  Kit.hero({angka:f1(z)+' '+unit('kg'),kalimat:`<b>Naik ${f1(z-a)} kg</b> sejak 30 November.`,chart:`${m.label} squat naik dari ${f1(a)} kg pada 30 November ke ${f1(z)} kg pada 30 Desember`}),
  Kit.chips(Object.entries(M).map(([i,v])=>({id:i,label:v.label})),k),
  Kit.insight(m.insight),
  Kit.list({judul:'Set terbaik',sub:m.label,baris:S.slice(-3).reverse().map((s,i)=>({label:`${id(s.kg)} kg × ${s.r}`,sub:s.d,tag:i?'':'PR',nilai:f1(s[k])+' kg'}))})
 ],aksi:Kit.tombol({label:'Pilih gerakan lain'})});
 Kit.chart(el.querySelector('[data-chart]'),{titik:S.map(s=>({d:s.d,v:s[k]})),...m.skala,format:f1});
 el.querySelectorAll('[data-chip]').forEach(c=>c.onclick=()=>{progres(el,c.dataset.chip);el.querySelector(`[data-chip=${c.dataset.chip}]`).focus({focusVisible:false})});
}
return{beranda,latihan,progres};
})();
