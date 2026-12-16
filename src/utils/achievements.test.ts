import test from "node:test";
import assert from "node:assert/strict";
import {
  ACHIEVEMENTS,
  applyProgressEvent,
  createInitialProgress,
} from "./achievements";

test("applyProgressEvent awards quiz points and unlocks first_quiz_win & quiz_scholar", () => {
  let progress = createInitialProgress();
  const first = applyProgressEvent(progress, {
    type: "quiz_correct",
    sessionScore: 1,
  });
  progress = first.nextProgress;

  assert.equal(progress.quizTotalCorrect, 1);
  assert.equal(progress.unlockedIds.includes("first_quiz_win"), true);
  assert.equal(progress.totalPoints, 10 + 15);

  for (let i = 2; i <= 5; i++) {
    progress = applyProgressEvent(progress, {
      type: "quiz_correct",
      sessionScore: i,
    }).nextProgress;
  }

  assert.equal(progress.unlockedIds.includes("quiz_scholar"), true);
  assert.equal(progress.quizBestScore, 5);
});

test("applyProgressEvent unlocks ttt_victor, math_whiz, memory_master, and all_rounder", () => {
  let progress = createInitialProgress();
  progress = applyProgressEvent(progress, { type: "quiz_correct", sessionScore: 1 }).nextProgress;
  progress = applyProgressEvent(progress, { type: "ttt_win" }).nextProgress;
  assert.equal(progress.unlockedIds.includes("ttt_victor"), true);

  progress = applyProgressEvent(progress, {
    type: "math_correct",
    pointsEarned: 15,
    sessionScore: 50,
    streak: 5,
  }).nextProgress;
  assert.equal(progress.unlockedIds.includes("math_whiz"), true);

  const mem = applyProgressEvent(progress, { type: "memory_complete", moves: 12 });
  progress = mem.nextProgress;

  assert.equal(progress.unlockedIds.includes("memory_master"), true);
  assert.equal(progress.unlockedIds.includes("all_rounder"), true);
  assert.equal(progress.memoryBestMoves, 12);
  assert.equal(progress.unlockedIds.length, 5); // quiz_scholar not yet reached (only 1 quiz correct)
  assert.ok(ACHIEVEMENTS.length === 6);
});
