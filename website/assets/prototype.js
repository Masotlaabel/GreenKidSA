(() => {
  'use strict';
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const format = (n, digits = 2) => n.toLocaleString('en-GB', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const money = n => 'R' + format(n);
  const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const saveFile = (name, content, type) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  document.documentElement.classList.add('js');

  // Navigation works with keyboard, touch, and an open mobile menu.
  const nav = $('.nav'), menu = $('.menu-btn');
  const closeMenu = () => {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    menu.textContent = '☰';
  };
  menu.setAttribute('aria-controls', 'main-navigation');
  $('.nav-links').id = 'main-navigation';
  menu.addEventListener('click', () => {
    if (nav.classList.contains('open')) return closeMenu();
    nav.classList.add('open'); menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close navigation'); menu.textContent = '×';
  });
  $$('.nav-links a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) closeMenu(); });
  matchMedia('(min-width: 1101px)').addEventListener('change', e => { if (e.matches) closeMenu(); });

  if ('IntersectionObserver' in window && !reduced) {
    const reveals = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('seen'); reveals.unobserve(e.target); }
    }), { threshold: .08 });
    $$('.reveal').forEach(el => reveals.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('seen'));
  let scrollPending = false;
  const scrollFrame = () => {
    scrollPending = false;
    nav.classList.toggle('scrolled', scrollY > 30);
    const progress = $('.progress');
    if (progress) progress.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
    const flow = $('.flowline');
    if (flow) flow.style.setProperty('--flow', Math.min(1, Math.max(0, (innerHeight - flow.getBoundingClientRect().top) / (innerHeight * .55))));
  };
  addEventListener('scroll', () => { if (!scrollPending) { scrollPending = true; requestAnimationFrame(scrollFrame); } }, { passive: true });
  scrollFrame();
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    $$('.glass-react').forEach(el => {
      let frame = 0;
      el.addEventListener('pointermove', e => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
          el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
          el.style.setProperty('--rx', (.5 - y) * 3 + 'deg'); el.style.setProperty('--ry', (x - .5) * 3 + 'deg');
        });
      });
      el.addEventListener('pointerleave', () => {
        cancelAnimationFrame(frame); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg');
      });
    });
  }
  // Slow contour motion pauses outside the viewport and in background tabs.
  const canvas = $('#contours');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, visible = true, raf = 0, last = 0;
    const size = () => {
      const r = canvas.getBoundingClientRect(), ratio = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height; canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const frame = t => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (t - last > 45 || reduced) {
        last = t; ctx.clearRect(0, 0, w, h);
        for (let k = 0; k < 17; k++) {
          const r = 50 + k * Math.max(22, w / 38);
          ctx.beginPath();
          for (let j = 0; j <= 80; j++) {
            const a = j / 80 * Math.PI * 2, n = 1 + .12 * Math.sin(a * 3 + t * .00015 + k * .08);
            const x = w * .78 + Math.cos(a) * r * n, y = h * .46 + Math.sin(a) * r * n * .67;
            j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
          }
          ctx.strokeStyle = 'rgba(192,244,170,.15)'; ctx.lineWidth = .8; ctx.stroke();
        }
      }
      if (!reduced) raf = requestAnimationFrame(frame);
    };
    const resume = () => { if (visible && !document.hidden && !raf) raf = requestAnimationFrame(frame); };
    size(); resume();
    addEventListener('resize', () => { size(); if (reduced) frame(0); });
    document.addEventListener('visibilitychange', resume);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; resume(); }).observe(canvas);
  }

  const gallery = $('#photo-dialog');
  if (gallery) {
    const photos = $$('[data-photo]');
    let index = 0;
    const controls = document.createElement('div'); controls.className = 'gallery-controls';
    controls.innerHTML = '<button type="button" data-gallery="previous">Previous</button><span class="gallery-position" aria-live="polite"></span><button type="button" data-gallery="next">Next</button>';
    gallery.append(controls);
    const showPhoto = i => {
      index = (i + photos.length) % photos.length;
      $('img', gallery).src = photos[index].dataset.photo;
      $('img', gallery).alt = photos[index].dataset.caption;
      $('p', gallery).textContent = photos[index].dataset.caption;
      $('.gallery-position', gallery).textContent = `${index + 1} of ${photos.length}`;
    };
    photos.forEach((p, i) => p.addEventListener('click', () => { showPhoto(i); gallery.showModal(); }));
    $('.photo-close', gallery).addEventListener('click', () => gallery.close());
    gallery.addEventListener('click', e => {
      if (e.target === gallery) gallery.close();
      if (e.target.dataset.gallery) showPhoto(index + (e.target.dataset.gallery === 'next' ? 1 : -1));
    });
    gallery.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(index + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
  }

  const counter = $('[data-count]');
  if (counter && !reduced) {
    const observer = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      observer.disconnect(); const start = performance.now(), total = Number(counter.dataset.count);
      const tick = t => { const p = Math.min(1, (t - start) / 1000); counter.textContent = Math.round(total * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }, { threshold: .3 }); observer.observe(counter);
  }

  // Subscription and material calculators. Invalid inputs are explained, never silently clamped.
  if ($('#plan-select')) {
    const read = id => Number($('#' + id).value);
    const updateCalculator = (card, ids, output, compute) => {
      const valid = ids.every(id => $('#' + id).checkValidity());
      const result = valid ? compute() : NaN;
      $('#' + output).textContent = Number.isFinite(result) ? money(result) : 'Check your entries';
      $('.calc-validation', card).textContent = valid ? '' : 'Enter values within the limits shown. Months and collections must be whole numbers.';
      return Number.isFinite(result) ? result : null;
    };
    const cards = $$('.calc-card');
    const calculate = () => {
      const plan = updateCalculator(cards[0], ['plan-months'], 'plan-total', () => read('plan-select') * read('plan-months'));
      const sorted = $('#once-condition').value === 'sorted';
      const once = updateCalculator(cards[1], ['once-count'], 'once-total', () => 190 * read('once-count'));
      if (!sorted && once !== null) $('#once-total').textContent = 'Higher fee by quote';
      updateCalculator(cards[2], ['rebate-kg', 'rebate-rate'], 'rebate-total', () => read('rebate-kg') * read('rebate-rate'));
      const planLink = $('a', cards[0]), onceLink = $('a', cards[1]);
      if (planLink) planLink.href = 'contact.html?' + new URLSearchParams({ service: $('#plan-select').selectedIndex > 2 ? 'Business collection' : 'Household collection', subject: $('#plan-select').selectedOptions[0].textContent + `; ${read('plan-months')} month(s). Subscription total: ${plan === null ? 'pending valid inputs' : money(plan)}.` });
      if (onceLink) {
        const count = once === null ? 'a' : read('once-count');
        const request = sorted
          ? (once === null ? 'Please confirm the collection total.' : 'Estimated total ' + money(once) + '.')
          : 'Please quote the higher rate for unsorted material.';
        onceLink.textContent = sorted ? 'Enquire about collection' : 'Request a quote';
        onceLink.href = 'contact.html?' + new URLSearchParams({ service: 'Once-off collection', subject: 'I need ' + count + ' collection(s) of ' + (sorted ? 'sorted' : 'unsorted') + ' materials. ' + request });
      }
    };
    $$('.calc-card input,.calc-card select').forEach(el => { el.addEventListener('input', calculate); el.addEventListener('change', calculate); });
    $$('.plan-choose').forEach(b => b.addEventListener('click', () => {
      const option = [...$('#plan-select').options].find(o => o.dataset.name === b.dataset.plan);
      if (option) option.selected = true;
      calculate(); $('#plan-estimate').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      $('#plan-select').focus({ preventScroll: true });
    }));
    calculate();
  }

  const lab = $('#lab-weight');
  if (lab) {
    const frequency = $('#lab-frequency');
    const calculate = () => {
      const kg = Math.max(0, Math.min(100000, Number(lab.value) || 0)) * Number(frequency.value);
      $('#lab-count').textContent = frequency.value + ' collections';
      $('#lab-tonnes').textContent = format(kg / 1000);
      $('#lab-kg').textContent = format(kg, 0) + ' kg across ' + frequency.value + ' collections';
      $('#lab-meter').style.width = Number(frequency.value) / 52 * 100 + '%';
    };
    lab.addEventListener('input', calculate); frequency.addEventListener('input', calculate); calculate();
  }

  const form = $('#enquiry-form');
  if (form) {
    const query = new URLSearchParams(location.search), service = query.get('service'), subject = query.get('subject');
    if ([...form.elements.service.options].some(o => o.value === service)) form.elements.service.value = service;
    if (subject) form.elements.message.value = subject.slice(0, 2500);
    let draft = '';
    form.addEventListener('submit', e => {
      e.preventDefault(); if (!form.reportValidity()) return;
      const fields = new FormData(form);
      draft = ['GREENKIDSA SERVICE ENQUIRY', '', `Name: ${fields.get('name')}`, `Email: ${fields.get('email')}`, `Phone: ${fields.get('phone') || 'Not supplied'}`, `Service: ${fields.get('service')}`, `Location: ${fields.get('location')}`, '', fields.get('message'), '', 'Prepared using the GreenKidSA website. No booking or message has been submitted.'].join('\n');
      $('#enquiry-preview').textContent = draft; $('#enquiry-result').hidden = false;
      $('#enquiry-status').textContent = 'Enquiry prepared. It has not been sent.';
      $('#enquiry-result').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
    form.addEventListener('input', () => { $('#enquiry-result').hidden = true; draft = ''; });
    $('#download-enquiry').addEventListener('click', () => { saveFile('GreenKidSA-service-enquiry.txt', draft, 'text/plain;charset=utf-8'); $('#enquiry-status').textContent = 'Your enquiry file is ready to save. Contact the office to arrange service.'; });
    $('#copy-enquiry').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(draft); $('#enquiry-status').textContent = 'Details copied. They have not been sent.'; }
      catch { $('#enquiry-status').textContent = 'Please select the enquiry text to copy it, or use Save enquiry.'; }
    });
  }

  const dashboard = $('#school-dashboard');
  if (!dashboard) return;
  const data = window.GK_PUBLIC_COLLECTIONS || [], meta = window.GK_PUBLIC_META;
  if (!data.length) { $('#dashboard-status').classList.remove('sr-only'); $('#dashboard-status').textContent = 'Collection data could not be loaded. Please reload the page.'; return; }
  const materials = meta.materials, colors = ['#124c34', '#64b84e', '#b5d57c', '#cc8c38', '#718b5c', '#398b9b', '#a57642', '#9cbb9e'];
  const sf = $('#school-filter'), yf = $('#year-filter'), mf = $('#month-filter'), kf = $('#material-filter');
  const schools = [...new Set(data.map(r => r.s))].sort(), years = [...new Set(data.map(r => r.d.slice(0, 4)))].sort();
  const months = []; let cursor = new Date(meta.start.slice(0, 7) + '-01T00:00:00Z');
  while (cursor.toISOString().slice(0, 7) <= meta.end.slice(0, 7)) { months.push(cursor.toISOString().slice(0, 7)); cursor.setUTCMonth(cursor.getUTCMonth() + 1); }
  const monthName = m => new Date(m + '-01T00:00:00Z').toLocaleDateString('en-ZA', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const dateName = d => new Date(d + 'T00:00:00Z').toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const options = (select, values, labels = values) => values.forEach((v, i) => select.add(new Option(labels[i], v)));
  options(sf, schools); options(yf, years); options(mf, months, months.map(monthName)); options(kf, materials.map((_, i) => String(i)), materials);
  const params = new URLSearchParams(location.search);
  [[sf, 'school'], [yf, 'year'], [mf, 'month'], [kf, 'material']].forEach(([el, key]) => { const v = params.get(key); if ([...el.options].some(o => o.value === v)) el.value = v; });
  if (!params.has('year') && years.includes('2026')) yf.value = '2026';
  const sum = (items, get = x => x) => items.reduce((t, r) => t + get(r), 0);
  const weight = r => kf.value === '' ? r.t : r.m[Number(kf.value)];
  let selected = [], page = 0; const pageSize = 10;
  const render = () => {
    const base = data.filter(r => (!sf.value || r.s === sf.value) && (!yf.value || r.d.startsWith(yf.value)));
    const period = base.filter(r => !mf.value || r.d.startsWith(mf.value));
    selected = period.filter(r => kf.value === '' || weight(r) > 0).sort((a, b) => b.d.localeCompare(a.d));
    const total = sum(selected, weight);
    $('#volume-label').textContent = kf.value === '' ? 'Selected collection volume' : materials[Number(kf.value)];
    $('#volume-kpi').textContent = format(total / 1000);

    const ms = months.filter(m => !yf.value || m.startsWith(yf.value)), volumes = ms.map(m => sum(base.filter(r => r.d.startsWith(m)), weight) / 1000), max = Math.max(1, Math.ceil(Math.max(...volumes)));
    $('#axis').innerHTML = [1, .75, .5, .25, 0].map(x => `<span>${format(max * x, 1)}</span>`).join('');
    $('#monthly-chart').innerHTML = ms.map((m, i) => `<button type="button" class="bar-item ${mf.value === m ? 'active' : mf.value ? 'dim' : ''}" data-month="${m}" data-tip="${monthName(m)}: ${format(volumes[i])} t" aria-label="${monthName(m)}, ${format(volumes[i])} tonnes" aria-pressed="${mf.value === m}"><div class="bar-slot"><i style="--h:${volumes[i] / max * 100}%"></i></div><span>${monthName(m).split(' ')[0]}<br>${m.slice(2, 4)}</span></button>`).join('');
    const amounts = materials.map((_, i) => kf.value !== '' && Number(kf.value) !== i ? 0 : sum(period, r => r.m[i])), classified = sum(amounts);
    let offset = 0;
    $('#donut').style.setProperty('--donut', classified ? 'conic-gradient(' + amounts.map((v, i) => { const start = offset; offset += v / classified * 100; return `${colors[i]} ${start}% ${offset}%`; }).join(',') + ')' : '#dfe8e1');
    $('#donut-total').textContent = format(classified / 1000);
    $('#donut').setAttribute('role', 'img'); $('#donut').setAttribute('aria-label', `${format(classified / 1000)} tonnes of classified materials in the selected view`);
    $('#material-legend').innerHTML = materials.map((m, i) => `<button type="button" data-material="${i}" class="${kf.value === String(i) ? 'active' : ''}" aria-pressed="${kf.value === String(i)}" data-tip="${escape(m)}: ${format(amounts[i])} kg"><i style="--c:${colors[i]}"></i><span>${escape(m)}</span><b>${format(amounts[i] / 1000)} t</b></button>`).join('');
    const rankRows = data.filter(r => (!yf.value || r.d.startsWith(yf.value)) && (!mf.value || r.d.startsWith(mf.value)));
    const rankings = schools.map(s => [s, sum(rankRows.filter(r => r.s === s), weight) / 1000]).sort((a, b) => b[1] - a[1]);
    const largest = Math.max(1, rankings[0][1]);
    $('#school-ranking').innerHTML = rankings.map(([s, v]) => `<button type="button" class="rank ${sf.value === s ? 'active' : ''}" data-school="${schools.indexOf(s)}" aria-pressed="${sf.value === s}"><span>${escape(s)}</span><span class="rail"><i style="--w:${v / largest * 100}%"></i></span><b>${format(v)} t</b></button>`).join('');
    $('#dashboard-status').textContent = `${format(total / 1000)} tonnes of selected school collections. ${sf.value || 'All schools'}. ${mf.value ? monthName(mf.value) : yf.value || 'All years'}. ${kf.value === '' ? 'All materials' : materials[Number(kf.value)]}.`;
    $('.dash-top p', dashboard).textContent = yf.value ? yf.value + ' collections' : 'School collections';
  };
  [sf, yf, mf, kf].forEach(el => el.addEventListener('change', () => {
    if (el === yf && mf.value && yf.value && !mf.value.startsWith(yf.value)) mf.value = '';
    if (el === mf && mf.value && yf.value && !mf.value.startsWith(yf.value)) yf.value = '';
    render();
  }));
  dashboard.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'reset-filters') sf.value = yf.value = mf.value = kf.value = '';
    else if (b.dataset.month) mf.value = mf.value === b.dataset.month ? '' : b.dataset.month;
    else if (b.dataset.material !== undefined) kf.value = kf.value === b.dataset.material ? '' : b.dataset.material;
    else if (b.dataset.school !== undefined) { const s = schools[Number(b.dataset.school)]; sf.value = sf.value === s ? '' : s; }
    else return;
    render();
  });
  const tooltip = $('.tooltip');
  if (tooltip) {
    document.addEventListener('pointermove', e => {
      const target = e.target.closest('[data-tip]'); tooltip.classList.toggle('show', !!target);
      if (target) { tooltip.textContent = target.dataset.tip; tooltip.style.left = Math.max(8, Math.min(e.clientX + 12, innerWidth - 240)) + 'px'; tooltip.style.top = Math.max(8, e.clientY - 46) + 'px'; }
    });
    document.addEventListener('pointerdown', () => tooltip.classList.remove('show'));
    document.addEventListener('scroll', () => tooltip.classList.remove('show'), { passive: true });
  }
  render();
})();
