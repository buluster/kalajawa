(function(){
  "use strict";

  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  }[c]));

  let data = null;
  let trad = null;
  const tabs = ['ringkesan','weton','mimpi','kedutan','sasmita','sarira','katuranggan','candrarini'];
  const TRUSTED_SOURCE_HOSTS = new Set([
    'jv.wikisource.org',
    'ki-demang.com',
    'www.sastra.org',
    'sdwijosusastro.wordpress.com'
  ]);

  function trustedSourceUrl(value){
    try {
      const url = new URL(String(value || ''));
      return url.protocol === 'https:' && TRUSTED_SOURCE_HOSTS.has(url.hostname) ? url.href : '';
    } catch (_) {
      return '';
    }
  }

  const meaningful = value => {
    const text = String(value ?? '').trim();
    return text && text !== '-' && text !== '—';
  };

  function sourceLink(sourceId, label='Bukak sumber'){
    const src = trad?.sources?.find(x => x.source_id === sourceId);
    const href = trustedSourceUrl(src?.url);
    if(!href) return '';
    return `<a class="source-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${esc(label)} ↗</a>`;
  }

  function setTab(name, updateHash=true){
    if(!tabs.includes(name) || !$('tab-' + name)) name = 'ringkesan';
    document.querySelectorAll('.firasat-tab').forEach(b => {
      const active = b.dataset.tab === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
      b.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll('.firasat-tabpanel').forEach(p => {
      const active = p.id === 'tab-' + name;
      p.classList.toggle('hidden', !active);
      p.setAttribute('aria-hidden', String(!active));
    });
    if(updateHash){
      const url = name === 'ringkesan' ? location.pathname + location.search : `#${name}`;
      try { history.replaceState(null, '', url); } catch (_) {}
    }
  }

  function renderCoverage(){
    const weton = data.weton.entries.length;
    const mimpi = window.TraditionalModules.gatedEntries(trad, 'mimpi').length;
    const kedutan = window.TraditionalModules.gatedEntries(trad, 'kedutan').length;
    const sarira = data.sarira.entries.filter(x => x.verification_status === 'SOURCE_VERIFIED').length;
    const katuranggan = data.katuranggan_wanita.entries.filter(x => String(x.status).startsWith('KUWAT')).length;
    const candrarini = data.candrarini.entries.length;
    const s = trad.sasmita.coverage || {};
    const sasmitaSlots = (s.ati_kedher_slots||0)+(s.trataban_slots||0)+(s.lali_slots||0)+(s.kuping_muni_slots||0)+(s.kuping_panas_slots||0);
    $('firasatCoverage').innerHTML = [
      `Weton <strong>${weton}</strong>`,
      `Mimpi <strong>${mimpi}</strong>`,
      `Kedutan <strong>${kedutan}</strong>`,
      `Sasmita <strong>${sasmitaSlots} wektu</strong>`,
      `Sarira <strong>${sarira}</strong>`,
      `Katuranggan <strong>${katuranggan}</strong>`,
      `Candrarini <strong>${candrarini}</strong>`
    ].map(x => `<span class="coverage-chip">${x}</span>`).join('');
    const countMap = {landingWetonCount:weton, landingMimpiCount:mimpi, landingKedutCount:kedutan, landingSariraCount:sarira, landingKaturangganCount:katuranggan, landingCandrariniCount:candrarini};
    Object.entries(countMap).forEach(([id,v]) => { if($(id)) $(id).textContent = v; });
  }

  function wetonLookup(){
    const d = $('wetonDay').value;
    const p = $('wetonPasaran').value;
    const e = data.weton.entries.find(x => x.dina === d && x.pasaran === p);
    const note = meaningful(e?.cathetan) ? `<p class="firasat-note">${esc(e.cathetan)}</p>` : '';
    const sourceUrl = trustedSourceUrl(data.weton?.source?.url_table);
    const wetonSourceLink = sourceUrl ? `<a class="source-link" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Bukak sumber ↗</a>` : '';
    $('wetonFirasatResult').innerHTML = e
      ? `<div class="result-kicker">Wirasat Pawestri miturut Weton • Serat Centhini III</div><h2>${esc(d)} ${esc(p)}</h2><p class="lead-interpretation">${esc(e.ringkesan)}</p>${note}<div class="firasat-source-line"><span class="source-chip">Sumber terverifikasi</span><span>${esc(e.pupuh)}, pada ${esc(e.pada)} • kaca ${esc(e.kaca)}</span>${wetonSourceLink}</div>`
      : '<h2>Data ora ditemokake</h2><p>Gabungan dina lan pasaran iki ora kacathet ing dataset sumber sing dimuat.</p>';
  }

  function detailButton(kind, key){
    return `<button class="card-detail-link" type="button" data-detail-kind="${esc(kind)}" data-detail-key="${esc(key)}">Rincian <span aria-hidden="true">→</span></button>`;
  }

  function renderSarira(){
    const q = $('sariraSearch').value.slice(0,128).trim().toLowerCase();
    const cat = $('sariraCategory').value;
    const sourceRows = data.sarira.entries.map((x,i)=>({...x,_index:i})).filter(x => x.verification_status === 'SOURCE_VERIFIED');
    const rows = sourceRows.filter(x =>
      (!q || `${x.kategori} ${x.ciri} ${x.makna}`.toLowerCase().includes(q)) &&
      (!cat || x.kategori === cat)
    );
    $('sariraCount').textContent = `${rows.length} saka ${sourceRows.length} entri source-verified`;
    $('sariraGrid').innerHTML = rows.map(x =>
      `<article class="firasat-card"><div class="firasat-card-top"><span class="source-chip">Sumber terverifikasi</span><span class="firasat-code">${esc(x.kategori)}</span></div><h3>${esc(x.ciri)}</h3><p>${esc(x.makna)}</p><div class="firasat-citation">${esc(x.ref)}</div>${detailButton('sarira',x._index)}</article>`
    ).join('') || '<div class="empty-state"><strong>Ora ana entri sing cocog.</strong><span>Cobi ganti tembung pados utawa kategori.</span></div>';
  }

  function renderKaturanggan(){
    const q = $('katurangganSearch')?.value.slice(0,128).trim().toLowerCase() || '';
    const status = $('katurangganStatus')?.value || '';
    const all = data.katuranggan_wanita.entries.map((x,i)=>({...x,_index:i})).filter(x => String(x.status).startsWith('KUWAT'));
    const rows = all.filter(x => (!status || x.status === status) && (!q || `${x.name} ${x.profile} ${x.reason} ${(x.sources||[]).join(' ')}`.toLowerCase().includes(q)));
    $('katurangganCount').textContent = `${rows.length} saka ${all.length} padanan kuat antar-sumber • duplikat lintas-sumber ditandhani cetha`;
    $('katurangganGrid').innerHTML = rows.map(x =>
      `<article class="firasat-card"><div class="firasat-card-top"><span class="source-chip">${esc(x.status)}</span><span class="firasat-code">${esc(x.code)}</span></div><h3>${esc(x.name)}</h3><p><strong>Profil:</strong> ${esc(x.profile)}</p><p class="firasat-note compact-note">${esc(x.reason)}</p><div class="firasat-citation">${esc(x.sources.join(' • '))}</div>${detailButton('katuranggan',x._index)}</article>`
    ).join('') || '<div class="empty-state"><strong>Ora ana padanan sing cocog.</strong><span>Cobi tembung pados utawa status liyane.</span></div>';
  }

  const list = a => `<ul class="firasat-mini-list">${(a||[]).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;

  function renderCandrarini(){
    $('candrariniCount').textContent = `${data.candrarini.entries.length} prototipe wulang`; 
    $('candrariniGrid').innerHTML = data.candrarini.entries.map((x,i) =>
      `<article class="firasat-card candrarini-card"><div class="firasat-card-top"><span class="source-chip">WULANG_PROTOTIPE</span><span class="firasat-code">${esc(x.pupuh)} ${esc(x.bait_range)}</span></div><h3>${esc(x.name)}</h3><p class="muted">${esc(x.origin)}</p><p>${esc((x.academic_interpretation||[]).slice(0,2).join(' • '))}</p><div class="firasat-citation">${esc((x.source_refs||[]).join(' • '))}</div>${detailButton('candrarini',i)}</article>`
    ).join('');
  }

  function dreamGroupTitle(group){
    return trad.mimpi.groups?.find(x => x.group === Number(group))?.title || `Kelompok ${group}`;
  }

  function renderDreams(){
    const q = $('dreamSearch').value.slice(0,128).trim().toLowerCase();
    const g = $('dreamGroup').value;
    const all = window.TraditionalModules.gatedEntries(trad, 'mimpi');
    const rows = all.filter(x =>
      (!g || String(x.group) === g) &&
      (!q || `${x.topic} ${x.meaning} ${x.tags || ''} ${x.group_title || ''}`.toLowerCase().includes(q))
    );
    $('dreamCount').textContent = `${rows.length} saka ${all.length} motif • 19 kelompok • kaca PDF 159–164`;
    $('dreamGrid').innerHTML = rows.map(x =>
      `<article class="firasat-card"><div class="firasat-card-top"><span class="source-chip">Sumber terverifikasi</span><span class="firasat-code">${esc(x.entry_id || '')}</span></div><div class="dream-group-label">Kelompok ${esc(x.group)} · ${esc(x.group_title || dreamGroupTitle(x.group))}</div><h3>${esc(x.topic)}</h3><p>${esc(x.meaning)}</p><div class="firasat-citation">Betaljemur No. 223 • kaca PDF ${esc(x.source_page)}</div>${detailButton('mimpi',x.entry_id || '')}</article>`
    ).join('') || '<div class="empty-state"><strong>Ora ana motif sing cocog.</strong><span>Cobi tembung pados liyane utawa pilih sedaya kelompok.</span></div>';
  }

  function calcDream(){
    const raw = $('dreamDate').value.trim();
    if(!raw){
      $('dreamPetunganResult').textContent = 'Isi tanggal menawi badhé ngitung petungan impèn.';
      return;
    }
    try{
      const iso = window.KalenderDateInput.parseDisplayDate(raw);
      const r = window.KalenderJawaCore.calculate(iso);
      const p = window.TraditionalModules.dreamPetungan(r);
      $('dreamDate').value = window.KalenderDateInput.formatNaturalDate(iso);
      $('dreamPetunganResult').innerHTML = `<strong>${esc(r.weton)} · neptu ${p.total}</strong><span>${esc(p.name)} — ${esc(p.note)}</span><span>Wektu wahanane miturut petungan sumber: <strong>${esc(p.timing)}</strong>.</span><small>Formula tradisional; dudu prédhiksi ilmiah.</small>`;
    }catch(e){
      $('dreamPetunganResult').textContent = e.message;
    }
  }

  function renderKedut(){
    const q = $('kedutSearch').value.slice(0,128).trim().toLowerCase();
    const cat = $('kedutCategory').value;
    const all = window.TraditionalModules.gatedEntries(trad, 'kedutan');
    const rows = all.filter(x =>
      (!cat || x.category === cat) &&
      (!q || `${x.label} ${x.meaning} ${x.category}`.toLowerCase().includes(q))
    );
    $('kedutCount').textContent = `${rows.length} saka ${all.length} entri • kaca PDF 157–159`;
    $('kedutGrid').innerHTML = rows.map(x =>
      `<article class="firasat-card"><div class="firasat-card-top"><span class="source-chip">Sumber terverifikasi</span><span class="firasat-code">No. ${esc(x.no)} · ${esc(x.entry_id)}</span></div><div class="dream-group-label">${esc(x.category)}</div><h3>${esc(x.label)}</h3><p>${esc(x.meaning)}</p>${x.variant_note && /arkais|ora cetha/i.test(x.variant_note) ? `<p class="firasat-note compact-note">${esc(x.variant_note)}</p>` : ''}<div class="firasat-citation">Betaljemur No. 222 • kaca PDF ${esc(x.source_page)}</div>${detailButton('kedutan',x.entry_id)}</article>`
    ).join('') || '<div class="empty-state"><strong>Ora ana entri sing cocog.</strong><span>Cobi tembung pados utawa bagean awak liyane.</span></div>';
  }

  function fillSelect(id, values){
    const el = $(id);
    el.innerHTML = values.map(v => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  }

  function updateSasmita(){
    function arr(type, slot, period, out){
      const x = window.TraditionalModules.sasmitaLookup(trad, type, null, slot);
      $(out).textContent = x?.[period] || 'Ora ana teges ing tabel sumber kanggo kombinasi iki.';
    }
    arr('ati_kedher', $('kedherSlot').value, $('kedherPeriod').value, 'kedherResult');
    arr('trataban', $('tratabanSlot').value, $('tratabanPeriod').value, 'tratabanResult');
    arr('lali', $('laliSlot').value, $('laliPeriod').value, 'laliResult');

    const k = `${$('kupingSide').value}_${$('kupingPeriod').value}`;
    const kr = window.TraditionalModules.sasmitaLookup(trad, 'kuping_muni', k, $('kupingSlot').value);
    $('kupingResult').textContent = kr?.meaning || 'Ora ana teges ing tabel sumber kanggo kombinasi iki.';

    const pk = `${$('panasSide').value}_${$('panasPeriod').value}`;
    const pr = window.TraditionalModules.sasmitaLookup(trad, 'kuping_panas', pk, $('panasSlot').value);
    $('panasResult').textContent = pr?.meaning || 'Ora ana teges ing tabel sumber kanggo kombinasi iki.';
  }

  function openDetail(kind, key){
    const dlg = $('firasatDetailDialog');
    const kicker = $('firasatDialogKicker');
    const title = $('firasatDialogTitle');
    const body = $('firasatDialogBody');
    const source = $('firasatDialogSource');
    let x;

    if(kind === 'mimpi'){
      x = window.TraditionalModules.gatedEntries(trad,'mimpi').find(r => r.entry_id === key);
      if(!x) return;
      kicker.textContent = `Firasat Mimpi • Kelompok ${x.group} · ${x.group_title || dreamGroupTitle(x.group)}`;
      title.textContent = x.topic;
      body.innerHTML = `<p class="dialog-interpretation">${esc(x.meaning)}</p><dl><dt>ID entri</dt><dd>${esc(x.entry_id)}</dd><dt>Kelompok</dt><dd>${esc(x.group_title || dreamGroupTitle(x.group))}</dd><dt>Tag</dt><dd>${esc(x.tags || 'Ora kacathet')}</dd></dl>`;
      source.innerHTML = `<span class="source-chip">Sumber terverifikasi</span><span>Betaljemur No. 223 • kaca PDF ${x.source_page} • ${esc(x.source_id || trad.mimpi.source_id)}</span>${sourceLink(x.source_id || trad.mimpi.source_id)}`;
    } else if(kind === 'kedutan'){
      x = window.TraditionalModules.gatedEntries(trad,'kedutan').find(r => r.entry_id === key);
      if(!x) return;
      kicker.textContent = `Kedutan • ${x.category}`;
      title.textContent = x.label;
      body.innerHTML = `<p class="dialog-interpretation">${esc(x.meaning)}</p><dl><dt>Nomor</dt><dd>${esc(x.no)}</dd><dt>ID entri</dt><dd>${esc(x.entry_id)}</dd><dt>Cathetan varian</dt><dd>${esc(x.variant_note || 'Ora ana cathetan varian tambahan ing dataset.')}</dd></dl>`;
      source.innerHTML = `<span class="source-chip">Sumber terverifikasi</span><span>Betaljemur No. 222 • kaca PDF ${x.source_page}</span>${sourceLink(x.source_id || trad.kedutan.source_id)}`;
    } else if(kind === 'sarira'){
      x = data.sarira.entries[Number(key)]; if(!x) return;
      kicker.textContent = `Firasat Sarira • ${x.kategori}`;
      title.textContent = x.ciri;
      body.innerHTML = `<p class="dialog-interpretation">${esc(x.makna)}</p><dl><dt>Kategori</dt><dd>${esc(x.kategori)}</dd><dt>Status</dt><dd>${esc(x.verification_status)}</dd></dl>`;
      source.innerHTML = `<span class="source-chip">Sumber terverifikasi</span><span>${esc(x.ref)}</span>`;
    } else if(kind === 'katuranggan'){
      x = data.katuranggan_wanita.entries[Number(key)]; if(!x) return;
      kicker.textContent = 'Katuranggan • Padanan lintas-sumber';
      title.textContent = x.name;
      body.innerHTML = `<p class="dialog-interpretation">${esc(x.profile)}</p><dl><dt>Kode</dt><dd>${esc(x.code)}</dd><dt>Status</dt><dd>${esc(x.status)}</dd><dt>Alesan padanan</dt><dd>${esc(x.reason)}</dd></dl>`;
      source.innerHTML = `<span class="source-chip">${esc(x.status)}</span><span>${esc((x.sources||[]).join(' • '))}</span>`;
    } else if(kind === 'candrarini'){
      x = data.candrarini.entries[Number(key)]; if(!x) return;
      kicker.textContent = `Candrarini • ${x.pupuh} ${x.bait_range}`;
      title.textContent = x.name;
      body.innerHTML = `<p class="dialog-origin">${esc(x.origin)}</p><div class="dialog-columns"><section><h3>Ciri fisik ing teks</h3>${list(x.physical_from_text)}</section><section><h3>Watak / tindak-tanduk</h3>${list(x.character_from_text)}</section></div><section><h3>Interpretasi akademik</h3>${list(x.academic_interpretation)}</section>`;
      source.innerHTML = `<span class="source-chip">WULANG_PROTOTIPE</span><span>${esc((x.source_refs||[]).join(' • '))}</span>`;
    } else return;

    if(typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open','');
  }

  async function init(){
    const tabButtons = [...document.querySelectorAll('.firasat-tab')];
    tabButtons.forEach((b, index) => {
      b.addEventListener('click', () => setTab(b.dataset.tab));
      b.addEventListener('keydown', event => {
        let next = null;
        if(event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabButtons.length;
        if(event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + tabButtons.length) % tabButtons.length;
        if(event.key === 'Home') next = 0;
        if(event.key === 'End') next = tabButtons.length - 1;
        if(next !== null){
          event.preventDefault();
          tabButtons[next].focus();
          setTab(tabButtons[next].dataset.tab);
        }
      });
    });
    document.querySelectorAll('[data-tab-target]').forEach(b => b.addEventListener('click', () => {
      setTab(b.dataset.tabTarget);
      document.querySelector('.firasat-tabs')?.scrollIntoView({behavior:'smooth',block:'start'});
    }));

    const [a,b] = await Promise.all([fetch('data/firasat-data.json'), fetch('data/traditional-modules.json')]);
    if(!a.ok || !b.ok) throw new Error('Data sumber ora bisa diwaca.');
    data = await a.json();
    trad = await b.json();

    $('firasatDisclaimer').textContent = data.disclaimer + ' Mimpi, kedutan lan sasmita uga ditampilake minangka teks tradisional, dudu cara ilmiah kanggo prédhiksi kedadeyan.';
    renderCoverage();

    [...new Set(data.sarira.entries.map(x => x.kategori))].sort().forEach(c =>
      $('sariraCategory').insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`)
    );
    [...new Set(trad.kedutan.entries.map(x => x.category))].forEach(c =>
      $('kedutCategory').insertAdjacentHTML('beforeend', `<option>${esc(c)}</option>`)
    );
    (trad.mimpi.groups || []).forEach(g =>
      $('dreamGroup').insertAdjacentHTML('beforeend', `<option value="${esc(g.group)}">Kelompok ${esc(g.group)} · ${esc(g.title)} (${esc(g.entries)})</option>`)
    );

    $('wetonLookup').addEventListener('click', wetonLookup);
    $('sariraSearch').addEventListener('input', renderSarira);
    $('sariraCategory').addEventListener('change', renderSarira);
    $('dreamSearch').addEventListener('input', renderDreams);
    $('dreamGroup').addEventListener('change', renderDreams);
    $('dreamCalc').addEventListener('click', calcDream);
    $('dreamDate').addEventListener('keydown', e => { if(e.key === 'Enter'){ e.preventDefault(); calcDream(); } });
    $('kedutSearch').addEventListener('input', renderKedut);
    $('kedutCategory').addEventListener('change', renderKedut);
    $('katurangganSearch').addEventListener('input', renderKaturanggan);
    $('katurangganStatus').addEventListener('change', renderKaturanggan);

    fillSelect('kedherSlot', trad.sasmita.ati_kedher.map(x => x.slot));
    fillSelect('tratabanSlot', trad.sasmita.trataban.map(x => x.slot));
    fillSelect('laliSlot', trad.sasmita.lali.map(x => x.slot));
    fillSelect('kupingSlot', trad.sasmita.kuping_muni.slots);
    fillSelect('panasSlot', trad.sasmita.kuping_panas.slots);
    ['kedherSlot','kedherPeriod','tratabanSlot','tratabanPeriod','laliSlot','laliPeriod','kupingSide','kupingPeriod','kupingSlot','panasSide','panasPeriod','panasSlot']
      .forEach(id => $(id).addEventListener('change', updateSasmita));

    document.addEventListener('click', e => {
      const btn = e.target.closest('.card-detail-link');
      if(btn) openDetail(btn.dataset.detailKind, btn.dataset.detailKey);
    });
    $('firasatDialogClose').addEventListener('click', () => $('firasatDetailDialog').close());
    $('firasatDetailDialog').addEventListener('click', e => {
      if(e.target === $('firasatDetailDialog')) $('firasatDetailDialog').close();
    });

    renderSarira();
    renderKaturanggan();
    renderCandrarini();
    renderDreams();
    renderKedut();
    updateSasmita();
    $('wetonDay').value = 'Ahad';
    $('wetonPasaran').value = 'Wage';
    wetonLookup();

    const requested = location.hash.replace('#','');
    setTab(tabs.includes(requested) ? requested : 'ringkesan', false);
  }

  init().catch(e => document.querySelector('.firasat-page').insertAdjacentHTML('afterbegin', `<section class="error">${esc(e.message)}</section>`));
})();
