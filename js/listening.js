let listeningData = [];
let currentListeningSets = [];

async function loadListeningData() {
  const res = await fetch('data/listening.json');
  listeningData = await res.json();
  initListening();
}

function initListening() {
  const container = document.getElementById('listening-container');
  container.innerHTML = '';

  // Lấy ngẫu nhiên 3 bài từ nguồn
  const selected = getRandomItems(listeningData, 3);
  currentListeningSets = selected.map(item => ({
    ...item,
    tokens: generateClozeData(item.transcript, 10)
  }));

  currentListeningSets.forEach((item, setIdx) => {
    const card = document.createElement('div');
    card.className = 'card shadow-sm mb-4';

    // Tạo đoạn văn có ô input điền khuyết
    const passageHtml = item.tokens.map((token, tIdx) => {
      if (!token.isBlank) return token.text;
      return `${token.prefix}<input type="text" class="blank-input" id="L-${setIdx}-${tIdx}" placeholder="(${token.number})" autocomplete="off"><span class="fw-bold text-success small ms-1 d-none" id="L-ans-${setIdx}-${tIdx}">[${token.answer}]</span>${token.suffix}`;
    }).join(' ');

    card.innerHTML = `
      <div class="card-header bg-white fw-bold text-primary d-flex justify-content-between align-items-center">
        <span>${item.title}</span>
        <span class="badge bg-info text-dark" id="L-score-${setIdx}">Chưa chấm điểm</span>
      </div>
      <div class="card-body">
        <audio controls class="w-100 mb-3" src="${item.audio}"></audio>
        <div class="passage-text p-3 bg-white border rounded">${passageHtml}</div>
        <div class="mt-3">
          <button class="btn btn-primary btn-sm" onclick="checkListening(${setIdx})">Chấm điểm bài này</button>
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
        ansEl.classList.add('d-none');
        correctCount++;
      } else {
        inputEl.classList.add('incorrect');
        ansEl.classList.remove('d-none'); // Hiện đáp án đúng bên cạnh nếu sai
      }
    }
  });

  const scoreBadge = document.getElementById(`L-score-${setIdx}`);
  scoreBadge.textContent = `Đúng: ${correctCount}/${totalBlanks}`;
  scoreBadge.className = `badge ${correctCount === totalBlanks ? 'bg-success' : 'bg-warning text-dark'}`;
}

loadListeningData();