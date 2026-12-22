// Движок для блока § 7–12 (ГИС и дистанционное зондирование)
const AtlasCore = {
  tasksRegistry: {},

  initPage(pageKey, taskList) {
    this.tasksRegistry[pageKey] = taskList || [];
    this.initReveal();
    this.updateUI(pageKey);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeResultsModal();
    });
  },

  initReveal() {
    const blocks = document.querySelectorAll('.reveal-block');
    if (!('IntersectionObserver' in window)) {
      blocks.forEach(b => b.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.03 });

    blocks.forEach(b => obs.observe(b));
    setTimeout(() => {
      blocks.forEach(b => b.classList.add('is-visible'));
    }, 500);
  },

  initMap(containerId, center, zoom) {
    const effectiveZoom = window.innerWidth <= 640 ? Math.max(1, zoom - 1) : zoom;
    const map = L.map(containerId, {
      zoomControl: true,
      attributionControl: false,
      tap: true
    }).setView(center, effectiveZoom);

    L.Popup.prototype.options.autoPanPadding = L.point(16, 16);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(map);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 16
    }).addTo(map);
    return map;
  },

  getTaskScore(pageKey, taskKey) {
    return parseInt(localStorage.getItem(`gis_task_${pageKey}_${taskKey}`) || '0', 10);
  },

  setTaskScore(pageKey, taskKey, points) {
    localStorage.setItem(`gis_task_${pageKey}_${taskKey}`, String(points));
    this.updateUI(pageKey);
  },

  addScore(pageKey, points, taskKey) {
    const key = `gis_task_${pageKey}_${taskKey}`;
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, String(points));
      this.updateUI(pageKey);
    }
  },

  getScore(pageKey) {
    const list = this.tasksRegistry[pageKey] || [];
    if (list.length > 0) {
      let total = 0;
      list.forEach(t => { total += this.getTaskScore(pageKey, t.key); });
      return Math.min(100, total);
    }
    let sum = 0;
    const prefix = `gis_task_${pageKey}_`;
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith(prefix)) sum += parseInt(localStorage.getItem(k) || '0', 10);
    });
    return Math.min(100, sum);
  },

  updateUI(pageKey) {
    const el = document.getElementById('page-score');
    if (el) el.innerText = this.getScore(pageKey);
  },

  resetProgress(pageKey) {
    const prefix = `gis_task_${pageKey}_`;
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith(prefix)) localStorage.removeItem(k);
    });
    location.reload();
  },

  markDone(alertId, text, isOk = true, cardIdToLock = null) {
    const el = document.getElementById(alertId);
    if (el) {
      el.className = `status-alert show ${isOk ? 'ok' : 'err'}`;
      el.innerHTML = text;
    }
    if (isOk && cardIdToLock) {
      const card = document.getElementById(cardIdToLock);
      if (card) card.classList.add('is-locked');
    }
  },

  // Рендер теста под ваш UI (.quiz-header-bar, .quiz-grid, .quiz-item, .quiz-options)
  renderQuiz(containerId, questions, pageKey) {
    const container = document.getElementById(containerId);
    if (!container || !questions) return;

    const answered = new Set();
    let correctCount = 0;

    container.innerHTML = `
      <div class="quiz-header-bar">
        <span>Вопросов: ${questions.length}</span>
        <span id="${containerId}-progress">Пройдено: 0 / ${questions.length} · Верно: 0</span>
      </div>
      <div id="${containerId}-list" class="quiz-grid"></div>
    `;

    const list = document.getElementById(`${containerId}-list`);
    questions.forEach((q, qIdx) => {
      const item = document.createElement('div');
      item.className = 'quiz-item';
      item.innerHTML = `
        <div>
          <div class="quiz-q-title">
            <span class="quiz-num">${String(qIdx + 1).padStart(2, '0')}</span>
            <span>${q.text}</span>
          </div>
          <div class="quiz-options" id="${containerId}-q-${qIdx}">
            ${q.options.map((opt, oIdx) => `
              <button class="choice-btn" onclick="AtlasCore.handleQuizAnswer('${containerId}', ${qIdx}, ${oIdx})">${opt}</button>
            `).join('')}
          </div>
        </div>
        <div id="${containerId}-fb-${qIdx}" class="status-alert"></div>
      `;
      list.appendChild(item);
    });

    this._activeQuizzes = this._activeQuizzes || {};
    this._activeQuizzes[containerId] = { questions, answered, correctCount, pageKey };
  },

  handleQuizAnswer(containerId, qIdx, oIdx) {
    const quiz = this._activeQuizzes[containerId];
    if (!quiz || quiz.answered.has(qIdx)) return;
    quiz.answered.add(qIdx);

    const q = quiz.questions[qIdx];
    const buttons = document.querySelectorAll(`#${containerId}-q-${qIdx} button`);
    const fb = document.getElementById(`${containerId}-fb-${qIdx}`);

    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correct) btn.classList.add('correct');
      else if (idx === oIdx) btn.classList.add('fail');
    });

    if (oIdx === q.correct) {
      quiz.correctCount += 1;
      fb.className = 'status-alert show ok';
      fb.innerHTML = `<b>Верно.</b> ${q.expl}`;
    } else {
      fb.className = 'status-alert show err';
      fb.innerHTML = `<b>Ошибка.</b> Правильный ответ: «${q.options[q.correct]}».<br>${q.expl}`;
    }

    const quizPts = Math.round((quiz.correctCount / quiz.questions.length) * 20);
    this.setTaskScore(quiz.pageKey, 'quiz', quizPts);

    const prog = document.getElementById(`${containerId}-progress`);
    if (prog) {
      prog.innerText = `Пройдено: ${quiz.answered.size} / ${quiz.questions.length} · Верно: ${quiz.correctCount}`;
    }
  },

  openResultsModal(pageKey) {
    const backdrop = document.getElementById('results-modal');
    const body = document.getElementById('results-modal-body');
    if (!backdrop || !body) return;

    const total = this.getScore(pageKey);
    const tasks = this.tasksRegistry[pageKey] || [];
    let grade = '2 (Неудовлетворительно)';
    let tagClass = 'tag-red';
    if (total >= 90) { grade = '5 (Отлично)'; tagClass = 'tag-green'; }
    else if (total >= 75) { grade = '4 (Хорошо)'; tagClass = ''; }
    else if (total >= 50) { grade = '3 (Удовлетворительно)'; tagClass = 'tag-sand'; }

    const rowsHtml = tasks.map(t => {
      const earned = this.getTaskScore(pageKey, t.key);
      const done = earned >= t.max;
      return `
        <div class="task-item-row">
          <span>${t.label}</span>
          <span class="section-tag ${done ? 'tag-green' : 'tag-neutral'}" style="margin:0;">${earned} / ${t.max}</span>
        </div>
      `;
    }).join('');

    body.innerHTML = `
      <div class="section-tag ${tagClass}">Итоговая ведомость</div>
      <div class="card-header">Результаты прохождения параграфа</div>
      <div class="grade-showcase">
        <div>
          <div class="grade-number">${total} / 100</div>
          <div class="grade-sub">Баллов из 100 возможных</div>
        </div>
        <div class="section-tag ${tagClass}" style="margin:0; font-size:0.78rem; padding:6px 14px;">Оценка: ${grade}</div>
      </div>
      <div class="task-breakdown">${rowsHtml}</div>
      <div class="btn-row" style="margin-top:22px; justify-content:flex-end;">
        <button class="btn btn-outline" onclick="AtlasCore.resetProgress('${pageKey}')">Сбросить и пройти заново</button>
        <button class="btn" onclick="AtlasCore.closeResultsModal()">Закрыть</button>
      </div>
    `;

    backdrop.classList.add('is-open');
  },

  closeResultsModal() {
    const backdrop = document.getElementById('results-modal');
    if (backdrop) backdrop.classList.remove('is-open');
  }
};