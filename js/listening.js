let listeningData = [];
let currentListeningSets = [];

async function loadListeningData() {
  try {
    const res = await fetch('data/listening.json');
    listeningData = await res.json();
    initListening();
  } catch (err) {
    console.error('Lỗi tải listening.json:', err);
  }
}

function initListening() {
  const container = document.getElementById('listening-container');
  container.innerHTML = '';

  const selected = getRandomItems(listeningData, 3);
  currentListeningSets = selected.map(item => ({
    ...item,
    tokens: generateClozeData(item.transcript, 10)
  }));

  currentListeningSets.forEach((item, setIdx) => {
    const card = document.createElement('div');
    card.className = 'card';

    const passageHtml = item.tokens
      .map((token, tIdx) => {
        if (!token.isBlank) return token.text;
        return `${token.prefix}<input type="text" class="blank-input" id="L-${setIdx}-${tIdx}" placeholder="(${token.number})" autocomplete="off"><span class="ml-1 inline-block rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-xs font-bold text-emerald-800 hidden" id="L-ans-${setIdx}-${tIdx}">[${token.answer}]</span>${token.suffix}`;
      })
      .join(' ');

    card.innerHTML = `
      <div class="card-header">
        <span class="text-slate-900">${item.title}</span>
        <span class="rounded-full bg-slate-200/80 px-3 py-1 text-xs font-bold text-slate-700" id="L-score-${setIdx}">Chưa chấm điểm</span>
      </div>
      <div class="card-body space-y-4">
        <audio controls class="w-full rounded-xl" src="${item.audio}"></audio>
        <div class="passage-text rounded-xl border border-slate-200 bg-slate-50/70 p-4">${passageHtml}</div>
        <div>
          <button type="button" onclick="checkListening(${setIdx})" class="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-700">
            <i class="bi bi-check2-circle"></i>Chấm điểm bài này
          </button>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

function checkListening(setIdx) {
  const set = currentListeningSets[setIdx];
  let correctCount = 0;
  let totalBlanks = 0;

  set.tokens.forEach((token, tIdx) => {
    if (token.isBlank) {
      totalBlanks++;
      const inputEl = document.getElementById(`L-${setIdx}-${tIdx}`);
      const ansEl = document.getElementById(`L-ans-${setIdx}-${tIdx}`);
      const userVal = inputEl.value.trim().toLowerCase();
      const rightVal = token.answer.toLowerCase();

      inputEl.classList.remove('correct', 'incorrect');
      if (userVal === rightVal) {
        inputEl.classList.add('correct');
        ansEl.classList.add('hidden');
        correctCount++;
      } else {
        inputEl.classList.add('incorrect');
        ansEl.classList.remove('hidden');
      }
    }
  });

  const scoreBadge = document.getElementById(`L-score-${setIdx}`);
  scoreBadge.textContent = `Đúng: ${correctCount}/${totalBlanks}`;
  scoreBadge.className = `rounded-full px-3 py-1 text-xs font-bold ${
    correctCount === totalBlanks
      ? 'bg-emerald-100 text-emerald-800'
      : 'bg-amber-100 text-amber-900'
  }`;

  if (correctCount === totalBlanks && totalBlanks > 0 && typeof celebrateSuccess === 'function') {
    celebrateSuccess('Listening tuyệt đối!');
  }
}

loadListeningData();