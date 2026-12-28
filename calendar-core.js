(function (global) {
  "use strict";

  // Historical project anchor:
  // 8 July 1633 = Jemuwah Legi, 1 Sura Alip 1555 Jawa.
  // Modern cross-anchor:
  // 24 March 1936 = Selasa Pon, 1 Sura Alip 1867 Jawa.
  const HIST_EPOCH = { y: 1633, m: 7, d: 8 };
  const HIST_EPOCH_JAWA_YEAR = 1555;

  const ASAPON_EPOCH = { y: 1936, m: 3, d: 24 };
  const ASAPON_EPOCH_JAWA_YEAR = 1867;

  const MIN_DATE = "1633-07-08";
  const MAX_DATE = "2052-08-25";
  const PROFILE_NAME = "KERATON_KINA_MULTI_KURUP";

  const dayNames = ["Ahad","Senen","Selasa","Rebo","Kemis","Jemuwah","Setu"];
  const dayNeptu = { Ahad:5, Senen:4, Selasa:3, Rebo:7, Kemis:8, Jemuwah:6, Setu:9 };

  const pasaranNames = ["Legi","Pahing","Pon","Wage","Kliwon"];
  const pasaranNeptu = { Legi:5, Pahing:9, Pon:7, Wage:4, Kliwon:8 };

  const wukuNames = [
    "Sinta","Landhep","Wukir","Kurantil","Tolu","Gumbreg","Warigalit","Warigagung",
    "Julungwangi","Sungsang","Galungan","Kuningan","Langkir","Mandasiya","Julungpujut",
    "Pahang","Kuruwelut","Marakeh","Tambir","Medangkungan","Maktal","Wuye","Manahil",
    "Prangbakat","Bala","Wugu","Wayang","Kulawu","Dukut","Watugunung"
  ];

  const yearNames = ["Alip","Ehe","Jimawal","Je","Dal","Be","Wawu","Jimakir"];
  // Project's Keraton-kina profile, retained so all existing modern golden tests stay stable.
  const longYears = new Set(["Ehe","Dal","Jimakir"]);
  const monthNames = [
    "Sura","Sapar","Mulud","Bakdamulud","Jumadilawal","Jumadilakir",
    "Rejeb","Ruwah","Pasa","Sawal","Dulkangidah","Besar"
  ];

  // 1867 is Windu Adi in the selected project profile.
  const winduNamesFrom1867 = ["Adi","Kuntara","Sangara","Sancaya"];

  // End-of-kurup Jimakir years have the final day dropped.
  // This one-day correction creates the historical salin-kurup shift:
  // Legi -> Kliwon -> Wage -> Pon.
  const shortenedKurupEndYears = new Set([1626,1746,1866,1986]);

  const kurupProfiles = [
    {
      id:"AMAHGI",
      name:"Amahgi",
      dayPasaran:"Jemuwah Legi",
      sourceDayPasaran:"Jumuwah Legi",
      jawaMin:1555, jawaMax:1626,
      gregorianApprox:"1633–1703",
      sourceStatus:"HISTORICAL_REFERENCE"
    },
    {
      id:"AMISWON",
      name:"Amiswon",
      dayPasaran:"Kemis Kliwon",
      jawaMin:1627, jawaMax:1746,
      gregorianApprox:"1703–1819",
      sourceStatus:"HISTORICAL_REFERENCE"
    },
    {
      id:"ABOGE",
      name:"Aboge",
      dayPasaran:"Rebo Wage",
      jawaMin:1747, jawaMax:1866,
      gregorianApprox:"1819–1936",
      sourceStatus:"HISTORICAL_REFERENCE"
    },
    {
      id:"ASAPON",
      name:"Asapon",
      dayPasaran:"Selasa Pon",
      jawaMin:1867, jawaMax:1986,
      gregorianApprox:"1936–2052",
      sourceStatus:"PROJECT_REFERENCE_PROFILE"
    }
  ];

  const positiveMod = (n,m) => ((n % m) + m) % m;
  const pad2 = n => String(n).padStart(2,"0");

  function utcDayNumber(y,m,d) {
    return Math.floor(Date.UTC(y,m-1,d) / 86400000);
  }

  const histEpochDay = utcDayNumber(HIST_EPOCH.y,HIST_EPOCH.m,HIST_EPOCH.d);
  const asaponEpochDay = utcDayNumber(ASAPON_EPOCH.y,ASAPON_EPOCH.m,ASAPON_EPOCH.d);
  const minDay = histEpochDay;
  const maxDay = utcDayNumber(2052,8,25);

  function parseISODate(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error("Format tanggal kudu YYYY-MM-DD.");
    const [y,m,d] = s.split("-").map(Number);
    const check = new Date(Date.UTC(y,m-1,d));
    if (check.getUTCFullYear() !== y || check.getUTCMonth()+1 !== m || check.getUTCDate() !== d) {
      throw new Error("Tanggal Masehi ora sah.");
    }
    return {y,m,d};
  }

  function gregorianWeekday(y,m,d) {
    return new Date(Date.UTC(y,m-1,d)).getUTCDay();
  }

  function pasaranForDeltaFromAsapon(delta) {
    return pasaranNames[positiveMod(2 + delta, 5)]; // 24-03-1936 = Pon
  }

  function wukuForDeltaFromAsapon(delta) {
    // 24-03-1936 is Tuesday in Wuku Langkir.
    // Sunday = day 0 of a wuku; Langkir index 12; Tuesday offset 2 => 86.
    const pawukonDay = positiveMod(86 + delta, 210);
    const index = Math.floor(pawukonDay / 7);
    return {
      pawukonDay,
      index,
      ordinal: index + 1,
      dayInWuku: pawukonDay % 7,
      name: wukuNames[index]
    };
  }

  function yearIndexFor(year) {
    return positiveMod(year - HIST_EPOCH_JAWA_YEAR, 8);
  }

  function yearNameFor(year) {
    return yearNames[yearIndexFor(year)];
  }

  function baseYearLength(year) {
    return longYears.has(yearNameFor(year)) ? 355 : 354;
  }

  function yearLength(year) {
    // A normal Jimakir long year is 355 in this profile.
    // At the end of a kurup, the final day is removed: 355 -> 354.
    return baseYearLength(year) - (shortenedKurupEndYears.has(year) ? 1 : 0);
  }

  function monthLengthsForYear(year) {
    const name = yearNameFor(year);
    const arr = [30,29,30,29,30,29,30,29,30,29,30,longYears.has(name) ? 30 : 29];
    if (shortenedKurupEndYears.has(year)) arr[11] = 29;
    return arr;
  }

  function kurupForJawaYear(year) {
    const k = kurupProfiles.find(x => year >= x.jawaMin && year <= x.jawaMax);
    if (!k) throw new Error("Taun Jawa ing njaba profil multi-kurup proyek.");
    return k;
  }

  function jawaDateForHistoricalDelta(deltaFromHist) {
    if (deltaFromHist < 0) throw new Error("Tanggal sadurunge epoch Sultan Agung durung didhukung.");

    let remaining = deltaFromHist;
    let year = HIST_EPOCH_JAWA_YEAR;

    while (true) {
      const len = yearLength(year);
      if (remaining < len) break;
      remaining -= len;
      year++;
      if (year > 1986) throw new Error("Tanggal ngluwihi pungkasan Kurup Asapon.");
    }

    const monthLengths = monthLengthsForYear(year);
    let monthIndex = 0;
    while (monthIndex < 12 && remaining >= monthLengths[monthIndex]) {
      remaining -= monthLengths[monthIndex];
      monthIndex++;
    }
    if (monthIndex >= 12) throw new Error("Internal month overflow.");

    const yearIndex = yearIndexFor(year);
    const yearName = yearNames[yearIndex];

    // Keep the project's known 1867 = Windu Adi anchor.
    const winduOffsetFrom1867 = Math.floor((year - ASAPON_EPOCH_JAWA_YEAR) / 8);
    const winduName = winduNamesFrom1867[positiveMod(winduOffsetFrom1867,4)];
    const kurup = kurupForJawaYear(year);

    return {
      day: remaining + 1,
      monthIndex,
      monthName: monthNames[monthIndex],
      year,
      yearName,
      yearIndex,
      winduName,
      winduOffset: winduOffsetFrom1867,
      kurup
    };
  }

  function calculate(iso) {
    const {y,m,d} = parseISODate(iso);
    const dayNo = utcDayNumber(y,m,d);
    if (dayNo < minDay || dayNo > maxDay) {
      throw new Error(`Tanggal ing njaba rentang referensi multi-kurup ${MIN_DATE} nganti ${MAX_DATE}.`);
    }

    const deltaAsapon = dayNo - asaponEpochDay;
    const deltaHistorical = dayNo - histEpochDay;

    const dina = dayNames[gregorianWeekday(y,m,d)];
    const pasaran = pasaranForDeltaFromAsapon(deltaAsapon);
    const weton = `${dina} ${pasaran}`;
    const neptu = dayNeptu[dina] + pasaranNeptu[pasaran];
    const wuku = wukuForDeltaFromAsapon(deltaAsapon);
    const jawa = jawaDateForHistoricalDelta(deltaHistorical);

    return {
      input: iso,
      gregorian: {y,m,d, display:`${pad2(d)}-${pad2(m)}-${y}`},
      // Backward-compatible: delta remains relative to the 1936 Asapon epoch.
      delta: deltaAsapon,
      deltaHistorical,
      dina,
      pasaran,
      weton,
      neptu,
      wuku,
      jawa,
      kurup: jawa.kurup.name,
      kurupProfile: jawa.kurup,
      profile: PROFILE_NAME,
      supportedRange: {min: MIN_DATE, max: MAX_DATE},
      verificationStatus: jawa.kurup.id === "ASAPON"
        ? "PROJECT_REFERENCE_PROFILE"
        : "HISTORICAL_MULTI_KURUP_REFERENCE"
    };
  }

  function explain(result) {
    return [
      `Patokan historis: 8 Juli 1633 = Jemuwah Legi, 1 Sura Alip 1555 Jawa.`,
      `Patokan silang modern: 24 Maret 1936 = Selasa Pon, 1 Sura Alip 1867 Jawa.`,
      `Selisih saka patokan Asapon: ${result.delta} dina.`,
      `Dina: ${result.dina}.`,
      `Pasaran: siklus 5 dina = ${result.pasaran}.`,
      `Neptu: ${result.dina} (${dayNeptu[result.dina]}) + ${result.pasaran} (${pasaranNeptu[result.pasaran]}) = ${result.neptu}.`,
      `Pawukon: posisi mod 210 = wuku kaping ${result.wuku.ordinal}, ${result.wuku.name}.`,
      `Tanggal Jawa: ${result.jawa.day} ${result.jawa.monthName} ${result.jawa.year} ${result.jawa.yearName}.`,
      `Windu: ${result.jawa.winduName}.`,
      `Kurup: ${result.kurup} (${result.kurupProfile.dayPasaran}); profil: ${result.profile}.`,
      `Status: ${result.verificationStatus}.`
    ];
  }

  const api = {
    calculate,
    explain,
    constants: {
      HIST_EPOCH, HIST_EPOCH_JAWA_YEAR,
      ASAPON_EPOCH, ASAPON_EPOCH_JAWA_YEAR,
      MIN_DATE, MAX_DATE, PROFILE_NAME,
      dayNames, pasaranNames, wukuNames, yearNames, monthNames,
      kurupProfiles, shortenedKurupEndYears:[...shortenedKurupEndYears]
    }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.KalenderJawaCore = api;
})(typeof window !== "undefined" ? window : globalThis);
