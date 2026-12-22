document.addEventListener('DOMContentLoaded', () => {
  const map = AtlasCore.initMap('map-gis78', [45.0, 50.0], 2);

  // Отрисовка траектории видимости KazEOSat-1 (от Таймыра до севера Индии)
  L.polyline([[73.5, 95.0], [28.0, 77.0]], {
    color: '#1F6C9F',
    weight: 3,
    dashArray: '6, 6'
  }).addTo(map).bindPopup('<b>Радиус видимости KazEOSat-1</b><br>От полуострова Таймыр на севере Евразии до севера Индии.');

  const pins = [
    {
      id: 'kourou',
      name: 'Космодром Куру (Фр. Гвиана)',
      coords: [5.16, -52.68],
      q: 'Какие спутники были запущены отсюда для прогнозирования наводнений и лавин?',
      opts: [
        { v: 'kazeo', t: 'KazEOSat-1 и KazEOSat-2' },
        { v: 'landsat', t: 'LANDSAT (1972 г.)' }
      ],
      ans: 'kazeo'
    },
    {
      id: 'colorado',
      name: 'Колорадо, США',
      coords: [39.55, -105.78],
      q: 'Какая комплексная программа обработки космоснимков разработана здесь?',
      opts: [
        { v: 'erdas', t: 'ERDAS Imaging' },
        { v: 'geograf', t: 'ГеоГраф ГИС 2.0' }
      ],
      ans: 'erdas'
    },
    {
      id: 'astana',
      name: 'РГКП «Астанатопография» (Нур-Султан и Акмолинская обл.)',
      coords: [51.17, 71.45],
      q: 'Сколько опорных референц-станций создано здесь для обновления топографических карт?',
      opts: [
        { v: '3', t: 'Три опорные референц-станции' },
        { v: '14', t: 'Четырнадцать станций' }
      ],
      ans: '3'
    },
    {
      id: 'egnos',
      name: 'Европейский центр мониторинга',
      coords: [48.85, 2.35],
      q: 'Какой центр дистанционного мониторинга работает через геостационарные спутники в Европе?',
      opts: [
        { v: 'egnos', t: 'EGNOS' },
        { v: 'msas', t: 'MSAS' }
      ],
      ans: 'egnos'
    }
  ];

  pins.forEach(p => {
    const m = L.circleMarker(p.coords, {
      radius: 8,
      color: '#956400',
      fillColor: '#f59e0b',
      fillOpacity: 0.85
    }).addTo(map);

    m.bindPopup(`
      <b>${p.name}</b><br>
      <p style="margin:6px 0; font-size:0.82rem;">${p.q}</p>
      <select id="gis78-map-${p.id}" class="select-box" style="margin:6px 0;">
        <option value="">Выберите ответ...</option>
        ${p.opts.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}
      </select>
      <button class="btn" style="width:100%" onclick="solveMap78('${p.id}', '${p.ans}')">Подтвердить</button>
    `);
  });
});

const solved78 = new Set();
function solveMap78(id, ans) {
  const val = document.getElementById(`gis78-map-${id}`)?.value;
  if (val === ans) {
    solved78.add(id);
    document.getElementById('map-count').innerText = `${solved78.size} / 4`;
    document.getElementById('map-notice').innerText = `Объект подтвержден (${solved78.size} из 4)`;
    if (solved78.size === 4) {
      AtlasCore.setTaskScore('gis7_8', 'map', 20);
      AtlasCore.markDone('map-alert', 'Все 4 объекта космического мониторинга на карте подтверждены (+20 баллов).', true, 'card-map');
    }
  } else {
    alert('Ответ неверный. Сверьте локацию по стр. 32–36.');
  }
}

function checkMethods() {
  const t = document.getElementById('m-type').value === 'active';
  const b = document.getElementById('m-bands').value === 'ok';
  const m = document.getElementById('m-mode').value === 'ok';
  const l = document.getElementById('m-landsat').value.trim().toUpperCase();
  const lOk = l.includes('LANDSAT') && l.includes('1972');

  if (t && b && m && lOk) {
    AtlasCore.setTaskScore('gis7_8', 'methods', 20);
    AtlasCore.markDone('methods-alert', 'Методы зондирования, диапазоны, режимы съемки и LANDSAT (1972 г.) верны (+20 баллов).', true, 'card-methods');
  } else {
    AtlasCore.markDone('methods-alert', 'Ошибка. Проверьте активный метод, 4 диапазона, режимы съемки и спутник LANDSAT 1972.', false);
  }
}

function checkSatellites() {
  const mk = document.getElementById('s-maker').value === 'airbus';
  const sw = document.getElementById('s-swath2').value.replace(/\s+/g, '').toLowerCase();
  const d1 = document.getElementById('s-day1').value.trim();
  const d2 = document.getElementById('s-day2').value.trim();
  const rep = document.getElementById('s-rep').value.replace(/\s+/g, '').replace('–', '-');
  const orb = document.getElementById('s-orbits').value.trim();
  const port = document.getElementById('s-portal').value.trim();

  const ok = mk && (sw === '77x77' || sw === '77х77') && d1 === '220000' &&
             d2 === '1000000' && rep === '3-5' && orb === '14' && port === '2';

  if (ok) {
    AtlasCore.setTaskScore('gis7_8', 'satellites', 20);
    AtlasCore.markDone('sat-alert', 'Все технические характеристики таблицы 7 и орбиты верны (+20 баллов).', true, 'card-satellites');
  } else {
    AtlasCore.markDone('sat-alert', 'Ошибка в данных. Проверьте: Airbus, 77x77, 220000, 1000000, 3-5 дней, 14 оборотов, 2 раза в день.', false);
  }
}

function checkCentersAndKz() {
  const e = document.getElementById('c-egnos').value === 'eu';
  const w = document.getElementById('c-waas').value === 'na';
  const m = document.getElementById('c-msas').value === 'jp';
  const a = document.getElementById('c-aore').value === 'ok';

  const pills = document.querySelectorAll('#kz-regions-pills .pill');
  // Кызылординская (индекс 2) и Мангистауская (индекс 3) НЕ входят в договор (стр. 35)
  const regOk = !pills[0].classList.contains('active') &&
                !pills[1].classList.contains('active') &&
                pills[2].classList.contains('active') &&
                pills[3].classList.contains('active') &&
                !pills[4].classList.contains('active') &&
                !pills[5].classList.contains('active');

  if (e && w && m && a && regOk) {
    AtlasCore.setTaskScore('gis7_8', 'centers', 20);
    AtlasCore.markDone('centers-alert', 'Мировые центры мониторинга и перечень областей Казахстана определены точно (+20 баллов).', true, 'card-centers');
  } else {
    AtlasCore.markDone('centers-alert', 'Ошибка в центрах или в выборе областей (исключите Кызылординскую и Мангистаускую).', false);
  }
}