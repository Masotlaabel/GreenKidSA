(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const number = (value, maximumFractionDigits = 1) => new Intl.NumberFormat('en-ZA', { maximumFractionDigits }).format(value);

  // The same educational material model is used on Home and Our Impact.
  $$('[data-impact-calculator]').forEach(root => {
    const model = window.GK_RECYCLING_IMPACT;
    if (!model) return;
    const materialInput = $('[name="impact-material"]', root);
    const weightInput = $('[name="impact-weight"]', root);
    const unitInput = $('[name="impact-unit"]', root);
    const slider = $('[name="impact-slider"]', root);
    const carbon = $('[data-impact-carbon]', root), energy = $('[data-impact-energy]', root);
    const rangeText = (quantity, factor, range, digits) => range ? range.map(v => number(quantity * v, digits)).join('–') : number(quantity * factor, digits);
    const render = () => {
      const material = model.materials.find(m => m.id === materialInput.value);
      const input = Number(weightInput.value), kg = input * (unitInput.value === 'tonnes' ? 1000 : 1);
      const valid = weightInput.value.trim() !== '' && Number.isFinite(input) && input >= 0 && kg <= 1000000;
      const error = $('[data-impact-error]', root);
      if (!valid) {
        error.textContent = 'Enter a weight from 0 to 1,000,000 kg (1,000 tonnes).';
        carbon.textContent = energy.textContent = '—';
        $('[data-impact-story]', root).textContent = 'Choose a valid weight to explore this material.';
        $('[data-impact-context]', root).textContent = material.label;
        return;
      }
      error.textContent = '';
      slider.value = Math.min(Number(slider.max), kg);
      $('[data-weight-label]', root).textContent = number(kg) + ' kg';
      const inputLabel = number(kg) + ' kg of ' + material.label;
      $('[data-impact-context]', root).textContent = inputLabel;
      $('[data-impact-guidance]', root).textContent = material.publicNote;
      const hasFactor = Number.isFinite(material.co2eKgPerKg) || Array.isArray(material.co2eKgPerKgRange);
      $('.impact-results', root).classList.toggle('is-unmatched', !hasFactor);
      if (hasFactor) {
        carbon.textContent = rangeText(kg, material.co2eKgPerKg, material.co2eKgPerKgRange, 1);
        energy.textContent = rangeText(kg, material.energyEquivalentKwhPerKg, material.energyEquivalentKwhPerKgRange, 0);
        const tonnes = material.co2eKgPerKgRange ? material.co2eKgPerKgRange.map(v => number(kg * v / 1000, 3)).join('–') : number(kg * material.co2eKgPerKg / 1000, 3);
        $('[data-impact-story]', root).textContent = `Recycling this amount instead of landfilling is associated with an estimated ${tonnes} tonnes CO₂e of climate benefit in this model.`;
      } else {
        carbon.textContent = energy.textContent = '—';
        $('[data-impact-story]', root).textContent = 'A material-specific estimate is not available for this grade yet. Your chosen weight is shown alongside practical recycling guidance.';
      }
    };
    [materialInput, weightInput, unitInput].forEach(el => { el.addEventListener('input', render); el.addEventListener('change', render); });
    slider.addEventListener('input', () => { weightInput.value = Number(slider.value) / (unitInput.value === 'tonnes' ? 1000 : 1); render(); });
    $$('[data-weight]', root).forEach(button => button.addEventListener('click', () => {
      unitInput.value = 'kg'; weightInput.value = button.dataset.weight; render();
    }));
    render();
  });

  // A buying rate must be confirmed with the material pricing team.
  const materialPrice = $('#rebate-material'), agreedRate = $('#rebate-rate');
  if (materialPrice && agreedRate) materialPrice.addEventListener('change', () => {
    agreedRate.value = '0'; agreedRate.dispatchEvent(new Event('input', { bubbles: true }));
  });

  // One accessible lightbox serves event galleries and recognition photographs.
  const dialog = $('#event-photo-dialog');
  let lightboxPhotos = [], lightboxIndex = 0, returnFocus = null;
  const showLightboxPhoto = index => {
    if (!lightboxPhotos.length) return;
    lightboxIndex = (index + lightboxPhotos.length) % lightboxPhotos.length;
    const photo = lightboxPhotos[lightboxIndex];
    $('img', dialog).src = photo.src; $('img', dialog).alt = photo.caption;
    $('#event-photo-caption').textContent = photo.caption;
    $$('[data-lightbox]', dialog).forEach(button => { button.disabled = lightboxPhotos.length < 2; });
  };
  const openLightbox = (photos, index = 0, trigger = document.activeElement) => {
    if (!dialog || !photos.length) return;
    lightboxPhotos = photos; returnFocus = trigger; showLightboxPhoto(index);
    if (!dialog.open) dialog.showModal();
  };
  if (dialog) {
    $('.lightbox-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
      const control = event.target.closest('[data-lightbox]');
      if (control) showLightboxPhoto(lightboxIndex + (control.dataset.lightbox === 'next' ? 1 : -1));
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); showLightboxPhoto(lightboxIndex + (event.key === 'ArrowRight' ? 1 : -1)); }
    });
    dialog.addEventListener('close', () => { if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true }); });
    let startX = 0, startY = 0;
    $('img', dialog).addEventListener('pointerdown', event => { startX = event.clientX; startY = event.clientY; });
    $('img', dialog).addEventListener('pointerup', event => {
      const dx = event.clientX - startX, dy = event.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) showLightboxPhoto(lightboxIndex + (dx < 0 ? 1 : -1));
    });
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-static-photo]');
      if (!trigger) return;
      event.preventDefault();
      const viewport = trigger.closest('.loop-viewport');
      const originals = viewport ? $$('[data-static-photo]', viewport).filter(el => !el.closest('[data-loop-clone]')) : $$('[data-static-photo]').filter(el => !el.closest('[data-loop-clone]'));
      const photos = originals.map(el => ({ src: el.dataset.staticPhoto, caption: el.dataset.caption || $('img', el)?.alt || 'GreenKidSA activity' }));
      openLightbox(photos, Math.max(0, originals.findIndex(el => el.dataset.staticPhoto === trigger.dataset.staticPhoto)), trigger);
    });
  }
  $$('[data-activity]').forEach(card => {
    const activity = (window.GK_ACTIVITIES || []).find(g => g.id === card.dataset.activity);
    if (!activity?.photos.length) return;
    let index = 0;
    const photo = $('.activity-open img', card);
    const render = next => {
      index = (next + activity.photos.length) % activity.photos.length;
      photo.src = activity.photos[index].src; photo.alt = activity.photos[index].caption;
      $('[data-slide-caption]', card).textContent = activity.photos[index].caption;
    };
    $$('[data-slide]', card).forEach(button => {
      button.disabled = activity.photos.length === 1;
      button.addEventListener('click', () => render(index + Number(button.dataset.slide)));
    });
    $('.activity-open', card).addEventListener('click', event => openLightbox(activity.photos, index, event.currentTarget));
    let startX = 0, startY = 0, swiped = false;
    const surface = $('.activity-photo', card);
    surface.addEventListener('pointerdown', event => { startX = event.clientX; startY = event.clientY; swiped = false; });
    surface.addEventListener('pointerup', event => {
      const dx = event.clientX - startX, dy = event.clientY - startY;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { render(index + (dx < 0 ? 1 : -1)); swiped = true; }
    });
    surface.addEventListener('click', event => { if (swiped) { event.preventDefault(); event.stopPropagation(); swiped = false; } }, true);
  });

  // Looping strips use real scrolling: manual controls also work with reduced motion.
  $$('[data-loop]').forEach(viewport => {
    const track = $('.loop-track', viewport), originals = [...track.children];
    if (!originals.length) return;
    for (const item of originals) {
      const clone = item.cloneNode(true); clone.dataset.loopClone = ''; clone.setAttribute('aria-hidden', 'true');
      if (clone.matches('button,a')) clone.tabIndex = -1;
      $$('a,button', clone).forEach(el => el.tabIndex = -1); track.append(clone);
    }
    const firstClone = track.children[originals.length];
    const scope = viewport.closest('.all-gallery-content,.stakeholders-section') || viewport.parentElement;
    const pauseButton = $('[data-marquee-control="pause"]', scope);
    let userPaused = reduced, hovered = false, focused = false, visible = false, suspendedUntil = 0, last = 0, pixelRemainder = 0;
    const width = () => firstClone.offsetLeft - originals[0].offsetLeft;
    const normalize = () => {
      const length = width(); if (length <= 0) return;
      if (viewport.scrollLeft >= length) viewport.scrollLeft -= length;
      if (viewport.scrollLeft <= 0 && viewport.dataset.loop === 'right') viewport.scrollLeft += length;
    };
    requestAnimationFrame(() => { if (viewport.dataset.loop === 'right') viewport.scrollLeft = width(); });
    if (pauseButton && reduced) { pauseButton.textContent = 'Auto-scroll off'; pauseButton.setAttribute('aria-pressed', 'true'); }
    $$('[data-marquee-control]', scope).forEach(button => button.addEventListener('click', () => {
      if (button.dataset.marqueeControl === 'pause') {
        userPaused = !userPaused; button.setAttribute('aria-pressed', String(userPaused));
        button.textContent = userPaused ? 'Resume ' + (viewport.dataset.loop === 'right' ? 'logos' : 'gallery') : 'Pause ' + (viewport.dataset.loop === 'right' ? 'logos' : 'gallery');
      } else {
        suspendedUntil = performance.now() + 1800; normalize();
        viewport.scrollBy({ left: (button.dataset.marqueeControl === 'next' ? 1 : -1) * (originals[0].getBoundingClientRect().width + 18), behavior: reduced ? 'auto' : 'smooth' });
      }
    }));
    viewport.addEventListener('pointerenter', () => { hovered = true; });
    viewport.addEventListener('pointerleave', () => { hovered = false; });
    viewport.addEventListener('pointerdown', () => { suspendedUntil = performance.now() + 3500; });
    viewport.addEventListener('focusin', () => { focused = true; });
    viewport.addEventListener('focusout', event => { focused = viewport.contains(event.relatedTarget); });
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(viewport);
    const frame = now => {
      const dt = Math.min(60, now - (last || now)); last = now;
      const details = viewport.closest('details');
      if (visible && !document.hidden && (!details || details.open) && !userPaused && !hovered && !focused && now > suspendedUntil) {
        pixelRemainder += dt * .026;
        const pixels = Math.floor(pixelRemainder); pixelRemainder -= pixels;
        normalize(); viewport.scrollLeft += pixels * (viewport.dataset.loop === 'right' ? -1 : 1);
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  // The journey position is based on the same launch dates as the countdown.
  $$('[data-launch-section]').forEach(section => {
    const target = new Date(section.dataset.launchDate).getTime();
    const start = new Date(section.dataset.launchStart).getTime();
    const truck = $('#journey-truck', section), road = $('#journey-road', section);
    const two = value => String(value).padStart(2, '0');
    const update = () => {
      const now = Date.now(), remaining = Math.max(0, target - now), totalSeconds = Math.floor(remaining / 1000);
      $('[data-days]', section).textContent = String(Math.floor(totalSeconds / 86400));
      $('[data-hours]', section).textContent = two(Math.floor(totalSeconds / 3600) % 24);
      $('[data-minutes]', section).textContent = two(Math.floor(totalSeconds / 60) % 60);
      $('[data-seconds]', section).textContent = two(totalSeconds % 60);
      const progress = Math.min(1, Math.max(0, (now - start) / (target - start)));
      section.dataset.journeyProgress = progress.toFixed(6);
      $('[data-launch-progress]', section).style.width = progress * 100 + '%';
      if (truck && road && typeof road.getPointAtLength === 'function') {
        const point = road.getPointAtLength(road.getTotalLength() * (.135 + progress * .745));
        const scale = .82 - progress * .29;
        truck.setAttribute('transform', `translate(${point.x} ${point.y}) scale(${scale})`);
      }
      $('[data-launch-status]', section).textContent = remaining === 0 ? 'Our planned launch date has arrived. Store links will be shared once available.' : 'Counting down to our planned mobile launch.';
    };
    const button = $('[data-scene-pause]', section);
    if (reduced) { button.disabled = true; button.textContent = 'Reduced motion'; button.setAttribute('aria-pressed', 'true'); }
    button.addEventListener('click', () => {
      const paused = section.classList.toggle('is-paused'); button.setAttribute('aria-pressed', String(paused)); button.textContent = paused ? 'Resume animation' : 'Pause animation';
    });
    update(); setInterval(update, 1000);
  });
  $$('[data-process-pause]').forEach(button => {
    const scope = button.closest('.recovery-process');
    if (reduced) { button.disabled = true; button.textContent = 'Reduced motion'; }
    button.addEventListener('click', () => { const paused = scope.classList.toggle('is-paused'); button.setAttribute('aria-pressed', String(paused)); button.textContent = paused ? 'Resume animation' : 'Pause animation'; });
  });
})();
