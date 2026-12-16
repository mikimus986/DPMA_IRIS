let data = {};
const $ = (selector) => document.querySelector(selector);

async function loadJson(file) {
  const url = `./data/${file}.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Soubor ${url} nebyl nalezen (HTTP ${response.status}). Nahraj do GitHubu také celou složku data/.`);
  }
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Soubor ${url} neobsahuje platný JSON. Server místo něj pravděpodobně vrací HTML stránku.`);
  }
}

async function load() {
  for (const file of ['lines', 'stops', 'timetables', 'vehicle_blocks']) {
    data[file] = await loadJson(file);
  }
  render();
  renderMap();
  clock();
  setInterval(clock, 1000);

  const mapImage = document.querySelector('.mapwrap img');
  mapImage.addEventListener('error', () => {
    showError('Nepodařilo se načíst assets/map.webp. Zkontroluj, zda je nahraná celá složka assets/.');
  });
}

function showError(message) {
  let box = $('#loadError');
  if (!box) {
    box = document.createElement('p');
    box.id = 'loadError';
    box.style.cssText = 'color:#c62828;background:#fff0f0;padding:12px;border-radius:8px;overflow-wrap:anywhere';
    document.querySelector('main').appendChild(box);
  }
  box.textContent = message;
}

function clock() {
  $('#clock').textContent = new Date().toLocaleTimeString('cs-CZ');
}

document.querySelectorAll('nav button').forEach(button => {
  button.onclick = () => {
    document.querySelectorAll('nav button').forEach(item => item.classList.toggle('active', item === button));
    document.querySelectorAll('.view').forEach(view => view.classList.add('hidden'));
    $('#' + button.dataset.view + 'View').classList.remove('hidden');
  };
});

function render() {
  renderTable();
  renderFleet();
}

function renderMap() {
  const layer = $('#stopMarkers');
  layer.innerHTML = '';
  for (const stop of Object.values(data.stops)) {
    if (!stop.position) continue;
    const marker = document.createElement('button');
    marker.className = 'stop-marker';
    marker.style.left = stop.position.x + '%';
    marker.style.top = stop.position.y + '%';
    marker.title = stop.name;
    marker.setAttribute('aria-label', 'Zastávka ' + stop.name);
    marker.onclick = () => showStop(stop);
    layer.appendChild(marker);
  }
}

function showStop(stop) {
  const lines = stop.lines.map(number => `<span class="line${number}">linka ${number}</span>`).join(', ');
  $('#stopInfo').innerHTML = `<strong>${stop.name}</strong><br>Obsluhují: ${lines}`;
}

function fmt(minutes) {
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function renderTable() {
  const day = $('#day2').value;
  const line = $('#lineSelect').value;
  const departures = data.timetables[day].departures[line];
  let html = `<h2 class="line${line}">Linka ${line} · ${data.lines[line].origin} – ${data.lines[line].destination}</h2>
  <div class="table-scroll"><table class="triptable"><thead><tr><th>Odjezd z konečné</th><th>Příjezd Rozvodna</th><th>Příjezd protější konečná</th></tr></thead><tbody>`;
  for (const departure of departures) {
    const [hour, minute] = departure.split(':').map(Number);
    const total = hour * 60 + minute;
    html += `<tr><td>${departure}</td><td>${fmt(total + 6)}</td><td>${fmt(total + 12)}</td></tr>`;
  }
  $('#timetable').innerHTML = html + '</tbody></table></div>';
}

function renderFleet() {
  const day = $('#day').value;
  const block = data.vehicle_blocks[day];
  $('#fleet').innerHTML = `<h2>Vozový park · ${block.vehicleCount} vozidel</h2>` +
    block.blocks.slice(0, 100).map(item =>
      `<div class="vehicle"><strong>${item.vehicle}</strong> · <span class="line${item.line}">linka ${item.line}</span><br>
      ${item.departure} ${item.origin} → ${item.arrival} ${item.destination}<br>
      <small>Další možný odjezd z konečné: ${item.nextAvailable}</small></div>`
    ).join('') +
    (block.blocks.length > 100 ? '<p>Zobrazeno prvních 100 jízd; kompletní seznam je v data/vehicle_blocks.json.</p>' : '');
}

$('#day').onchange = renderFleet;
$('#day2').onchange = renderTable;
$('#lineSelect').onchange = renderTable;
$('#nowBtn').onclick = () => $('#simTime').value = new Date().toTimeString().slice(0, 5);

load().catch(error => {
  showError('Chyba načítání dat: ' + error.message);
  console.error(error);
});
