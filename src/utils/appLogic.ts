export type SearchPlatform = "google" | "youtube" | "amazon" | "flipkart";

export type TTTCell = "X" | "O" | null;

export type MathDifficulty = "easy" | "medium" | "hard";

export interface TableRow {
  multiplier: number;
  product: number;
}

export interface MathProblem {
  a: number;
  b: number;
  operator: "+" | "-" | "×";
  answer: number;
  prompt: string;
}

export interface MemoryCardItem {
  id: number;
  symbol: string;
  label: string;
  matched: boolean;
}

export const CREATOR_RESPONSE =
  "मुझे विराज कुमार ने बनाया है! मैं 'विराज स्मार्ट ऐप' हूँ, जिसे विराज कुमार ने आपकी पढ़ाई, दिमागी गेम्स, डिजिटल ड्राइंग और स्मार्ट सर्च में मदद करने के लिए तैयार किया है।";

const CREATOR_KEYWORDS = [
  "किसने बनाया",
  "किसने बनवाया",
  "निर्माता",
  "बनाने वाले",
  "who made you",
  "who created you",
  "who built you",
  "your creator",
  "creator",
  "developer",
  "विराज कुमार",
  "viraj kumar",
];

export function isCreatorQuestion(query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return false;
  return CREATOR_KEYWORDS.some((kw) => normalized.includes(kw));
}

const BUILT_IN_KNOWLEDGE: ReadonlyArray<{
  keywords: string[];
  answer: string;
}> = [
  {
    keywords: ["सौर मंडल", "सौरमंडल", "solar system", "ग्रह"],
    answer:
      "सौर मंडल सूर्य और उसके चारों ओर परिक्रमा करने वाले 8 ग्रहों (बुध, शुक्र, पृथ्वी, मंगल, बृहस्पति, शनि, अरुण और वरुण) का परिवार है। सूर्य इसका केंद्र है और बुध सूर्य के सबसे नजदीक ग्रह है।",
  },
  {
    keywords: ["प्रकाश संश्लेषण", "photosynthesis", "पौधे भोजन"],
    answer:
      "प्रकाश संश्लेषण वह प्रक्रिया है जिसके द्वारा हरे पौधे सूर्य के प्रकाश, जल और कार्बन डाइऑक्साइड (CO₂) की सहायता से अपना भोजन (ग्लूकोज़) बनाते हैं और ऑक्सीजन गैस छोड़ते हैं।",
  },
  {
    keywords: ["कंप्यूटर के जनक", "computer", "चार्ल्स बैबेज"],
    answer:
      "चार्ल्स बैबेज (Charles Babbage) को आधुनिक कंप्यूटर का जनक कहा जाता है। उन्होंने 'एनालिटिकल इंजन' की परिकल्पना की थी।",
  },
  {
    keywords: ["हड्डियाँ", "हड्डी", "मानव शरीर", "human body", "bones"],
    answer:
      "एक वयस्क मानव शरीर में कुल 206 हड्डियाँ होती हैं। शरीर की सबसे बड़ी हड्डी जांघ की 'फीमर' (Femur) और सबसे छोटी हड्डी कान की 'स्टेपीज़' (Stapes) होती है।",
  },
  {
    keywords: ["भारत की राजधानी", "capital of india", "नई दिल्ली"],
    answer: "भारत की राष्ट्रीय राजधानी नई दिल्ली है।",
  },
  {
    keywords: ["प्रथम राष्ट्रपति", "first president", "राजेंद्र प्रसाद"],
    answer: "स्वतंत्र भारत के प्रथम राष्ट्रपति डॉ. राजेंद्र प्रसाद थे।",
  },
  {
    keywords: ["जल का सूत्र", "पानी का सूत्र", "h2o", "water formula"],
    answer:
      "शुद्ध जल का रासायनिक सूत्र H₂O है, जो हाइड्रोजन के दो परमाणुओं और ऑक्सीजन के एक परमाणु से मिलकर बनता है।",
  },
  {
    keywords: ["संज्ञा", "noun", "व्याकरण"],
    answer:
      "किसी व्यक्ति, वस्तु, स्थान या भाव के नाम को संज्ञा (Noun) कहते हैं — जैसे: विराज, पटना, किताब, और ईमानदारी।",
  },
];

export function matchBuiltInKnowledge(query: string): string | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  if (isCreatorQuestion(normalized)) return CREATOR_RESPONSE;

  for (const item of BUILT_IN_KNOWLEDGE) {
    if (item.keywords.some((kw) => normalized.includes(kw))) {
      return item.answer;
    }
  }
  return null;
}

export function buildExternalSearchUrl(
  platform: SearchPlatform,
  rawQuery: string
): string | null {
  const query = rawQuery.trim();
  if (!query) return null;
  const encoded = encodeURIComponent(query);

  switch (platform) {
    case "google":
      return `https://www.google.com/search?q=${encoded}`;
    case "youtube":
      return `https://www.youtube.com/results?search_query=${encoded}`;
    case "amazon":
      return `https://www.amazon.in/s?k=${encoded}`;
    case "flipkart":
      return `https://www.flipkart.com/search?q=${encoded}`;
  }
}

