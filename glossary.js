(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[ch] || ch));
  let DATA = [];

  function render(query = "") {
    const needle = query.trim().toLowerCase();
    const rows = DATA.filter(item => !needle || [item.term,item.aksara,item.definition,item.status].join(" ").toLowerCase().includes(needle));
    const target = $("glossaryList");
    if (!target) return;
    if (!rows.length) {
      target.innerHTML = '<div class="empty-state"><strong>Istilah boten kapanggih</strong><span>Cobi tembung sanès utawa resiki kolom pados.</span></div>';
      return;
    }
    target.innerHTML = rows.map(item => `<article class="glossary-card"><div class="glossary-aksara">${esc(item.aksara)}</div><h2>${esc(item.term)}</h2><p>${esc(item.definition)}</p><span class="source-chip">${esc(item.status)}</span></article>`).join("");
  }

  const search = $("glossarySearch");
  if (search) search.addEventListener("input", event => render(event.target.value));
  fetch("./glossary.json")
    .then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); })
    .then(data => { DATA = Array.isArray(data) ? data : []; render(search ? search.value : ""); })
    .catch(() => {
      const target = $("glossaryList");
      if (target) target.innerHTML = '<div class="empty-state"><strong>Glosarium boten saged dipunmuat</strong><span>Cobi muat ulang kaca menika nalika file aplikasi sampun pepak.</span></div>';
    });
})();
