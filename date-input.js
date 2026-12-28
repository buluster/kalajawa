(function(global){
  "use strict";

  function pad2(n){ return String(n).padStart(2,"0"); }

  const months = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  function normalizeParts(value){
    const s = String(value ?? "").trim();
    const natural = s.match(/^(\d{1,2})\s+([a-z]+)\s+(\d{4})$/i);
    if(natural){
      const m = months.findIndex(x => x.toLowerCase() === natural[2].toLowerCase()) + 1;
      if(!m) throw new Error("Nama bulan belum dikenali. Contoh: 03 Februari 2007.");
      return {d:Number(natural[1]),m,y:Number(natural[3])};
    }
    const numeric = s.match(/^(\d{1,2})([-./ ]+)(\d{1,2})\2(\d{4})$/);
    if(!numeric) throw new Error("Tanggal belum sesuai. Gunakan 03 Februari 2007, 03-02-2007, atau 3/2/2007.");
    return {d:Number(numeric[1]),m:Number(numeric[3]),y:Number(numeric[4])};
  }

  function parseDisplayDate(value){
    const {d,m,y} = normalizeParts(value);
    if(y < 1000 || y > 9999) throw new Error("Taun kudu 4 angka.");
    const check = new Date(Date.UTC(y,m-1,d));
    if(check.getUTCFullYear() !== y || check.getUTCMonth()+1 !== m || check.getUTCDate() !== d){
      throw new Error("Tanggal Masehi ora sah.");
    }
    return `${y}-${pad2(m)}-${pad2(d)}`;
  }

  function formatISODate(iso){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(String(iso))) throw new Error("ISO date ora sah.");
    const [y,m,d] = iso.split("-");
    return `${d}-${m}-${y}`;
  }

  function formatDateObject(date){
    return `${pad2(date.getDate())}-${pad2(date.getMonth()+1)}-${date.getFullYear()}`;
  }

  function formatNaturalDate(iso){
    formatISODate(iso);
    const [y,m,d] = iso.split("-");
    parseDisplayDate(`${d}-${m}-${y}`);
    return `${d} ${months[Number(m)-1]} ${y}`;
  }
  const api={parseDisplayDate,formatISODate,formatDateObject,formatNaturalDate};
  if(typeof module !== "undefined" && module.exports) module.exports=api;
  global.KalenderDateInput=api;
})(typeof window !== "undefined" ? window : globalThis);
