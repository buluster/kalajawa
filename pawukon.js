(() => {
  const grid = document.getElementById("wukuGrid");
  const search = document.getElementById("wukuSearch");
  let DATA = null;
  let WUKU_AKSARA = {};

  const esc = s => String(s ?? "—").replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"
  }[m]));

  function renderWuku(filter="") {
    const q = String(filter).slice(0,128).trim().toLowerCase();
    const rows = DATA.wuku.filter(w => {
      const hay = [w.name,w.source_name_centini,w.deity_wuku,w.tree,w.bird,w.start_pasaran].join(" ").toLowerCase();
      return !q || hay.includes(q);
    });
    grid.innerHTML = rows.map(w => `
      <article class="wuku-card">
        <div class="wuku-no">${esc(w.index)}</div>
        <div class="wuku-aksara">${esc(WUKU_AKSARA[w.name] || "")}</div><div class="wuku-title">${esc(w.name)}</div>
        <div class="wuku-source-name">${esc(w.source_name_centini)}</div>
        <dl>
          <dt>Wiwitan</dt><dd>${esc(w.start_day)} ${esc(w.start_pasaran)}</dd>
          <dt>Dewa wuku</dt><dd>${esc(w.deity_wuku)}</dd>
          <dt>Wit</dt><dd>${esc(w.tree)}</dd>
          <dt>Manuk</dt><dd>${esc(w.bird)}</dd>
        </dl>
        <div class="source-chip">Centhini ✓</div>
        <div class="source-chip pending">PDF Pawookon: audit</div>
      </article>`).join("");
  }

  function chips(target, arr, mapFn) {
    document.getElementById(target).innerHTML = arr.map(mapFn).join("");
  }

  Promise.all([fetch("./pawukon-data.json").then(r=>r.json()),fetch("./wuku-aksara.json").then(r=>r.json())])
    .then(([data,aksara]) => {
      DATA = data;
      WUKU_AKSARA = aksara;
      renderWuku();
      chips("padewanList", data.systems_defined_in_centini.padewan,
        x => `<span class="info-chip"><strong>${esc(x.name)}</strong> — ${esc(x.meaning)}</span>`);
      chips("padangonList", data.systems_defined_in_centini.padangon,
        x => `<span class="info-chip"><strong>${esc(x.name)}</strong> — ${esc(x.meaning)}</span>`);
      chips("sengkanList", data.systems_defined_in_centini.sengkan_turunan,
        x => `<span class="info-chip">${esc(x)}</span>`);
    })
    .catch(err => {
      grid.innerHTML = `<div class="error">Data Pawukon ora bisa diwaca: ${esc(err.message)}</div>`;
    });

  search.addEventListener("input", () => DATA && renderWuku(search.value));
})();