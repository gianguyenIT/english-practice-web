let writingData = [];
let currentEssay = null;

// Trạng thái gợi ý Tiếng Việt
let viSentences = [];
let viRevealedCount = 0;

// Trạng thái gợi ý Tiếng Anh (theo từng vị trí từ trong bài mẫu)
let lastHintWordIndex = null;
let hintRevealFullForCurrentIndex = false;

async function loadWritingData() {
  try {
    const res = await fetch("data/writing.json");
    writingData = await res.json();
    initWriting();
  } catch (err) {
    console.error("Lỗi tải writing.json:", err);
  }
}

function renderParagraphsHtml(text) {
  const paragraphs = (text || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) return "";
  return paragraphs.map((p) => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
}

function parseVietnameseSentences(viText) {
  if (!viText || !viText.trim()) return [];
  return viText
    .split(/\n\s*\n|(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function initWriting() {
  if (!writingData || writingData.length === 0) return;

  const randomList = getRandomItems(writingData, 1);
  currentEssay = randomList[0];

  document.getElementById("writing-topic").textContent = currentEssay.topic;
  document.getElementById("writing-sample-text").innerHTML =
    renderParagraphsHtml(currentEssay.sample);
  document.getElementById("writing-input").value = "";

  // Reset gợi ý Tiếng Việt
  viSentences = parseVietnameseSentences(currentEssay.vietnamese);
  viRevealedCount = 0;
  document.getElementById("vi-hint-box").classList.add("hidden");
  document.getElementById("vi-hint-content").innerHTML = "";
  document.getElementById("vi-hint-progress").textContent =
    `0/${viSentences.length} câu`;

  // Reset gợi ý Tiếng Anh
  lastHintWordIndex = null;
  hintRevealFullForCurrentIndex = false;
  document.getElementById("en-hint-box").classList.add("hidden");
  document.getElementById("en-hint-content").innerHTML = "";

  // Ẩn khung bài mẫu và kết quả cũ
  document.getElementById("writing-sample-box").classList.add("hidden");
  document.getElementById("writing-result-box").classList.add("hidden");
}

function showVietnameseHint() {
  if (!currentEssay) return;

  const box = document.getElementById("vi-hint-box");
  const contentEl = document.getElementById("vi-hint-content");
  const progressEl = document.getElementById("vi-hint-progress");

  box.classList.remove("hidden");

  if (viSentences.length === 0) {
    contentEl.innerHTML =
      '<span class="text-slate-500">Chưa có bản dịch tiếng Việt cho bài viết này trong <code class="font-mono text-xs">data/writing.json</code>.</span>';
    progressEl.textContent = "0/0 câu";
    return;
  }

  if (viRevealedCount < viSentences.length) {
    viRevealedCount++;
  }

  const visibleList = viSentences.slice(0, viRevealedCount);
  contentEl.innerHTML = visibleList
    .map(
      (sentence, idx) =>
        `<p class="mb-2"><strong class="text-amber-900">Câu ${idx + 1}:</strong> ${sentence}</p>`,
    )
    .join("");

  progressEl.textContent = `${viRevealedCount}/${viSentences.length} câu`;
}

// Chuẩn hóa từ để so sánh (bỏ dấu câu hai đầu, đưa về chữ thường)
function normalizeWord(w) {
  return w.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, "").toLowerCase();
}

// Tạo dạng ẩn: chữ cái đầu + số "_" bằng số chữ cái còn lại + dấu phẩy (nếu có)
function formatMaskedWord(rawWord) {
  const hasComma = rawWord.includes(",");
  const lettersOnly = rawWord.replace(/[^a-zA-Z]/g, "");

  if (lettersOnly.length === 0) {
    return rawWord;
  }

  const firstChar = lettersOnly[0];
  const underscores = "_".repeat(Math.max(0, lettersOnly.length - 1));
  return `${firstChar}${underscores}${hasComma ? "," : ""}`;
}

function showEnglishHint() {
  if (!currentEssay) return;

  const box = document.getElementById("en-hint-box");
  const contentEl = document.getElementById("en-hint-content");
  const userText = document.getElementById("writing-input").value;

  box.classList.remove("hidden");

  const sampleWords = currentEssay.sample.trim().split(/\s+/).filter(Boolean);
  const userWords = userText.trim()
    ? userText.trim().split(/\s+/).filter(Boolean)
    : [];

  let targetIndex = 0;
  let isMismatch = false;

  while (targetIndex < sampleWords.length && targetIndex < userWords.length) {
    if (
      normalizeWord(userWords[targetIndex]) ===
      normalizeWord(sampleWords[targetIndex])
    ) {
      targetIndex++;
    } else {
      isMismatch = true;
      break;
    }
  }

  if (targetIndex >= sampleWords.length && !isMismatch) {
    lastHintWordIndex = null;
    hintRevealFullForCurrentIndex = false;
    contentEl.innerHTML =
      '<span class="font-semibold text-emerald-700">🎉 Phần nội dung bạn viết đã khớp tới hết bài mẫu!</span>';
    return;
  }

  if (lastHintWordIndex === targetIndex) {
    hintRevealFullForCurrentIndex = true;
  } else {
    lastHintWordIndex = targetIndex;
    hintRevealFullForCurrentIndex = false;
  }

  const targetRawWord = sampleWords[targetIndex];
  const displayWord = hintRevealFullForCurrentIndex
    ? targetRawWord
    : formatMaskedWord(targetRawWord);

  const statusText = isMismatch
    ? `<span class="font-semibold text-rose-700">Bạn đang viết sai tại từ thứ ${targetIndex + 1}</span> (đang gõ: "<code class="rounded bg-rose-100 px-1 font-mono text-rose-800">${userWords[targetIndex]}</code>"). Từ đúng cần viết là:`
    : `<span class="font-semibold text-sky-800">Từ tiếp theo cần viết (từ thứ ${targetIndex + 1}):</span>`;

  const actionNote = hintRevealFullForCurrentIndex
    ? '<div class="mt-1 text-xs text-slate-500">Đã hiển thị đầy đủ từ gợi ý.</div>'
    : '<div class="mt-1 text-xs text-slate-500">Bấm <strong>Gợi ý Tiếng Anh</strong> thêm lần nữa nếu bạn cần hiện đầy đủ từ này.</div>';

  contentEl.innerHTML = `
    <div>${statusText}</div>
    <div class="mt-1.5 inline-block rounded-lg bg-white px-3 py-1 font-mono text-lg font-bold tracking-wider text-slate-900 ring-1 ring-sky-200">${displayWord}</div>
    ${actionNote}
  `;
}

function toggleSampleEssay() {
  const box = document.getElementById("writing-sample-box");
  box.classList.toggle("hidden");
}

function checkWritingEssay() {
  if (!currentEssay) return;

  const userText = document.getElementById("writing-input").value.trim();
  if (!userText) {
    if (typeof Swal !== "undefined") {
      Swal.fire({
        icon: "info",
        title: "Chưa có nội dung",
        text: "Vui lòng nhập bài luận của bạn trước khi bấm kiểm tra.",
      });
    } else {
      alert("Vui lòng nhập bài luận của bạn trước khi kiểm tra!");
    }
    return;
  }

  const sampleText = currentEssay.sample.trim();
  const diff = Diff.diffWords(sampleText, userText);
  const resultContainer = document.getElementById("writing-result");
  resultContainer.innerHTML = "";

  let errorCount = 0;

  diff.forEach((part) => {
    const span = document.createElement("span");

    if (part.added) {
      span.className =
        "mx-0.5 rounded bg-rose-600 px-1.5 py-0.5 text-white line-through";
      span.textContent = part.value;
      errorCount++;
    } else if (part.removed) {
      span.className =
        "mx-0.5 rounded bg-amber-200 px-1.5 py-0.5 font-bold text-amber-950";
      span.textContent = `[Thiếu: ${part.value.trim()}]`;
      errorCount++;
    } else {
      span.className = "font-medium text-emerald-700";
      span.textContent = part.value;
    }

    resultContainer.appendChild(span);
  });

  const scoreEl = document.getElementById("writing-score");
  if (errorCount === 0) {
    scoreEl.innerHTML =
      '<span class="text-emerald-700">🎉 Xuất sắc! Bạn đã viết lại chính xác 100% so với bài mẫu.</span>';
    celebrateSuccess("Chính xác 100%!");
  } else {
    scoreEl.innerHTML = `<span class="text-rose-700">⚠️ Phát hiện ${errorCount} điểm sai lệch (thiếu, thừa hoặc sai chính tả/dấu câu).</span>`;
  }

  document.getElementById("writing-result-box").classList.remove("hidden");
}

function celebrateSuccess(titleText = "Hoàn hảo!") {
  if (typeof confetti === "function") {
    confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.7 },
    });
  }
  if (typeof Swal !== "undefined") {
    Swal.fire({
      icon: "success",
      title: titleText,
      text: "Bạn đã hoàn thành chính xác toàn bộ nội dung!",
      timer: 1800,
      showConfirmButton: false,
    });
  }
}

loadWritingData();
