(function(global){
  "use strict";

  const MONTHS = [
    {name:"Kawolu", alt:"Wasika", start:[2,3], end:[2,29], normalEnd:[2,28]},
    {name:"Kasanga", alt:"Jita", start:[3,1], end:[3,25]},
    {name:"Kasadasa", alt:"Srawana", start:[3,26], end:[4,18]},
    {name:"Dhesta", alt:"Pradawana", start:[4,19], end:[5,11]},
    {name:"Sadha", alt:"Asuji", start:[5,12], end:[6,21]},
    {name:"Kasa", alt:"Kartika", start:[6,22], end:[8,1]},
    {name:"Karo", alt:"Poso", start:[8,2], end:[8,24]},
    {name:"Katelu", alt:null, start:[8,25], end:[9,17]},
    {name:"Kapat", alt:"Sitra/Setra", start:[9,18], end:[10,12]},
    {name:"Kalima", alt:"Manggala", start:[10,13], end:[11,8]},
    {name:"Kanem", alt:"Naya", start:[11,9], end:[12,21]},
    {name:"Kapitu", alt:"Palguna", start:[12,22], end:[2,2], crossYear:true}
  ];

  const BLOCK = {
    Kasa:"Ketiga",
    Karo:"Ketiga",
    Katelu:"Ketiga",
    Kapat:"Labuh",
    Kalima:"Labuh",
    Kanem:"Labuh",
    Kapitu:"Rendheng",
    Kawolu:"Rendheng",
    Kasanga:"Rendheng",
    Kasadasa:"Mareng",
    Dhesta:"Mareng",
    Sadha:"Mareng"
  };

  function isLeap(y){
    return y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  }

  function utcDate(y,m,d){
    return new Date(Date.UTC(y,m-1,d));
  }

  function diffDays(a,b){
    return Math.round((b-a)/86400000);
  }

  function fmt(m,d){
    return `${String(d).padStart(2,"0")}/${String(m).padStart(2,"0")}`;
  }

  function pranataMangsaFor(isoDate){
    const [y,m,d] = isoDate.split("-").map(Number);
    const target = utcDate(y,m,d);

    // Kapitu crosses the Gregorian new year.
    if ((m === 12 && d >= 22) || (m <= 2 && (m < 2 || d <= 2))) {
      const sy = (m === 12) ? y : y-1;
      const start = utcDate(sy,12,22);
      const end = utcDate(sy+1,2,2);
      return {
        name:"Kapitu", alt:"Palguna", block:BLOCK.Kapitu,
        day:diffDays(start,target)+1,
        length:diffDays(start,end)+1,
        range:"22/12 s/d 02/02",
        sourceProfile:"PRANATA_MANGSA_SOLAR_STANDARD"
      };
    }

    for(const seg of MONTHS){
      if(seg.crossYear) continue;
      const sm=seg.start[0], sd=seg.start[1];
      let em=seg.end[0], ed=seg.end[1];
      if(seg.name === "Kawolu") ed = isLeap(y) ? 29 : 28;
      const start=utcDate(y,sm,sd);
      const end=utcDate(y,em,ed);
      if(target >= start && target <= end){
        return {
          name:seg.name,
          alt:seg.alt,
          block:BLOCK[seg.name],
          day:diffDays(start,target)+1,
          length:diffDays(start,end)+1,
          range:`${fmt(sm,sd)} s/d ${fmt(em,ed)}`,
          sourceProfile:"PRANATA_MANGSA_SOLAR_STANDARD"
        };
      }
    }
    throw new Error("Tanggal ora bisa dipetakake menyang Pranata Mangsa.");
  }

  const api={pranataMangsaFor,isLeap};
  if(typeof module !== "undefined" && module.exports) module.exports=api;
  global.PranataMangsa=api;
})(typeof window !== "undefined" ? window : globalThis);
