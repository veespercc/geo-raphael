document.addEventListener('DOMContentLoaded', () => {
  const map = AtlasCore.initMap('map-gis12', [47.2, 73.5], 5);

  // 1. ТОЧКА: г. Балхаш
  const ptMarker = L.circleMarker([46.84, 74.98], {
    radius: 9,
    color: '#9F2F2D',
    fillColor: '#ef4444',
    fillOpacity: 0.9
  }).addTo(map);
  ptMarker.bindPopup(`
    <b>Примитив 1: ТОЧКА (г. Балхаш)</b><br>
    <p style="margin:6px 0; font-size:0.82rem;">Для чего применяется «точка» в картографических данных БД ГИС?</p>
    <select id="gis12-map-point" class="select-box" style="margin:6px 0;">
      <option value="">Выберите ответ...</option>
      <option value="coords">Только для указания точного местоположения (широта, долгота) или отдельного конкретного места</option>
      <option value="area">Для обозначения площади озер и лесных массивов</option>
    </select>
    <button class="btn" style="width:100%" onclick="solveMap12('point', 'coords')">Подтвердить</button>
  `);

  // 2. ЛИНИЯ: маршрут Караганда — Балхаш — Алматы
  const lineLayer = L.polyline([
    [49.80, 73.10],
    [46.84, 74.98],
    [43.24, 76.89]
  ], { color: '#956400', weight: 5 }).addTo(map);
  lineLayer.bindPopup(`
    <b>Примитив 2: ЛИНИЯ (дорога/трубопровод)</b><br>
    <p style="margin:6px 0; font-size:0.82rem;">Каким размером характеризуется «линия» и какие объекты к ней относятся (стр. 48)?</p>
    <select id="gis12-map-line" class="select-box" style="margin:6px 0;">
      <option value="">Выберите ответ...</option>
      <option value="len">Только размером длины (дороги, трубопроводы, границы)</option>
      <option value="two">Двумя размерами — длиной и шириной</option>
    </select>
    <button class="btn" style="width:100%" onclick="solveMap12('line', 'len')">Подтвердить</button>
  `);

  // 3. ПОЛИГОН: контур озера Балхаш
  const polyLayer = L.polygon([
    [45.35, 73.50],
    [46.75, 74.60],
    [46.70, 78.80],
    [45.95, 78.90],
    [45.10, 74.20]
  ], { color: '#1F6C9F', fillColor: '#60a5fa', fillOpacity: 0.45 }).addTo(map);
  polyLayer.bindPopup(`
    <b>Примитив 3: ПОЛИГОН (оз. Балхаш)</b><br>
    <p style="margin:6px 0; font-size:0.82rem;">Какими размерами обладает полигон в базе данных ГИС?</p>
    <select id="gis12-map-poly" class="select-box" style="margin:6px 0;">
      <option value="">Выберите ответ...</option>
      <option value="two">Двумя размерами (длиной и шириной) — замкнутые районы (озеро, лес, почвы)</option>
      <option value="zero">Не имеет ни длины, ни ширины</option>
    </select>
    <button class="btn" style="width:100%" onclick="solveMap12('poly', 'two')">Подтвердить</button>
  `);

  // 4. УЗЕЛ СУБД: Распространяемая база данных (Нур-Султан — Караганда)
  const dbMarker = L.circleMarker([51.17, 71.45], {
    radius: 9,
    color: '#346538',
    fillColor: '#10b981',
    fillOpacity: 0.9
  }).addTo(map);
  dbMarker.bindPopup(`
    <b>Сетевой узел БД (Нур-Султан)</b><br>
    <p style="margin:6px 0; font-size:0.82rem;">Как называется БД, данные которой собраны на компьютерах в нескольких городах и передаются через СУБД?</p>
    <select id="gis12-map-db" class="select-box" style="margin:6px 0;">
      <option value="">Выберите ответ...</option>
      <option value="dist">Распространяемая база данных</option>
      <option value="local">Одиночная таблица координат</option>
    </select>
    <button class="btn" style="width:100%" onclick="solveMap12('db', 'dist')">Подтвердить</button>
  `);
});

const solved12 = new Set();
function solveMap12(id, ans) {
  const val = document.getElementById(`gis12-map-${id}`)?.value;
  if (val === ans) {
    solved12.add(id);
    document.getElementById('map-count').innerText = `${solved12.size} / 4`;
    document.getElementById('map-notice').innerText = `Подтверждено объектов: ${solved12.size} из 4`;
    if (solved12.size === 4) {
      AtlasCore.setTaskScore('gis12', 'map', 20);
      AtlasCore.markDone('map-alert', 'Все 3 векторных примитива (точка, линия, полигон) и распространяемая БД подтверждены (+20 баллов).', true, 'card-map');
    }
  } else {
    alert('Ответ неверный. Проверьте определения на стр. 47–48.');
  }
}

// 1. Базовые карты и госстандарт
function checkBaseMaps() {
  const checked = Array.from(document.querySelectorAll('.bm-chk:checked')).map(c => c.value);
  const valid = ['adm', 'topo', 'cad', 'photo', 'land', 'use'];
  const bmOk = checked.length === 6 && valid.every(v => checked.includes(v));
  const origOk = document.getElementById('bm-origin').value === 'ok';
  const codeOk = document.getElementById('bm-codes').value === 'std';

  if (bmOk && origOk && codeOk) {
    AtlasCore.setTaskScore('gis12', 'base_maps', 20);
    AtlasCore.markDone('bm-alert', 'Все 6 видов базовых карт, формирование ресурсной ГИС и коды госстандарта верны (+20 баллов).', true, 'card-base-maps');
  } else {
    AtlasCore.markDone('bm-alert', 'Ошибка. Отметьте ровно 6 базовых карт со стр. 47 (исключив звездное небо и узлы ПК) и выберите верные положения.', false);
  }
}

// 2. Атрибутивные данные и 3 характеристики объектов
function checkDataTypes() {
  const etim = document.getElementById('dt-etim').value === 'ok';
  const sp = document.getElementById('dt-space').value === 'acc';
  const tm = document.getElementById('dt-time').value === 'timely';
  const th = document.getElementById('dt-them').value === 'full';

  if (etim && sp && tm && th) {
    AtlasCore.setTaskScore('gis12', 'data_types', 20);
    AtlasCore.markDone('dt-alert', 'Этимология атрибутивных (семантических) данных и требования ко всем 3 характеристикам верны (+20 баллов).', true, 'card-data-types');
  } else {
    AtlasCore.markDone('dt-alert', 'Ошибка. Сверьте главные требования для пространственной (точность), временной (своевременность) и тематической (полноценность) характеристик.', false);
  }
}

// 3. Модели и СУБД
function checkModels() {
  const topo = document.getElementById('m-topo').value === '2d';
  const d3 = document.getElementById('m-3d').value === 'relief';
  const subd = document.getElementById('m-subd').value.trim().toLowerCase();
  const subdOk = subd.includes('систем') && subd.includes('управлен') && subd.includes('баз');
  const res = document.getElementById('m-res').value === 'ok';

  if (topo && d3 && subdOk && res) {
    AtlasCore.setTaskScore('gis12', 'models', 20);
    AtlasCore.markDone('models-alert', 'Двухмерные/трехмерные модели, расшифровка СУБД и назначение ресурсных ГИС подтверждены (+20 баллов).', true, 'card-models');
  } else {
    AtlasCore.markDone('models-alert', 'Ошибка. Проверьте размерность топографических карт (двухмерные) и полную расшифровку СУБД («система управления базами данных»).', false);
  }
}