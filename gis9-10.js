let gisMap910;
const gisLayers = {};

document.addEventListener('DOMContentLoaded', () => {
  gisMap910 = AtlasCore.initMap('map-gis910', [45.0, 20.0], 2);

  // Демонстрационные слои (реализация концепции многослойности § 9-10)
  gisLayers.hydro = L.polygon([
    [45.5, 73.5], [46.8, 75.5], [46.2, 78.8], [45.1, 76.0]
  ], { color: '#1F6C9F', fillColor: '#60a5fa', fillOpacity: 0.45 }).addTo(gisMap910)
    .bindPopup('<b>Слой: Водный объект</b><br>Полигональный тематический слой поверх опорной карты.');

  gisLayers.line = L.polyline([
    [43.24, 76.89], [49.80, 73.10], [51.17, 71.45]
  ], { color: '#346538', weight: 3 }).addTo(gisMap910)
    .bindPopup('<b>Линейный слой</b><br>Транспортный маршрут поверх опорного слоя.');

  gisLayers.buffer = L.circle([51.17, 71.45], {
    radius: 180000,
    color: '#956400',
    fillColor: '#f59e0b',
    fillOpacity: 0.15,
    dashArray: '4, 4'
  }).addTo(gisMap910)
    .bindPopup('<b>Буферная зона (функция Map Info Professional)</b><br>Расчетная зона вокруг объекта.');

  const pins = [
    {
      id: 'ran',
      name: 'Москва (Институт географии РАН)',
      coords: [55.75, 37.62],
      q: 'Какая ГИС-программа разработана Центром геоинформационных исследований ИГ РАН?',
      opts: [
        { v: 'geograf', t: 'ГеоГраф ГИС' },
        { v: 'arcgis', t: 'ArcGIS' }
      ],
      ans: 'geograf'
    },
    {
      id: 'mapinfo',
      name: 'США (Map Info Corp)',
      coords: [42.73, -73.69],
      q: 'Какую геометрическую функцию выполняет программа Map Info Professional?',
      opts: [
        { v: 'geom', t: 'Расчет площади, длины, объема, периметра и создание буферной зоны' },
        { v: 'photo', t: 'Только ретушь портретных фотографий' }
      ],
      ans: 'geom'
    },
    {
      id: 'esri',
      name: 'США, Редландс (ESRI)',
      coords: [34.05, -117.18],
      q: 'Какой программный продукт компании ESRI создает карты от земельного участка до всемирных карт?',
      opts: [
        { v: 'arcgis', t: 'ArcGIS' },
        { v: 'corel', t: 'Corel Photo-Paint' }
      ],
      ans: 'arcgis'
    },
    {
      id: 'kz_layer',
      name: 'Полигон многослойного анализа (Казахстан)',
      coords: [48.0, 68.0],
      q: 'Что является главным инструментом информатизации общества согласно выводу § 9–10?',
      opts: [
        { v: 'gis', t: 'ГИС-технологии' },
        { v: 'paper', t: 'Бумажные картограммы без баз данных' }
      ],
      ans: 'gis'
    }
  ];

  pins.forEach(p => {
    const m = L.circleMarker(p.coords, {
      radius: 8,
      color: '#111111',
      fillColor: '#1F6C9F',
      fillOpacity: 0.85
    }).addTo(gisMap910);

    m.bindPopup(`
      <b>${p.name}</b><br>
      <p style="margin:6px 0; font-size:0.82rem;">${p.q}</p>
      <select id="gis910-map-${p.id}" class="select-box" style="margin:6px 0;">
        <option value="">Выберите ответ...</option>
        ${p.opts.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}
      </select>
      <button class="btn" style="width:100%" onclick="solveMap910('${p.id}', '${p.ans}')">Подтвердить</button>
    `);
  });
});

function toggleLayer(key, pillEl) {
  pillEl.classList.toggle('active');
  const layer = gisLayers[key];
  if (!layer) return;
  if (gisMap910.hasLayer(layer)) {
    gisMap910.removeLayer(layer);
  } else {
    gisMap910.addLayer(layer);
  }
}

const solved910 = new Set();
function solveMap910(id, ans) {
  const val = document.getElementById(`gis910-map-${id}`)?.value;
  if (val === ans) {
    solved910.add(id);
    document.getElementById('map-count').innerText = `${solved910.size} / 4`;
    document.getElementById('map-notice').innerText = `Подтверждено маркеров: ${solved910.size} из 4`;
    if (solved910.size === 4) {
      AtlasCore.setTaskScore('gis9_10', 'map', 20);
      AtlasCore.markDone('map-alert', 'Все 4 картографических кейса § 9–10 решены (+20 баллов).', true, 'card-map');
    }
  } else {
    alert('Ответ неверный. Проверьте сведения о разработчиках и концепции ГИС.');
  }
}

function checkLayersAndFuncs() {
  const checked = Array.from(document.querySelectorAll('.fn-chk:checked')).map(c => c.value);
  const valid = ['in', 'save', 'an', 'pres'];
  const fnOk = checked.length === 4 && valid.every(v => checked.includes(v));
  const baseOk = document.getElementById('l-base').value === 'pos';
  const glossOk = document.getElementById('l-gloss').value === 'ok';

  if (fnOk && baseOk && glossOk) {
    AtlasCore.setTaskScore('gis9_10', 'layers', 20);
    AtlasCore.markDone('layers-alert', 'Концепция слоев, 4 функции и определения глоссария верны (+20 баллов).', true, 'card-layers');
  } else {
    AtlasCore.markDone('layers-alert', 'Ошибка. Выберите только 4 функции ГИС, назначение опорного слоя и точное определение.', false);
  }
}

function checkGeografAndMapInfo() {
  const o1 = document.getElementById('g-obj1').value === 'layers';
  const o2 = document.getElementById('g-obj2').value === 'layouts';
  const o3 = document.getElementById('g-obj3').value === 'manip';
  const dec = document.getElementById('g-decade').value === '90';
  const sql = document.getElementById('mi-sql').value.trim().toUpperCase() === 'SQL';

  if (o1 && o2 && o3 && dec && sql) {
    AtlasCore.setTaskScore('gis9_10', 'geograf', 20);
    AtlasCore.markDone('geograf-alert', 'Все 3 объекта ГеоГраф ГИС, время создания и SQL в Map Info верны (+20 баллов).', true, 'card-geograf');
  } else {
    AtlasCore.markDone('geograf-alert', 'Проверьте порядок 3 объектов ГеоГраф ГИС, 90-е гг. XX в. и аббревиатуру SQL.', false);
  }
}

function checkTable8() {
  const ai = document.getElementById('t8-ai').value === 'vec_col';
  const cd = document.getElementById('t8-cd').value === 'vec_tpl';
  const fh = document.getElementById('t8-fh').value === '3d';
  const ps = document.getElementById('t8-ps').value === 'both';
  const cp = document.getElementById('t8-cp').value === 'rast';
  const arc = document.getElementById('t8-arc').value === 'esri';

  if (ai && cd && fh && ps && cp && arc) {
    AtlasCore.setTaskScore('gis9_10', 'table8', 20);
    AtlasCore.markDone('table8-alert', 'Все графические пакеты таблицы 8 и ArcGIS сопоставлены верно (+20 баллов).', true, 'card-table8');
  } else {
    AtlasCore.markDone('table8-alert', 'Ошибка в таблице 8. Сверьте векторные, растровые и 3D-редакторы.', false);
  }
}