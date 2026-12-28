(function(global){
  "use strict";
  const groups = [
    {id:"JABUNG_01_EAST",position:"Wetan bener / Timur",wuku:["Medangkungan","Sungsang","Watugunung"],guardian:"Bathara Mahadewa lan Mahadewi",pasaran:"Legi",sastra:"ha na ca ra ka"},
    {id:"JABUNG_02_SOUTH",position:"Kidul bener / Selatan",wuku:["Gumbreg","Pahang","Wugu"],guardian:"Sang Hyang Sambu lan Swagnyana Dewi",pasaran:"Pahing",sastra:"da ta sa wa la"},
    {id:"JABUNG_03_WEST",position:"Kulon bener / Barat",wuku:["Landhep","Kuningan","Wuye"],guardian:"Kamajaya lan Ratih",pasaran:"Pon",sastra:"pa dha ja ya nya"},
    {id:"JABUNG_04_NORTH",position:"Lor bener / Utara",wuku:["Marakeh","Kulawu","Warigagung"],guardian:"Sang Hyang Wisnu lan Bathari Sri",pasaran:"Wage",sastra:"ma ga ba tha nga"},
    {id:"JABUNG_05_BELOW",position:"Tengah ngandhap / bawah",wuku:["Kurantil","Prangbakat","Mandasiya"],guardian:"Hyang Bayu lan Umi",pasaran:"Kliwon",sastra:"ji ro lu pat ma"},
    {id:"JABUNG_06_ABOVE",position:"Ngantariksa, nginggil / atas",wuku:["Kuruwelut","Wayang","Warigalit"],guardian:"Surya lan Suranggana",pasaran:null,sastra:"e la pa ya o"},
    {id:"JABUNG_07_SOUTHEAST",position:"Kidul-wetan / tenggara",wuku:["Wukir","Langkir","Manahil"],guardian:"Hyang Kuwera",pasaran:null,sastra:"narasonya"},
    {id:"JABUNG_08_SOUTHWEST",position:"Kidul-kilen / barat daya",wuku:["Julungwangi","Tambir","Dukut"],guardian:"Bathara Mahayekti",pasaran:null,sastra:"galdheya"},
    {id:"JABUNG_09_NORTHWEST",position:"Lor-kilen / barat laut",wuku:["Tolu","Bala","Julungpujut"],guardian:"Hyang Siwah",pasaran:null,sastra:"nurwitri"},
    {id:"JABUNG_10_NORTHEAST",position:"Lor-wetan / timur laut",wuku:["Sinta","Maktal","Galungan"],guardian:"Hyang Prit-anjala",pasaran:null,sastra:"bya bya"}
  ];
  const map = {};
  groups.forEach(g => g.wuku.forEach(w => map[w] = g));
  function forWuku(wuku){
    const g = map[wuku];
    if(!g) throw new Error("Wuku ora kacathet ing Jabung-wuku.");
    return {...g};
  }
  const api = {groups,forWuku};
  if(typeof module !== "undefined" && module.exports) module.exports = api;
  global.JabungKalajaya = api;
})(typeof window !== "undefined" ? window : globalThis);
