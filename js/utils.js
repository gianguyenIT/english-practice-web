// Hàm trộn mảng ngẫu nhiên (Fisher-Yates Shuffle)
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Hàm lấy ngẫu nhiên N phần tử từ mảng
function getRandomItems(array, count) {
  return shuffleArray(array).slice(0, Math.min(count, array.length));
}

// Hàm tự động tạo bài tập đục lỗ ngẫu nhiên (mặc định 10 chỗ trống)
function generateClozeData(text, blankCount = 10) {
  const rawWords = text.split(/\s+/);
  
  // Tìm các từ có độ dài >= 4 chữ cái để đục lỗ cho hợp lý
  const candidateIndices = [];
  rawWords.forEach((w, idx) => {
    const clean = w.replace(/[^a-zA-Z]/g, '');
    if (clean.length >= 4) {
      candidateIndices.push(idx);
    }
  });

  // Chọn ngẫu nhiên 10 vị trí
  const chosenIndices = new Set(getRandomItems(candidateIndices, blankCount));
  
  // Gom tất cả các từ sạch trong đoạn văn để làm đáp án nhiễu cho phần Reading
  const allCleanWords = [...new Set(
    rawWords
      .map(w => w.replace(/[^a-zA-Z]/g, '').toLowerCase())
      .filter(w => w.length >= 4)
  )];

  let blankNumber = 0;
  const tokens = rawWords.map((word, idx) => {
    if (chosenIndices.has(idx)) {
      blankNumber++;
      const cleanAnswer = word.replace(/[^a-zA-Z]/g, '');
      const prefix = word.match(/^[^a-zA-Z]*/)[0];
      const suffix = word.match(/[^a-zA-Z]*$/)[0];

      // Tạo 3 đáp án nhiễu ngẫu nhiên
      const distractors = getRandomItems(
        allCleanWords.filter(w => w !== cleanAnswer.toLowerCase()),
        3
      );
      const options = shuffleArray([cleanAnswer.toLowerCase(), ...distractors]);

      return {
        isBlank: true,
        number: blankNumber,
        answer: cleanAnswer,
        prefix,
        suffix,
        options
      };
    }
    return { isBlank: false, text: word };
  });

  return tokens;
}