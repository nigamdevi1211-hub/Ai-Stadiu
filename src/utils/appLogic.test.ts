import test from "node:test";
import assert from "node:assert/strict";
import {
  buildExternalSearchUrl,
  checkTTTWinner,
  createMathProblem,
  createMemoryDeck,
  evaluateMathAnswer,
  generateMultiplicationTable,
  isCreatorQuestion,
  pickBotTTTMove,
  type TTTCell,
} from "./appLogic";

test("isCreatorQuestion identifies Hindi and English creator queries", () => {
  assert.equal(isCreatorQuestion("आपको किसने बनाया है?"), true);
  assert.equal(isCreatorQuestion("विराज कुमार कौन हैं?"), true);
  assert.equal(isCreatorQuestion("Who made you?"), true);
  assert.equal(isCreatorQuestion("सौर मंडल क्या है?"), false);
  assert.equal(isCreatorQuestion("   "), false);
});

test("buildExternalSearchUrl encodes queries cleanly and rejects empty input", () => {
  assert.equal(buildExternalSearchUrl("google", ""), null);
  assert.equal(
    buildExternalSearchUrl("google", "सौर मंडल"),
    "https://www.google.com/search?q=%E0%A4%B8%E0%A5%8C%E0%A4%B0%20%E0%A4%AE%E0%A4%82%E0%A4%A1%E0%A4%B2"
  );
  assert.equal(
    buildExternalSearchUrl("amazon", "science book"),
    "https://www.amazon.in/s?k=science%20book"
  );
});

test("generateMultiplicationTable returns 1..10 products and validates bounds", () => {
  const rows = generateMultiplicationTable(12);
  assert.equal(rows.length, 10);
  assert.deepEqual(rows[0], { multiplier: 1, product: 12 });
  assert.deepEqual(rows[9], { multiplier: 10, product: 120 });
  assert.deepEqual(generateMultiplicationTable(0), []);
  assert.deepEqual(generateMultiplicationTable(1001), []);
});

test("checkTTTWinner detects row wins, draws, and ongoing boards", () => {
  const xWin: TTTCell[] = ["X", "X", "X", "O", "O", null, null, null, null];
  assert.equal(checkTTTWinner(xWin).winner, "X");

  const draw: TTTCell[] = ["X", "O", "X", "X", "O", "O", "O", "X", "X"];
  assert.equal(checkTTTWinner(draw).winner, "DRAW");

  const ongoing: TTTCell[] = ["X", null, null, null, "O", null, null, null, null];
  assert.equal(checkTTTWinner(ongoing).winner, null);
});

test("pickBotTTTMove prioritizes winning then blocking player X", () => {
  const winBoard: TTTCell[] = ["O", "O", null, "X", "X", null, null, null, null];
  assert.equal(pickBotTTTMove(winBoard), 2);

  const blockBoard: TTTCell[] = ["X", "X", null, null, "O", null, null, null, null];
  assert.equal(pickBotTTTMove(blockBoard), 2);
});

test("createMathProblem and evaluateMathAnswer validate arithmetic correctly", () => {
  const prob = createMathProblem("medium", () => 0.8);
  assert.equal(prob.operator, "×");
  assert.equal(evaluateMathAnswer(prob, String(prob.answer)).correct, true);
  assert.equal(evaluateMathAnswer(prob, String(prob.answer + 1)).correct, false);
  assert.equal(evaluateMathAnswer(prob, "").valid, false);
});

test("createMemoryDeck returns 16 cards consisting of 8 matched symbol pairs", () => {
  const deck = createMemoryDeck();
  assert.equal(deck.length, 16);
  const counts = new Map<string, number>();
  for (const card of deck) {
    counts.set(card.symbol, (counts.get(card.symbol) ?? 0) + 1);
  }
  assert.equal(counts.size, 8);
  for (const count of counts.values()) {
    assert.equal(count, 2);
  }
});
