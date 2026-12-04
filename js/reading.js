let readingData = [];
let currentReadingSets = [];

async function loadReadingData() {
  try {
    const res = await fetch('data/reading.json');
    readingData = await res.json();
    initReading();
  } catch (err) {
    console.error('Lỗi tải reading.json:', err);
  }
}

function initReading() {
  const container = document.getElementById('reading-container');
  container.innerHTML = '';

  const selected = getRandomItems(readingData, 3);
  currentReadingSets = selected.map(item => ({
    ...item,
    tokens: generateClozeData(item.passage, 10)
  }));

  currentReadingSets.forEach((item, setIdx) => {
    const card = document.createElement('div');
    card.className = 'card';

    const passageHtml = item.tokens
      .map(token => {
        if (!token.isBlank) return token.text;
        return `${token.prefix}<span class="blank-badge">(${token.number}) ______</span>${token.suffix}`;
      })
      .join(' ');

    const blanks = item.tokens.filter(t => t.isBlank);
    const questionsHtml = blanks
      .map(blank => {
        const optionsHtml = blank.options
          .map(opt => `<option value="${opt}">${opt}</option>`)
          .join('');

        return `
          <div class="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 p-2.5">
            <span class="shrink-0 rounded-lg bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-slate-700 ring-1 ring-slate-200">
              Câu (${blank.number})
            </span>
            <select class="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-800 focus:border-brand-500 focus:outline-none" id="R-${setIdx}-${blank.number}">
              <option value="">-- Chọn từ --</option>
              ${optionsHtml}
            </select>
            <span class="shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-bold hidden" id="R-feedback-${setIdx}-${blank.number}"></span>
          </div>
        `;
      })
      .join('');

    card.innerHTML = `
      <div class="card-header">
        <span class="text-slate-900">${item.title}</span>
        <span class="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700" id="R-score-${setIdx}">Chưa chấm điểm</span>
      </div>
      <div class="card-body space-y-4">
        <div class="passage-text rounded-xl border border-slate-200 bg-slate-50/70 p-4">${passageHtml}</div>
        <div class="grid grid-cols-1 gap-2.5 md:grid-cols-2">${questionsHtml}</div>
        <div>
          <button type="button" onclick="checkReading(${setIdx})" class="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-700">
            <i class="bi bi-check2-circle"></i>Chấm điểm bài đọc
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function checkReading(setIdx) {
  const set = currentReadingSets[setIdx];
  const blanks = set.tokens.filter(t => t.isBlank);
  let correctCount = 0;

  blanks.forEach(blank => {
    const selectEl = document.getElementById(`R-${setIdx}-${blank.number}`);
    const feedbackEl = document.getElementById(`R-feedback-${setIdx}-${blank.number}`);
    const userChoice = selectEl.value.toLowerCase();
    const rightAns = blank.answer.toLowerCase();

    feedbackEl.classList.remove('hidden', 'bg-emerald-100', 'text-emerald-800', 'bg-rose-100', 'text-rose-800');
    if (userChoice === rightAns) {
      feedbackEl.textContent = '✓';
      feedbackEl.classList.add('bg-emerald-100', 'text-emerald-800');
      correctCount++;
    } else {
      feedbackEl.textContent = `✗ (${blank.answer})`;
      feedbackEl.classList.add('bg-rose-100', 'text-rose-800');
    }
  });

  const scoreBadge = document.getElementById(`R-score-${setIdx}`);
  scoreBadge.textContent = `Đúng: ${correctCount}/${blanks.length}`;
  scoreBadge.className = `rounded-full px-3 py-1 text-xs font-bold ${
    correctCount === blanks.length
      ? 'bg-emerald-100 text-emerald-800'
      : 'bg-amber-100 text-amber-900'
  }`;

  if (correctCount === blanks.length && blanks.length > 0 && typeof celebrateSuccess === 'function') {
    celebrateSuccess('Reading tuyệt đối!');
  }
}

loadReadingData();