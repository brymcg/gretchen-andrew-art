(() => {
  const root = document.querySelector('[data-exhibition-map]');
  if (!root) return;
  const cities = JSON.parse(root.querySelector('#exhibition-map-data').textContent);
  const svg = root.querySelector('.ex-map-canvas svg');
  const markers = [...root.querySelectorAll('.ex-map-marker')];
  const regionButtons = [...root.querySelectorAll('[data-map-region]')];
  let activeRegion = 'World';

  function recordLabel(records) {
    const programs = records.filter(record => record.kind === 'Education program').length;
    const exhibitions = records.length - programs;
    const labels = [];
    if (exhibitions) labels.push(`${exhibitions} exhibition${exhibitions === 1 ? '' : 's'}`);
    if (programs) labels.push(`${programs} education program${programs === 1 ? '' : 's'}`);
    return labels.join(' · ');
  }

  function boundsFor(region) {
    if (region === 'World') return [0, 0, 1440, 600];
    const points = cities.filter(city => city.region === region);
    const xs = points.map(city => city.x), ys = points.map(city => city.y);
    const width = Math.max(240, Math.max(...xs) - Math.min(...xs) + 110,
      (Math.max(...ys) - Math.min(...ys) + 65) * 2.4);
    const height = width / 2.4;
    return [(Math.max(...xs) + Math.min(...xs) - width) / 2,
      (Math.max(...ys) + Math.min(...ys) - height) / 2, width, height];
  }

  function setRegion(region) {
    activeRegion = region;
    const [x, y, width, height] = boundsFor(region);
    svg.setAttribute('viewBox', [x, y, width, height].join(' '));
    for (const marker of markers) {
      const city = cities.find(item => item.id === marker.dataset.mapCity);
      const left = (city.x - x) / width * 100;
      const top = (city.y - y) / height * 100;
      marker.style.left = `${left}%`;
      marker.style.top = `${top}%`;
      marker.hidden = left < 0 || left > 100 || top < 0 || top > 100;
    }
    for (const button of regionButtons) {
      button.setAttribute('aria-pressed', String(button.dataset.mapRegion === region));
    }
  }

  function setCity(id) {
    const city = cities.find(item => item.id === id);
    if (!city) return;
    if (activeRegion !== city.region) setRegion(city.region);
    root.querySelector('#ex-map-city-title').textContent = city.name;
    root.querySelector('[data-map-meta]').textContent = `${city.location_note || city.country} · ${recordLabel(city.exhibitions)}`;
    const list = root.querySelector('[data-map-records]');
    list.replaceChildren();
    for (const record of city.exhibitions) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = record.url || `/exhibitions/${record.slug}/`;
      const year = document.createElement('span');
      year.className = 'ex-map-record-year';
      year.textContent = record.year;
      const copy = document.createElement('span');
      const title = document.createElement('strong');
      title.textContent = record.title;
      const venue = document.createElement('small');
      venue.textContent = record.venue;
      copy.append(title, venue);
      link.append(year, copy);
      item.append(link);
      list.append(item);
    }
    list.scrollTop = 0;
    for (const button of root.querySelectorAll('[data-map-city]')) {
      const selected = button.dataset.mapCity === id;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-selected', selected);
    }
    root.querySelector('.ex-map-status').textContent = `${city.name}: ${recordLabel(city.exhibitions)} shown.`;
  }

  root.addEventListener('click', event => {
    const city = event.target.closest('[data-map-city]');
    if (city) setCity(city.dataset.mapCity);
    const region = event.target.closest('[data-map-region]');
    if (region) setRegion(region.dataset.mapRegion);
  });
})();