export function generateMultiplicationTable(num: number): TableRow[] {
  if (!Number.isFinite(num) || num < 1 || num > 1000) {
    return [];
  }
  const cleanNum = Math.floor(num);
  return Array.from({ length: 10 }, (_, idx) => {
    const multiplier = idx + 1;
    return {
      multiplier,
      product: cleanNum * multiplier,
    };
  });
}

const TTT_WIN_LINES: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export interface TTTResult {
  winner: "X" | "O" | "DRAW" | null;
  line: [number, number, number] | null;
}

export function checkTTTWinner(board: ReadonlyArray<TTTCell>): TTTResult {
  for (const line of TTT_WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: "DRAW", line: null };
  }
  return { winner: null, line: null };
}

export function pickBotTTTMove(board: ReadonlyArray<TTTCell>): number | null {
  const emptyIndices = board
    .map((cell, idx) => (cell === null ? idx : -1))
    .filter((idx) => idx !== -1);

  if (emptyIndices.length === 0) return null;

  // 1. Win if possible
  for (const idx of emptyIndices) {
    const test = [...board];
    test[idx] = "O";
    if (checkTTTWinner(test).winner === "O") return idx;
  }

  // 2. Block player X from winning
  for (const idx of emptyIndices) {
    const test = [...board];
    test[idx] = "X";
    if (checkTTTWinner(test).winner === "X") return idx;
  }

  // 3. Take center if free
  if (board[4] === null) return 4;

  // 4. Take a corner
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length > 0) return corners[0];

  // 5. Fallback to first available
  return emptyIndices[0];
}

export function createMathProblem(
  difficulty: MathDifficulty = "easy",
  randomFn: () => number = Math.random
): MathProblem {
  const randInt = (min: number, max: number) =>
    Math.floor(randomFn() * (max - min + 1)) + min;

  if (difficulty === "easy") {
    const opRoll = randomFn();
    if (opRoll < 0.5) {
      const a = randInt(2, 20);
      const b = randInt(2, 20);
      return { a, b, operator: "+", answer: a + b, prompt: `${a} + ${b} = ?` };
    }
    const b = randInt(1, 15);
    const a = b + randInt(1, 15);
    return { a, b, operator: "-", answer: a - b, prompt: `${a} - ${b} = ?` };
  }

  if (difficulty === "medium") {
    const opRoll = randomFn();
    if (opRoll < 0.35) {
      const a = randInt(15, 60);
      const b = randInt(10, 45);
      return { a, b, operator: "+", answer: a + b, prompt: `${a} + ${b} = ?` };
    }
    if (opRoll < 0.7) {
      const b = randInt(10, 40);
      const a = b + randInt(5, 45);
      return { a, b, operator: "-", answer: a - b, prompt: `${a} - ${b} = ?` };
    }
    const a = randInt(2, 12);
    const b = randInt(2, 12);
    return { a, b, operator: "×", answer: a * b, prompt: `${a} × ${b} = ?` };
  }

  // hard
  const opRoll = randomFn();
  if (opRoll < 0.4) {
    const a = randInt(8, 25);
    const b = randInt(4, 15);
    return { a, b, operator: "×", answer: a * b, prompt: `${a} × ${b} = ?` };
  }
  if (opRoll < 0.7) {
    const a = randInt(45, 180);
    const b = randInt(25, 140);
    return { a, b, operator: "+", answer: a + b, prompt: `${a} + ${b} = ?` };
  }
  const b = randInt(20, 95);
  const a = b + randInt(15, 110);
  return { a, b, operator: "-", answer: a - b, prompt: `${a} - ${b} = ?` };
}

export function evaluateMathAnswer(
  problem: MathProblem,
  rawInput: string
): { valid: boolean; correct: boolean } {
  const trimmed = rawInput.trim();
  if (!trimmed) return { valid: false, correct: false };
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) return { valid: false, correct: false };
  return { valid: true, correct: parsed === problem.answer };
}

const MEMORY_SYMBOLS: ReadonlyArray<{ symbol: string; label: string }> = [
  { symbol: "☀️", label: "सूर्य" },
  { symbol: "🌍", label: "पृथ्वी" },
  { symbol: "🚀", label: "रॉकेट" },
  { symbol: "📚", label: "किताब" },
  { symbol: "🎨", label: "रंग" },
  { symbol: "🔬", label: "विज्ञान" },
  { symbol: "🌱", label: "पौधा" },
  { symbol: "⭐", label: "तारा" },
];

export function createMemoryDeck(
  randomFn: () => number = Math.random
): MemoryCardItem[] {
  const doubled = [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((item, idx) => ({
    id: idx,
    symbol: item.symbol,
    label: item.label,
    matched: false,
  }));

  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}
