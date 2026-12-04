let readingData = [];
let currentReadingSets = [];

async function loadReadingData() {
  const res = await fetch('data/reading.json');
  readingData = await res.json();
  initReading();
}

function initReading() {
  const container = document.getElementById('reading-container');
  container.innerHTML = '';

  // Lấy ngẫu nhiên tối đa 3 bài từ nguồn và tự động đục 10 chỗ trống ngẫu nhiên
  const selected = getRandomItems(readingData, 3);
  currentReadingSets = selected.map(item => ({
    ...item,
    tokens: generateClozeData(item.passage, 10)
  }));

  currentReadingSets.forEach((item, setIdx) => {
    const card = document.createElement('div');
    card.className = 'card shadow-sm mb-4';

    // Render đoạn văn với 10 chỗ trống ngẫu nhiên
    const passageHtml = item.tokens
      .map(token => {
        if (!token.isBlank) return token.text;
        return `${token.prefix}<span class="blank-badge">(${token.number}) ______</span>${token.suffix}`;
      })
      .join(' ');

    // Render 10 câu hỏi lựa chọn ngẫu nhiên tương ứng
    const blanks = item.tokens.filter(t => t.isBlank);
    const questionsHtml = blanks
      .map(blank => {
        const optionsHtml = blank.options
          .map(opt => `<option value="${opt}">${opt}</option>`)
          .join('');

        return `
          <div class="col-md-6 mb-2">
            <div class="input-group input-group-sm">
              <span class="input-group-text fw-bold">Câu (${blank.number})</span>
              <select class="form-select" id="R-${setIdx}-${blank.number}">
                <option value="">-- Chọn từ --</option>
                ${optionsHtml}
              </select>
              <span class="input-group-text d-none" id="R-feedback-${setIdx}-${blank.number}"></span>
            </div>
          </div>
        `;
      })
      .join('');

    card.innerHTML = `
      <div class="card-header bg-white fw-bold text-primary d-flex justify-content-between align-items-center">
        <span>${item.title}</span>
        <span class="badge bg-info text-dark" id="R-score-${setIdx}">Chưa chấm điểm</span>
      </div>
      <div class="card-body">
        <div class="passage-text p-3 bg-light border rounded mb-3">${passageHtml}</div>
        <div class="row">${questionsHtml}</div>
        <div class="mt-3">
          <button class="btn btn-primary btn-sm" onclick="checkReading(${setIdx})">Chấm điểm bài đọc</button>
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

    feedbackEl.classList.remove('d-none', 'bg-success', 'bg-danger', 'text-white');
    if (userChoice === rightAns) {
      feedbackEl.textContent = '✓';
      feedbackEl.classList.add('bg-success', 'text-white');
      correctCount++;
    } else {
      feedbackEl.textContent = `✗ (${blank.answer})`;
      feedbackEl.classList.add('bg-danger', 'text-white');
    }
  });

  const scoreBadge = document.getElementById(`R-score-${setIdx}`);
  scoreBadge.textContent = `Đúng: ${correctCount}/${blanks.length}`;
  scoreBadge.className = `badge ${correctCount === blanks.length ? 'bg-success' : 'bg-warning text-dark'}`;
}

loadReadingData();