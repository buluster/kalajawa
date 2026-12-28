(function(global){
"use strict";
const allowed=new Set(["SOURCE_VERIFIED","STRONG_PARALLEL"]);
const dayNeptu={Ahad:5,Senen:4,Selasa:3,Rebo:7,Kemis:8,Jemuwah:6,Setu:9};
const pasaranNeptu={Legi:5,Pahing:9,Pon:7,Wage:4,Kliwon:8};
function source(data,id){return data.sources.find(x=>x.source_id===id)||null;}
function sourceAllowed(data,id){const s=source(data,id);return !!(s&&allowed.has(s.verification_status));}
function nagaFor(data,day){
 const entry=(data.naga_dina?.entries||[]).find(x=>x.day===day), s=entry&&source(data,entry.source_id);
 return entry&&s&&allowed.has(entry.verification_status)&&allowed.has(s.verification_status)?entry:null;
}
function nagaBundle(data,result){
 if(!sourceAllowed(data,'BAUWARNA_1898_NAGA')) return null;
 const n=data.naga, day=result.dina, pas=result.pasaran, month=result.jawa.monthName, jd=result.jawa.day;
 const i=n.dina_i.find(x=>x.day===day), ii=n.dina_ii.find(x=>x.day===day);
 const d3=n.dina_iii.day_directions[day], p3=n.dina_iii.pasaran_directions[pas];
 const t2=n.taun_ii.groups.find(x=>x.months.includes(month));
 const sasi=n.sasi.groups.find(x=>x.days.includes(jd));
 const t3=n.taun_iii.month_positions[month], jat=n.jatingarang.month_positions[month];
 return {
   dina_i:i||null,
   dina_ii:ii||null,
   dina_iii:d3&&p3?{day_direction:d3,pasaran_direction:p3,relation:d3===p3?'tumbuk/ambaladhêg':'beda arah'}:null,
   taun_i:n.taun_i.month_positions[month]?{month,position:n.taun_i.month_positions[month]}:null,
   taun_ii:t2?{month,...t2}:null,
   taun_iii:t3&&sourceAllowed(data,n.taun_iii.source_id)?{month,position:t3,status:'STRONG_PARALLEL'}:null,
   jatingarang:jat&&sourceAllowed(data,n.jatingarang.source_id)?{month,position:jat,status:'STRONG_PARALLEL'}:null,
   sasi:sasi?{day:jd,...sasi}:null
 };
}
function dreamPetungan(weton){
 const total=(dayNeptu[weton.dina]||0)+(pasaranNeptu[weton.pasaran]||0);
 if(!total) return null;
 const c3=['Cakrabawa','Sasmitaningroh','Daradasih'][total%3];
 const c4=['windu','dina','sasi','taun'][total%4];
 return {total,name:c3,has_effect:c3!=='Cakrabawa',timing:c4,
   note:c3==='Cakrabawa'?'Miturut teks: ora ana wahanane.':'Miturut teks: impèn dianggep ana wahanane.'};
}
function gatedEntries(data,module){
 const m=data[module]; if(!m||!sourceAllowed(data,m.source_id)) return [];
 return (m.entries||[]).filter(x=>allowed.has(x.verification_status));
}
function sasmitaLookup(data,type,key,slot){
 if(!data.sasmita||!sourceAllowed(data,data.sasmita.source_id)) return null;
 const m=data.sasmita[type]; if(!m) return null;
 if(Array.isArray(m)) return m.find(x=>x.slot===slot)||null;
 if(m.slots&&m.values){const i=m.slots.indexOf(slot);return i>=0&&m.values[key]?{slot,meaning:m.values[key][i]}:null;}
 return null;
}
const api={allowed,source,nagaFor,nagaBundle,dreamPetungan,gatedEntries,sasmitaLookup};
if(typeof module!=="undefined"&&module.exports)module.exports=api;
global.TraditionalModules=api;
})(typeof window!=="undefined"?window:globalThis);