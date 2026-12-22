document.addEventListener('DOMContentLoaded', () => {
  const map = AtlasCore.initMap('map-gis56', [42.8, 51.2], 5);

  // Визуализация береговой линии/батиметрии Каспия (Рис. 2) и сетки точек
  L.polygon([
    [46.8, 49.0], [46.5, 53.0], [44.2, 51.2], [41.5, 52.8],
    [37.2, 53.8], [37.5, 49.5], [42.5, 47.8], [45.2, 47.5]
  ], { color: '#1F6C9F', fillColor: '#60a5fa', fillOpacity: 0.35, weight: 2 }).addTo(map);

  const pins = [
    {
      id: 'caspian',
      name: 'Батиметрическая цифровая карта Каспия (Рис. 2)',
      coords: [41.5, 50.5],
      q: 'Какая организация указана в учебнике источником батиметрической цифровой карты Каспийского моря?',
      opts: [
        { v: 'ran', t: 'Официальный сайт Российской академии наук (РАН)' },
        { v: 'esri', t: 'Американская корпорация ESRI' }
      ],
      ans: 'ran'
    },
    {
      id: 'vector',
      name: 'Векторный контур Северного Каспия',
      coords: [45.7, 50.8],
      q: 'Что происходит с векторными линиями при увеличении масштаба на экране?',
      opts: [
        { v: 'keep', t: 'Не подвергаются изменениям (в отличие от растровых пикселей)' },
        { v: 'blur', t: 'Увеличиваются в размере, а четкость уменьшается' }
      ],
      ans: 'keep'
    },
    {
      id: 'grid',
      name: 'Опорная сеть на постоянных картах (Рис. 3)',
      coords: [43.65, 51.16],
      q: 'В какой геометрической форме указываются координаты опорных пунктов на постоянных цифровых картах?',
      opts: [
        { v: 'sq', t: 'Точным числом в виде квадрата или равностороннего треугольника' },
        { v: 'ov', t: 'Произвольными овалами и спиралями' }
      ],
      ans: 'sq'
    },
    {
      id: 'struct',
      name: 'Структурная карта рельефа (Мангыстау / Устюрт, Рис. 4)',
      coords: [43.9, 54.4],
      q: 'Вдоль каких линий передаются точки на структурных цифровых картах (Рис. 4)?',
      opts: [
        { v: 'horiz', t: 'Вдоль горизонтальных линий (по координатам крупных орографических единиц)' },
        { v: 'mag', t: 'Только вдоль железных дорог и магистралей' }
      ],
      ans: 'horiz'
    }
  ];

  pins.forEach(p => {
    const m = L.circleMarker(p.coords, {
      radius: 9,
      color: '#111111',
      fillColor: '#1F6C9F',
      fillOpacity: 0.88
    }).addTo(map);

    m.bindPopup(`
      <b>${p.name}</b><br>
      <p style="margin:6px 0; font-size:0.82rem;">${p.q}</p>
      <select id="gis56-map-${p.id}" class="select-box" style="margin:6px 0;">
        <option value="">Выберите ответ...</option>
        ${p.opts.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}
      </select>
      <button class="btn" style="width:100%" onclick="solveMap56('${p.id}', '${p.ans}')">Подтвердить</button>
    `);
  });
});

const solved56 = new Set();
function solveMap56(id, ans) {
  const val = document.getElementById(`gis56-map-${id}`)?.value;
  if (val === ans) {
    solved56.add(id);
    document.getElementById('map-count').innerText = `${solved56.size} / 4`;
    document.getElementById('map-notice').innerText = `Подтверждено объектов: ${solved56.size} из 4`;
    if (solved56.size === 4) {
      AtlasCore.setTaskScore('gis5_6', 'map', 20);
      AtlasCore.markDone('map-alert', 'Все 4 картографических кейса § 5–6 решены (+20 баллов).', true, 'card-map');
    }
  } else {
    alert('Ответ неверный. Проверьте стр. 26–30 параграфа 5–6.');
  }
}

