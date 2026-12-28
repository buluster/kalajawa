(function(global){
  "use strict";
  const padewan = ["Sri","Endra","Guru","Yama","Lodra","Brama","Kala","Uma"];
  const padewanMeaning = {
    Sri:"rejeki", Endra:"samar", Guru:"karep", Yama:"singlu / loroning atunggal",
    Lodra:"getih", Brama:"geni", Kala:"murka", Uma:"pawestri"
  };
  const paringkel = ["Tungle","Aryang","Wurukung","Paningron","Uwas","Mawulu"];
  const ringkelType = {
    Tungle:"godhong / ron", Aryang:"jalma", Wurukung:"sato",
    Paningron:"mina / iwak", Uwas:"manuk / paksi", Mawulu:"wiji"
  };
  const padangon = ["Dangu","Jagur","Gigis","Kerangan","Nohan","Wogan","Tulus","Wurung","Dadi"];
  const padangonMeaning = {
    Dangu:"watu", Jagur:"macan", Gigis:"bumi", Kerangan:"surya", Nohan:"rembulan",
    Wogan:"uler", Tulus:"banyu", Wurung:"geni", Dadi:"kayu"
  };
  const special = {
    1:[["Samparwangke","Sinta Soma Pon"]],
    43:[["Samparwangke","Warigalit Soma Kliwon"]],
    85:[["Samparwangke","Langkir Soma Pahing"]],
    127:[["Samparwangke","Tambir Soma Wage"]],
    169:[["Samparwangke","Bala Soma Legi"]],
    10:[["Taliwangke","Landhep Buda Pahing"]],
    46:[["Taliwangke","Warigalit Respati Pon"]],
    82:[["Taliwangke","Kuningan Sukra Wage"]],
    118:[["Taliwangke","Kuruwelut Tumpak Kliwon"]],
    148:[["Taliwangke","Wuye Soma Kliwon"]],
    184:[["Taliwangke","Wayang Anggara Legi"]],
    49:[["Kaladite","Warigagung Dite Legi"]],
    112:[["Kaladite","Kuruwelut Dite Wage"]],
    175:[["Kaladite","Wugu Dite Pahing"]],
    70:[["Dhungulan","Galungan Dite Pahing"]],
    71:[["Dhungulan","Galungan Soma Pon"]],
    72:[["Dhungulan","Galungan Anggara Wage"]]
  };


  const pancasudaDayNeptu = {
    Ahad:6, Senen:4, Selasa:3, Rebo:6, Kemis:5, Jemuwah:7, Setu:8
  };
  const standardPasaranNeptu = {
    Legi:5, Pahing:9, Pon:7, Wage:4, Kliwon:8
  };
  const pancasudaNames = {
    1:"Wasesa Sagara",
    2:"Tunggak Semi",
    3:"Satriya Wibawa",
    4:"Sumur Sinaba",
    5:"Satriya Wirang",
    6:"Bumi Kapetak",
    7:"Lebu Katiyub Angin"
  };
  const pancasudaMeanings = {
    1:"sugih pangapura, jembar budine, gedhe prabawane",
    2:"rejekine gampang thukul maneh",
    3:"antuk kamulyan lan kaluhuran",
    4:"dadi pangungsening kapinteran",
    5:"nandhang duka cipta lan kawirangan",
    6:"taberi ing gawe, tahan prihatin, resikan",
    7:"nandhang papa cintraka lan kerep alih-alihan"
  };
  const standardDayNeptu = {
    Ahad:5, Senen:4, Selasa:3, Rebo:7, Kemis:8, Jemuwah:6, Setu:9
  };
  const paarasanByTotal = {
    7:"Lakuning Bumi",
    8:"Lakuning Geni",
    9:"Lakuning Angin",
    10:"Aras Pepet",
    11:"Aras Tuding",
    12:"Aras Kembang",
    13:"Lakuning Lintang",
    14:"Lakuning Rembulan",
    15:"Lakuning Srengenge",
    16:"Lakuning Banyu",
    17:"Lakuning Bumi",
    18:"Lakuning Geni"
  };

  function pancasudaFor(dina,pasaran){
    const total = pancasudaDayNeptu[dina] + standardPasaranNeptu[pasaran];
    let sisa = total % 7;
    if(sisa === 0) sisa = 7;
    return {
      total,
      sisa,
      name:pancasudaNames[sisa],
      meaning:pancasudaMeanings[sisa],
      dayNeptu:pancasudaDayNeptu[dina],
      pasaranNeptu:standardPasaranNeptu[pasaran],
      sourceProfile:"PAWUKON_PADMASUSASTRA_1903"
    };
  }

  function paarasanFor(dina,pasaran){
    const total = standardDayNeptu[dina] + standardPasaranNeptu[pasaran];
    return {
      total,
      name:paarasanByTotal[total],
      sourceProfile:"PAWUKON_PADMASUSASTRA_1903"
    };
  }

  const sengkanEvents = {"6":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"36":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"66":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"96":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"126":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"156":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"186":{"entity":"Sapi Gumarang","movement":"tumurun","label":"Sapi Gumarang tumurun"},"21":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"51":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"81":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"111":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"141":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"171":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"201":{"entity":"Sapi Gumarang","movement":"sumêngka","label":"Sapi Gumarang sumêngka"},"13":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"43":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"73":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"103":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"133":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"163":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"193":{"entity":"Kuthilapas","movement":"tumurun","label":"Kuthilapas tumurun"},"28":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"58":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"88":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"118":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"148":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"178":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"208":{"entity":"Kuthilapas","movement":"sumêngka","label":"Kuthilapas sumêngka"},"27":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"57":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"87":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"117":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"147":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"177":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"207":{"entity":"Cèlèng Têmbalung","movement":"tumurun","label":"Cèlèng Têmbalung tumurun"},"12":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"42":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"72":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"102":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"132":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"162":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"192":{"entity":"Cèlèng Têmbalung","movement":"sumêngka","label":"Cèlèng Têmbalung sumêngka"},"20":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"50":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"80":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"110":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"140":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"170":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"200":{"entity":"Asu Ajag","movement":"tumurun","label":"Asu Ajag tumurun"},"5":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"35":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"65":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"95":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"125":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"155":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"185":{"entity":"Asu Ajag","movement":"sumêngka","label":"Asu Ajag sumêngka"},"29":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"59":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"89":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"119":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"149":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"179":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"209":{"entity":"Srigati","movement":"tumurun","label":"Srigati tumurun"},"14":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"44":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"74":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"104":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"134":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"164":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"},"194":{"entity":"Srigati","movement":"sumêngka","label":"Srigati sumêngka"}};
  const sarikAgung = {"24":"Kurantil Rebo Legi","73":"Galungan Rebo Kliwon","122":"Marakeh Rebo Wage","171":"Bala Rebo Pon"};

  const rakamDayNeptu = {
    Jemuwah:1, Setu:2, Ahad:3, Senen:4, Selasa:5, Rebo:6, Kemis:7
  };
  const rakamPasaranNeptu = {
    Kliwon:1, Legi:2, Pahing:3, Pon:4, Wage:5
  };
  const rakamNamesPadmasusastra = {
    1:"Kala Tinantang",
    2:"Demang Kandhuruan",
    3:"Sanggar Waringin",
    4:"Mantri Sinaroja",
    5:"Macan Ketawang",
    6:"Nuju Pati"
  };

  const kamarrokamTanaya35 = {"Ahad|Pahing":"Nuju Pati","Senen|Pon":"Kala Tinantang","Selasa|Wage":"Mantri Sinaroja","Rebo|Kliwon":"Nuju Padu","Kemis|Legi":"Sanggar Waringin","Jemuwah|Pahing":"Mantri Sinaroja","Setu|Pon":"Nuju Pati","Ahad|Wage":"Kala Tinantang","Senen|Kliwon":"Macan Katawan","Selasa|Legi":"Nuju Padu","Rebo|Pahing":"Sanggar Waringin","Kemis|Pon":"Macan Katawan","Jemuwah|Wage":"Nuju Pati","Setu|Kliwon":"Sanggar Waringin","Ahad|Legi":"Macan Katawan","Senen|Pahing":"Nuju Padu","Selasa|Pon":"Sanggar Waringin","Rebo|Wage":"Macan Katawan","Kemis|Kliwon":"Kala Tinantang","Jemuwah|Legi":"Sanggar Waringin","Setu|Pahing":"Macan Katawan","Ahad|Pon":"Nuju Padu","Senen|Wage":"Sanggar Waringin","Selasa|Kliwon":"Nuju Pati","Rebo|Legi":"Kala Tinantang","Kemis|Pahing":"Mantri Sinaroja","Jemuwah|Pon":"Macan Katawan","Setu|Wage":"Nuju Padu","Ahad|Kliwon":"Mantri Sinaroja","Senen|Legi":"Nuju Pati","Selasa|Pahing":"Kala Tinantang","Rebo|Pon":"Mantri Sinaroja","Kemis|Wage":"Nuju Pati","Jemuwah|Kliwon":"Kala Tinantang","Setu|Legi":"Mantri Sinaroja"};

  function kamarrokamFor(dina,pasaran){
    const name = kamarrokamTanaya35[`${dina}|${pasaran}`];
    if(!name) throw new Error("Kombinasi dina/pasaran Kamarrokam ora kacathet.");
    return {
      name,
      method:"35-combination lookup",
      sourceProfile:"TANAYA_1972_WARIGA_GEMET",
      sourceNote:"Lookup diturunake saka 35 kombinasi unik dina+pasaran ing Wuku Sinta nganti Tolu."
    };
  }

  function rakamFor(dina,pasaran){
    const total = rakamDayNeptu[dina] + rakamPasaranNeptu[pasaran];
    let sisa = total % 6;
    if(sisa === 0) sisa = 6;
    return {
      total,
      sisa,
      name:rakamNamesPadmasusastra[sisa],
      dayNeptu:rakamDayNeptu[dina],
      pasaranNeptu:rakamPasaranNeptu[pasaran],
      sourceProfile:"PAWUKON_PADMASUSASTRA_1903",
      sourceNote:"Rakam Padmasusastra 1903; Kamarrokam Tanaya 1972 ora diturunake saka rumus iki."
    };
  }

  function sengkanFor(pawukonDayIndex){
    const i = ((pawukonDayIndex % 210) + 210) % 210;
    return sengkanEvents[String(i)] || null;
  }

  function sarikAgungFor(pawukonDayIndex){
    const i = ((pawukonDayIndex % 210) + 210) % 210;
    const label = sarikAgung[String(i)];
    return label ? {active:true,label} : {active:false,label:null};
  }

  function calculate(pawukonDayIndex){
    const i = ((pawukonDayIndex % 210) + 210) % 210;
    let pdw;
    if (i < 71) pdw = padewan[i % 8];
    else if (i === 71 || i === 72) pdw = "Kala";
    else pdw = padewan[(i - 2) % 8];
    const prk = paringkel[i % 6];
    const pdg = i <= 3 ? "Dangu" : padangon[(i - 3) % 9];
    return {
      pawukonDayIndex:i,
      padewan:{name:pdw,meaning:padewanMeaning[pdw]},
      paringkelan:{name:prk,ringkelType:ringkelType[prk]},
      padangon:{name:pdg,meaning:padangonMeaning[pdg]},
      specialFlags:(special[i] || []).map(([type,label])=>({type,label})),
      sengkanTurunan:sengkanFor(i),
      sarikAgung:sarikAgungFor(i),
      pending:[]
    };
  }
  const api = {calculate,pancasudaFor,paarasanFor,rakamFor,kamarrokamFor,sengkanFor,sarikAgungFor};
  if(typeof module !== "undefined" && module.exports) module.exports = api;
  global.Pawukon210 = api;
})(typeof window !== "undefined" ? window : globalThis);
