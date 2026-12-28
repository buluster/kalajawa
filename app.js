(() => {
  "use strict";

  const core = window.KalenderJawaCore;
  const dateInputHelper = window.KalenderDateInput;
  const pawukon210 = window.Pawukon210;
  const jabung = window.JabungKalajaya;
  const pranataMangsa = window.PranataMangsa;
  const $ = id => document.getElementById(id);
  if (!core || !pawukon210 || !jabung || !pranataMangsa) {
    throw new Error("Core module aplikasi ora kasil dimuat.");
  }
  const pad2 = n => String(n).padStart(2,"0");
  let deferredInstallPrompt = null;
  let SCRIPT_MAP = {};
  let WUKU_AKSARA = {};
  let lastResult = null;

  function jvToken(word){
    return SCRIPT_MAP[word] || word;
  }

  function wetonAksara(result){
    return `${jvToken(result.dina)} ${jvToken(result.pasaran)}`;
  }

  function applyScriptMode(){
    if(!lastResult) return;
    const mode = $("scriptMode")?.value || "both";
    const latin = lastResult.weton;
    const jawa = wetonAksara(lastResult);
    const el = $("wetonValue");
    if(mode === "latin") el.textContent = latin;
    else if(mode === "javanese") el.textContent = jawa;
    else {
      const aksara = document.createElement("span");
      aksara.className = "aksara-line";
      aksara.textContent = jawa;
      const latinLine = document.createElement("span");
      latinLine.className = "latin-line";
      latinLine.textContent = latin;
      el.replaceChildren(aksara, latinLine);
    }

    const dual = (latinId, aksaraId, latinText, jawaText) => {
      const l = $(latinId), j = $(aksaraId);
      if(!l || !j) return;
      l.textContent = latinText || "—";
      j.textContent = jawaText || "—";
      if(mode === "latin") { l.classList.remove("hidden"); j.classList.add("hidden"); }
      else if(mode === "javanese") { l.classList.add("hidden"); j.classList.remove("hidden"); }
      else { l.classList.remove("hidden"); j.classList.remove("hidden"); }
    };
    dual("saptawaraValue", "saptawaraAksara", lastResult.dina, jvToken(lastResult.dina));
    dual("pancawaraValue", "pancawaraAksara", lastResult.pasaran, jvToken(lastResult.pasaran));
    dual("wukuValue", "wukuAksara", lastResult.wuku.name, WUKU_AKSARA[lastResult.wuku.name] || "—");
    try { localStorage.setItem("scriptMode", mode); } catch (_) {}
  }

  function setNetworkBadge() {
    const badge = $("networkBadge");
    const online = navigator.onLine;
    badge.textContent = online ? "Online" : "Offline";
    badge.classList.toggle("offline", !online);
  }

  function showResult(result) {
    lastResult = result;
    $("errorBox").classList.add("hidden");
    $("results").classList.remove("hidden");

    $("wetonValue").textContent = result.weton;
    $("gregorianValue").textContent = dateInputHelper.formatNaturalDate(dateInputHelper.parseDisplayDate($("dateInput").value));
    $("neptuValue").textContent = result.neptu;
    $("wukuValue").textContent = result.wuku.name;
    $("saptawaraValue").textContent = result.dina;
    $("pancawaraValue").textContent = result.pasaran;
    if($("saptawaraAksara")) $("saptawaraAksara").textContent = jvToken(result.dina);
    if($("pancawaraAksara")) $("pancawaraAksara").textContent = jvToken(result.pasaran);
    if($("wukuAksara")) $("wukuAksara").textContent = WUKU_AKSARA[result.wuku.name] || "—";
    $("jawaDateValue").textContent = `${result.jawa.day} ${result.jawa.monthName} ${result.jawa.year} J`;
    $("taunValue").textContent = result.jawa.yearName;
    $("winduValue").textContent = result.jawa.winduName;
    $("kurupValue").textContent = `${result.kurup} · ${result.kurupProfile.dayPasaran}`;

    const isoForMangsa = dateInputHelper.parseDisplayDate($("dateInput").value);
    const mangsa = pranataMangsa.pranataMangsaFor(isoForMangsa);
    $("mangsaValue").textContent = mangsa.alt ? `${mangsa.name} · ${mangsa.alt}` : mangsa.name;
    $("mangsaDetail").textContent = `${mangsa.block} • dina kaping ${mangsa.day} saka ${mangsa.length} • ${mangsa.range}`;

    const p = pawukon210.calculate(result.wuku.pawukonDay);
    $("padewanValue").textContent = p.padewan.name;
    $("padewanMeaning").textContent = p.padewan.name === "Lodra"
      ? `${p.padewan.meaning} • varian Tanaya: Rudra`
      : p.padewan.meaning;
    $("padangonValue").textContent = p.padangon.name;
    $("padangonMeaning").textContent = p.padangon.meaning;
    $("paringkelValue").textContent = p.paringkelan.name;
    $("ringkelType").textContent = `ringkel ${p.paringkelan.ringkelType}`;

    const paarasan = pawukon210.paarasanFor(result.dina, result.pasaran);
    $("paarasanValue").textContent = paarasan.name;
    $("paarasanTotal").textContent = `neptu standar ${paarasan.total}`;

    const pancasuda = pawukon210.pancasudaFor(result.dina, result.pasaran);
    $("pancasudaValue").textContent = pancasuda.name;
    $("pancasudaMeaning").textContent = pancasuda.meaning;

    const rakam = pawukon210.rakamFor(result.dina, result.pasaran);
    $("rakamValue").textContent = rakam.name;
    $("rakamVariant").textContent = `Padmasusastra 1903 • ${rakam.dayNeptu}+${rakam.pasaranNeptu}=${rakam.total} → sisa ${rakam.sisa}`;

    const kamarrokam = pawukon210.kamarrokamFor(result.dina, result.pasaran);
    $("kamarrokamValue").textContent = kamarrokam.name;
    $("kamarrokamSource").textContent = "Tanaya 1972 • lookup 35 kombinasi dina/pasaran";

    const sengkan = p.sengkanTurunan;
    $("sengkanValue").textContent = sengkan ? sengkan.entity : "Boten wonten";
    $("sengkanState").textContent = sengkan ? sengkan.movement : "Ora ana Sêngkan-turunan khusus ing dina iki";

    const flags = $("specialFlags");
    flags.replaceChildren();
    p.specialFlags.forEach(f => {
      const el = document.createElement("span");
      el.className = "special-chip";
      el.textContent = `${f.type}: ${f.label}`;
      flags.appendChild(el);
    });

    if (p.sarikAgung && p.sarikAgung.active) {
      const el = document.createElement("span");
      el.className = "special-chip";
      el.textContent = `Sarik Agung: ${p.sarikAgung.label}`;
      flags.appendChild(el);
    }

    const j = jabung.forWuku(result.wuku.name);
    $("jabungPosition").textContent = j.position;
    $("jabungGuardian").textContent = j.guardian;
    $("jabungTriad").textContent = j.wuku.join(" • ");
    $("jabungSastra").textContent = j.sastra || "Ora kacathet ing sumber";
    $("jabungExtra").textContent = j.pasaran
      ? `Pasaran simbolik kelompok: ${j.pasaran}.`
      : "Atribut tambahan ora kacathet kanthi cetha ing sumber sing wis diverifikasi; ora diisi kanthi tebakan.";

    applyScriptMode();

    const ol = $("explanationContent");
    ol.replaceChildren();
    core.explain(result).forEach(line => {
      const li = document.createElement("li");
      li.textContent = line;
      ol.appendChild(li);
    });
  }

  let traditionalData = null;
  function updateNaga(result){
    if(!traditionalData) return;
    const entry = window.TraditionalModules.nagaFor(traditionalData,result.dina);
    $("nagaSummary").textContent = entry ? `Naga Dina I · ${entry.position}, madhep ${entry.facing}. ${entry.source_title} · ${entry.verification_status}.` : "Data durung lulus source gate.";
  }
  fetch("data/traditional-modules.json").then(r=>{if(!r.ok) throw new Error(); return r.json();}).then(d=>{ traditionalData=d; if(lastResult) updateNaga(lastResult); }).catch(()=>{ $("nagaSummary").textContent="Sumber durung kasedhiya. Asil tradisional ora ditampilake."; });

  function showError(msg) {
    $("results").classList.add("hidden");
    $("errorBox").textContent = msg;
    $("errorBox").classList.remove("hidden");
  }

  function run() {
    const raw = $("dateInput").value.trim();
    if (!raw) { lastResult = null; $("results").classList.add("hidden"); $("errorBox").classList.add("hidden"); return; }
    try {
      const iso = dateInputHelper.parseDisplayDate(raw);
      const result = core.calculate(iso);
      $("dateInput").value = dateInputHelper.formatNaturalDate(iso);
      showResult(result);
      const link = `naga-dina.html?date=${encodeURIComponent(iso)}`;
      $("nagaLink").href = link;
      $("nagaResultLink").href = link;
      updateNaga(result);
    } catch (e) {
      showError(e.message);
    }
  }

  $("dateInput").addEventListener("change", run);
  $("dateInput").addEventListener("keydown", event => {
    if(event.key === "Enter") {
      event.preventDefault();
      run();
    }
  });
  $("searchBtn").addEventListener("click", () => {
    run();
  });
  $("todayBtn").addEventListener("click", () => {
    $("dateInput").value = dateInputHelper.formatDateObject(new Date());
    run();
  });
  function toggleDisclosure(buttonId, panelId) {
    const button = $(buttonId);
    const panel = $(panelId);
    const opening = panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !opening);
    button.setAttribute("aria-expanded", String(opening));
  }
  $("explainBtn").addEventListener("click", () => toggleDisclosure("explainBtn", "explanationPanel"));
  $("sourceBtn").addEventListener("click", () => toggleDisclosure("sourceBtn", "sourcePanel"));

  window.addEventListener("online", setNetworkBadge);
  window.addEventListener("offline", setNetworkBadge);
  setNetworkBadge();

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    $("installBtn").classList.remove("hidden");
  });

  $("installBtn").addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    $("installBtn").classList.add("hidden");
  });

  Promise.all([fetch("./script-map.json").then(r=>r.json()),fetch("./wuku-aksara.json").then(r=>r.json())])
    .then(([m,w])=>{
      SCRIPT_MAP = m;
      WUKU_AKSARA = w;
      if (lastResult && $("wukuAksara")) {
        $("wukuAksara").textContent = WUKU_AKSARA[lastResult.wuku.name] || "—";
      }
      let saved = null;
      try { saved = localStorage.getItem("scriptMode"); } catch (_) {}
      if(saved && $("scriptMode")) $("scriptMode").value = saved;
      applyScriptMode();
    })
    .catch(()=>{});

  if($("scriptMode")){
    $("scriptMode").addEventListener("change", applyScriptMode);
  }

  // Kalender bulanan KalaJawa: seluruh nilai tanggal berasal dari mesin inti.
  const kjCalendarGrid = $("kjCalendarGrid");
  const kjCalendarMonth = $("kjCalendarMonth");
  let kjCalendarCursor = new Date();
  let kjCalendarSelected = "";

  function kjLocalISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function kjAddCalendarText(parent, className, value) {
    const node = document.createElement("span");
    node.className = className;
    node.textContent = value;
    parent.appendChild(node);
    return node;
  }

  function renderKJCalendar() {
    if (!kjCalendarGrid || !kjCalendarMonth) return;

    const year = kjCalendarCursor.getFullYear();
    const month = kjCalendarCursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    kjCalendarMonth.textContent = new Intl.DateTimeFormat("id-ID", {
      month: "long",
      year: "numeric"
    }).format(new Date(year, month, 1));

    kjCalendarGrid.replaceChildren();

    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement("div");
      blank.className = "kj-calendar-empty";
      blank.setAttribute("aria-hidden", "true");
      kjCalendarGrid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const iso = kjLocalISO(date);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "kj-calendar-day";
      cell.dataset.date = iso;

      if (iso === kjCalendarSelected) {
        cell.classList.add("is-selected");
        cell.setAttribute("aria-pressed", "true");
      } else {
        cell.setAttribute("aria-pressed", "false");
      }

      if (iso === kjLocalISO(new Date())) {
        cell.classList.add("is-today");
      }

      try {
        const result = core.calculate(iso);

        kjAddCalendarText(cell, "kj-date-masehi", String(day));
        kjAddCalendarText(cell, "kj-date-hari", result.dina);
        kjAddCalendarText(cell, "kj-date-pasaran", result.pasaran);
        kjAddCalendarText(cell, "kj-date-weton", result.weton);
        kjAddCalendarText(
          cell,
          "kj-date-jawa",
          `${result.jawa.day} ${result.jawa.monthName}`
        );
        kjAddCalendarText(
          cell,
          "kj-date-year",
          `${result.jawa.year} ${result.jawa.yearName}`
        );

        cell.setAttribute(
          "aria-label",
          `${day} ${kjCalendarMonth.textContent}, ${result.dina} ${result.pasaran}, tanggal Jawa ${result.jawa.day} ${result.jawa.monthName} ${result.jawa.year}`
        );

        cell.addEventListener("click", () => {
          kjCalendarSelected = iso;
          $("dateInput").value = dateInputHelper.formatNaturalDate(iso);
          renderKJCalendar();
          run();
        });
      } catch (_) {
        cell.disabled = true;
        cell.classList.add("is-unavailable");
        kjAddCalendarText(cell, "kj-date-masehi", String(day));
        kjAddCalendarText(cell, "kj-date-unavailable", "Data tidak tersedia");
        cell.setAttribute("aria-label", `${day}, data di luar rentang referensi`);
      }

      kjCalendarGrid.appendChild(cell);
    }
  }

  if ($("kjCalendarPrev")) {
    $("kjCalendarPrev").addEventListener("click", () => {
      kjCalendarCursor = new Date(
        kjCalendarCursor.getFullYear(),
        kjCalendarCursor.getMonth() - 1,
        1
      );
      renderKJCalendar();
    });
  }

  if ($("kjCalendarNext")) {
    $("kjCalendarNext").addEventListener("click", () => {
      kjCalendarCursor = new Date(
        kjCalendarCursor.getFullYear(),
        kjCalendarCursor.getMonth() + 1,
        1
      );
      renderKJCalendar();
    });
  }

  if ($("kjCalendarToday")) {
    $("kjCalendarToday").addEventListener("click", () => {
      const today = new Date();
      kjCalendarCursor = new Date(today.getFullYear(), today.getMonth(), 1);
      kjCalendarSelected = kjLocalISO(today);
      renderKJCalendar();
      $("dateInput").value = dateInputHelper.formatNaturalDate(kjLocalISO(today));
      run();
    });
  }

  // Sinkronkan pilihan kalender ketika tanggal dimasukkan secara manual.
  $("dateInput").addEventListener("change", () => {
    try {
      const iso = dateInputHelper.parseDisplayDate($("dateInput").value.trim());
      const parts = iso.split("-").map(Number);
      kjCalendarSelected = iso;
      kjCalendarCursor = new Date(parts[0], parts[1] - 1, 1);
      renderKJCalendar();
    } catch (_) {}
  });

  renderKJCalendar();
  $("dateInput").value = "";
})();
