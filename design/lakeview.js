/* lakeview-js:start v1
   Address search, "use my location", share and the small message at the bottom.
   The same on every app. Source of truth:
   github.com/caseyhudetz/lab-template/blob/main/design/lakeview.js
   Do not edit this copy. Change the source, then run design/sync.mjs.

   lvPage({ covers(lat, lng), outside, pick(label, lat, lng) }) expects the ids
   find, q, here, sugg, say, share and toast on the page. Addresses come from
   Cook County's public address points, so every match has an exact spot. */
function lvPage(o) {
  const $ = (id) => document.getElementById(id);
  const q = $('q'), sugg = $('sugg');
  const say = (t) => { $('say').textContent = t || ''; };
  let toastTimer, typeTimer, found = [];
  const toast = (t) => { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.hidden = true; }, 2600); };
  const close = () => { sugg.hidden = true; sugg.textContent = ''; };
  const WORDS = { NORTH: 'N', SOUTH: 'S', EAST: 'E', WEST: 'W', STREET: 'ST', AVENUE: 'AVE', AV: 'AVE', PLACE: 'PL', ROAD: 'RD', COURT: 'CT', TERRACE: 'TER', DRIVE: 'DR', PARKWAY: 'PKWY', BOULEVARD: 'BLVD', LANE: 'LN' };
  const TYPES = ['ST', 'AVE', 'PL', 'RD', 'CT', 'TER', 'DR', 'PKWY', 'BLVD', 'LN'];

  function parse(text) {
    const w = text.toUpperCase().split(',')[0].replace(/[^A-Z0-9 ]/g, ' ').trim().split(/\s+/).map((x) => WORDS[x] || x);
    if (!/^\d{1,5}$/.test(w[0] || '')) return null;
    const number = +w.shift();
    const dir = /^[NSEW]$/.test(w[0] || '') ? w.shift() : '';
    const type = w.length > 1 && TYPES.includes(w[w.length - 1]) ? w.pop() : '';
    const street = w.join(' ');
    return street.length < 2 ? null : { number, dir, type, street };
  }
  async function county(where, limit) {
    const u = new URL('https://datacatalog.cookcountyil.gov/resource/78yw-iddh.json');
    u.search = new URLSearchParams({ $select: 'add_number,cmpaddabrv,lat,long', $where: where, $limit: limit });
    const r = await fetch(u);
    if (!r.ok) throw new Error('addresses ' + r.status);
    return r.json();
  }
  async function lookup(text) {
    const p = parse(text);
    if (!p) return [];
    const street = `inc_muni='Chicago' AND starts_with(st_name,'${p.street}')` + (p.dir ? ` AND lst_predir='${p.dir}'` : '') + (p.type ? ` AND lst_type='${p.type}'` : '');
    let rows = await county(`${street} AND add_number='${p.number}'`, 40);
    if (!rows.length) {
      const near = [];
      for (let n = Math.max(1, p.number - 40); n <= p.number + 40; n++) near.push(`'${n}'`);
      rows = await county(`${street} AND add_number in(${near.join(',')})`, 200);
    }
    const seen = new Set();
    return rows.filter((r) => r.lat && r.long && !seen.has(r.cmpaddabrv) && seen.add(r.cmpaddabrv))
      .map((r) => ({ label: r.cmpaddabrv.toLowerCase().replace(/(^|\s)([a-z])/g, (m) => m.toUpperCase()), lat: +r.lat, lng: +r.long, off: Math.abs(+r.add_number - p.number) }))
      .sort((a, b) => a.off - b.off);
  }
  function choose(a) { q.value = a.label; close(); say(''); q.blur(); o.pick(a.label, a.lat, a.lng); }
  async function search(go) {
    const text = q.value.trim();
    found = [];
    if (text.length < 3) { close(); say(''); return; }
    if (!/^\d/.test(text)) { close(); say('Start with the street number, like 3300 N Broadway.'); return; }
    if (!parse(text)) { close(); say(''); return; }
    try {
      const all = await lookup(text);
      if (q.value.trim() !== text) return;
      found = all.filter((a) => o.covers(a.lat, a.lng)).slice(0, 5);
      if (!found.length) { close(); say(all.length ? o.outside : 'No address like that in Chicago. Check the number and street.'); return; }
      say('');
      if (go) { choose(found[0]); return; }
      sugg.textContent = '';
      found.forEach((a) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = a.label; b.onclick = () => choose(a); sugg.appendChild(b); });
      sugg.hidden = false;
    } catch (e) { if (q.value.trim() === text) { close(); say('Address search is not answering. Try "use my location", or zoom in on the map.'); } }
  }
  q.addEventListener('input', () => { clearTimeout(typeTimer); typeTimer = setTimeout(search, 250); });
  $('find').addEventListener('submit', (e) => { e.preventDefault(); clearTimeout(typeTimer); if (found.length && !sugg.hidden) choose(found[0]); else search(true); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#find')) close(); });
  $('here').onclick = () => {
    close();
    if (!navigator.geolocation) { say('This browser cannot share your location. Type your address instead.'); return; }
    say('Finding you...');
    navigator.geolocation.getCurrentPosition((p) => {
      const { latitude, longitude } = p.coords;
      if (!o.covers(latitude, longitude)) { say(o.outside); return; }
      say(''); q.value = ''; o.pick('Where you are', latitude, longitude);
    }, () => say('Your location is not available. Type your address instead.'), { timeout: 10000, maximumAge: 60000 });
  };
  $('share').onclick = async () => {
    const d = { title: document.title, url: location.origin + location.pathname };
    try { if (navigator.share) { await navigator.share(d); return; } await navigator.clipboard.writeText(d.url); toast('Link copied'); }
    catch (e) { if (e.name !== 'AbortError') toast('Could not share. Copy the address from your browser.'); }
  };
  return { say, toast, clear() { q.value = ''; say(''); close(); } };
}
/* A map that starts at full size lets the page scroll past it. Two fingers always
   belong to the map, or the browser takes over in the middle of a pinch. */
function lvPinch(el) {
  const hold = (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); };
  el.addEventListener('touchstart', hold, { passive: false });
  el.addEventListener('touchmove', hold, { passive: false });
}
/* lakeview-js:end */