// 1. Таблица 5 и 4 способа создания цифровых карт
function checkTable5() {
  const dim = document.getElementById('t5-dim').value === 'geod';
  const dig = document.getElementById('t5-dig').value === 'for';
  const sem = document.getElementById('t5-sem').value === 'prop';
  const str = document.getElementById('t5-str').value === 'rel';
  const gen = document.getElementById('t5-gen').value === 'nom';

  const checked = Array.from(document.querySelectorAll('.cr-chk:checked')).map(c => c.value);
  const valid = ['paper', 'photo', 'field', 'cam'];
  const waysOk = checked.length === 4 && valid.every(v => checked.includes(v));

  if (dim && dig && sem && str && gen && waysOk) {
    AtlasCore.setTaskScore('gis5_6', 'table5', 20);
    AtlasCore.markDone('table5-alert', 'Все 5 видов информации таблицы 5 и 4 способа создания цифровых карт верны (+20 баллов).', true, 'card-table5');
  } else {
    AtlasCore.markDone('table5-alert', 'Ошибка. Сверьте столбцы таблицы 5 и убедитесь, что выбраны ровно 4 способа создания карт (стр. 27).', false);
  }
}

// 2. Таблица 6, DTM, GML и САПР
function checkTable6() {
  const c1 = document.getElementById('t6-const').value === 'sq';
  const c2 = document.getElementById('t6-irreg').value === 'free';
  const c3 = document.getElementById('t6-struct').value === 'oro';

  const dtm = document.getElementById('t6-dtm').value.trim().toUpperCase() === 'DTM';
  const gml = document.getElementById('t6-gml').value.trim().toUpperCase() === 'GML';
  const sapr = document.getElementById('t6-sapr').value.trim().toUpperCase() === 'САПР';

  if (c1 && c2 && c3 && dtm && gml && sapr) {
    AtlasCore.setTaskScore('gis5_6', 'table6', 20);
    AtlasCore.markDone('table6-alert', 'Классификация таблицы 6, DTM, OGC GML и САПР подтверждены (+20 баллов).', true, 'card-table6');
  } else {
    AtlasCore.markDone('table6-alert', 'Ошибка. Проверьте таблицу 6 и аббревиатуры: DTM, GML и САПР.', false);
  }
}

// 3. Слои Рис. 5 и Растр vs Вектор
let layers5Chain = [];
function addLayer5(el) {
  if (el.classList.contains('active')) return;
  el.classList.add('active');
  layers5Chain.push(el.innerText);
  document.getElementById('layers5-console').innerText = layers5Chain.join(' ↑ ');
}
function resetLayers5() {
  layers5Chain = [];
  document.querySelectorAll('#layers5-pool .pill').forEach(p => p.classList.remove('active'));
  document.getElementById('layers5-console').innerText = '';
}
function checkRasterVector() {
  const correctLayers = [
    'Цифровые модели рельефа',
    'Гидрография',
    'Космическая и аэросьемка',
    'Тематические карты',
    'Прочие слои'
  ];
  const lOk = JSON.stringify(layers5Chain) === JSON.stringify(correctLayers);
  const rOk = document.getElementById('rv-raster').value === 'blur';
  const vOk = document.getElementById('rv-vector').value === 'db';

  if (lOk && rOk && vOk) {
    AtlasCore.setTaskScore('gis5_6', 'raster_vector', 20);
    AtlasCore.markDone('rv-alert', 'Последовательность слоев (Рис. 5) и различия растрового/векторного способов верны (+20 баллов).', true, 'card-raster-vector');
  } else {
    AtlasCore.markDone('rv-alert', 'Ошибка. Соберите слои снизу вверх по Рис. 5 (от «Цифровых моделей рельефа» до «Прочих слоев») и проверьте свойства растра/вектора.', false);
  }
}