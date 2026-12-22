document.addEventListener('DOMContentLoaded', () => {
  const map = AtlasCore.initMap('map-gis11', [48.2, 68.5], 5);

  const pins = [
    {
      id: 'altai',
      name: 'Рудный Алтай (ВКО)',
      coords: [49.95, 82.61],
      q: 'Какой уровень пространственного распространения проблем в таблице 9 иллюстрирует Рудный Алтай?',
      opts: [
        { v: 'global', t: 'Глобальные (территориальный природно-хозяйственный комплекс)' },
        { v: 'local', t: 'Местные (единичный источник загрязнения)' }
      ],
      ans: 'global'
    },
    {
      id: 'almaty',
      name: 'Алматы (IT-университеты)',
      coords: [43.24, 76.89],
      q: 'К какому направлению программы «Цифровой Казахстан» относится подготовка IT-специалистов в Алматы и Нур-Султане?',
      opts: [
        { v: '4th', t: 'Четвертое направление (подготовка IT-специалистов)' },
        { v: '1st', t: 'Первое направление (транзитный потенциал)' }
      ],
      ans: '4th'
    },
    {
      id: 'astana',
      name: 'Нур-Султан',
      coords: [51.17, 71.45],
      q: 'Какая задача 3-го направления «Цифрового Казахстана» связана с деятельностью в столице?',
      opts: [
        { v: 'gov', t: 'Повышение качества работы государственных органов' },
        { v: 'mining', t: 'Открытая добыча угля в центре города' }
      ],
      ans: 'gov'
    },
    {
      id: 'agro',
      name: 'Сельскохозяйственные земли Казахстана',
      coords: [52.1, 66.8],
      q: 'Какая программа по учебнику (стр. 45) определяет собственника земли и сколько времени она не используется?',
      opts: [
        { v: 'oracle', t: 'Oracle' },
        { v: 'photoshop', t: 'Adobe Photoshop' }
      ],
      ans: 'oracle'
    }
  ];

  pins.forEach(p => {
    const m = L.circleMarker(p.coords, {
      radius: 8,
      color: '#346538',
      fillColor: '#10b981',
      fillOpacity: 0.85
    }).addTo(map);

    m.bindPopup(`
      <b>${p.name}</b><br>
      <p style="margin:6px 0; font-size:0.82rem;">${p.q}</p>
      <select id="gis11-map-${p.id}" class="select-box" style="margin:6px 0;">
        <option value="">Выберите ответ...</option>
        ${p.opts.map(o => `<option value="${o.v}">${o.t}</option>`).join('')}
      </select>
      <button class="btn" style="width:100%" onclick="solveMap11('${p.id}', '${p.ans}')">Подтвердить</button>
    `);
  });
});

const solved11 = new Set();
function solveMap11(id, ans) {
  const val = document.getElementById(`gis11-map-${id}`)?.value;
  if (val === ans) {
    solved11.add(id);
    document.getElementById('map-count').innerText = `${solved11.size} / 4`;
    document.getElementById('map-notice').innerText = `Подтверждено объектов: ${solved11.size} из 4`;
    if (solved11.size === 4) {
      AtlasCore.setTaskScore('gis11', 'map', 20);
      AtlasCore.markDone('map-alert', 'Все 4 региональных кейса ГИС в Казахстане решены (+20 баллов).', true, 'card-map');
    }
  } else {
    alert('Ответ неверный. Проверьте стр. 43–45 параграфа 11.');
  }
}

// 1. 6 наук и 5 шагов основы ГИС
let basisChain = [];
function addBasisStep(el) {
  if (el.classList.contains('active')) return;
  el.classList.add('active');
  basisChain.push(el.innerText);
  document.getElementById('basis-console').innerText = basisChain.join(' → ');
}
function resetBasis() {
  basisChain = [];
  document.querySelectorAll('#basis-pool .pill').forEach(p => p.classList.remove('active'));
  document.getElementById('basis-console').innerText = '';
}
function checkSciencesAndBasis() {
  const pills = document.querySelectorAll('#sciences-pills .pill');
  // Индексы 0,1,3,4,5,6 — верные науки; 2 (Астрономия) и 7 (Психология) — лишние
  const sciOk = pills[0].classList.contains('active') &&
                pills[1].classList.contains('active') &&
                !pills[2].classList.contains('active') &&
                pills[3].classList.contains('active') &&
                pills[4].classList.contains('active') &&
                pills[5].classList.contains('active') &&
                pills[6].classList.contains('active') &&
                !pills[7].classList.contains('active');

  const correctBasis = ['Наблюдение', 'Измерение', 'Описание', 'Разъяснение', 'Предоставление решения'];
  const basisOk = JSON.stringify(basisChain) === JSON.stringify(correctBasis);

  if (sciOk && basisOk) {
    AtlasCore.setTaskScore('gis11', 'sciences', 20);
    AtlasCore.markDone('sciences-alert', 'Все 6 наук схемы 11 и 5 действий основы ГИС собраны точно (+20 баллов).', true, 'card-sciences');
  } else {
    AtlasCore.markDone('sciences-alert', 'Ошибка. Проверьте 6 наук на схеме 11 и точный порядок: Наблюдение → Измерение → Описание → Разъяснение → Предоставление решения.', false);
  }
}

// 2. Таблица 9, отрасли и Oracle
function checkTable9() {
  const s = document.getElementById('t9-scale').value === 'global';
  const t = document.getElementById('t9-time').value === 'emerg';
  const o = document.getElementById('t9-oracle').value === '2nd';
  const sec = document.getElementById('t9-sector').value === 'tel';
  const m = document.getElementById('t9-main').value === 'speed';

  if (s && t && o && sec && m) {
    AtlasCore.setTaskScore('gis11', 'table9', 20);
    AtlasCore.markDone('table9-alert', 'Классификация проблем, отрасль телекоммуникаций и главная функция верны (+20 баллов).', true, 'card-table9');
  } else {
    AtlasCore.markDone('table9-alert', 'Проверьте пункты таблицы 9, определение Oracle и главную функцию ГИС.', false);
  }
}

// 3. Цифровой Казахстан и ER Mapper
function checkDigitalKz() {
  const d1 = document.getElementById('dk-1').value === 'transit';
  const d2 = document.getElementById('dk-2').value === 'econ';
  const d3 = document.getElementById('dk-3').value === 'gov';
  const d4 = document.getElementById('dk-4').value === 'it';
  const er = document.getElementById('er-mapper').value.trim().toLowerCase().replace(/\s+/g, '') === 'ermapper';

  if (d1 && d2 && d3 && d4 && er) {
    AtlasCore.setTaskScore('gis11', 'digital_kz', 20);
    AtlasCore.markDone('dk-alert', 'Все 4 направления «Цифрового Казахстана» и программа ER Mapper верны (+20 баллов).', true, 'card-digital-kz');
  } else {
    AtlasCore.markDone('dk-alert', 'Ошибка. Проверьте таблицу 10 и точное название программы «ER Mapper» (стр. 46).', false);
  }
}