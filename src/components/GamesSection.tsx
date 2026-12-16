import { useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import AchievementsPanel from "./AchievementsPanel";
import type { PlayerProgress, ProgressEvent } from "../utils/achievements";
import {
  checkTTTWinner,
  createMathProblem,
  createMemoryDeck,
  evaluateMathAnswer,
  pickBotTTTMove,
  type MathDifficulty,
  type MathProblem,
  type MemoryCardItem,
  type TTTCell,
} from "../utils/appLogic";
import { playTone } from "../utils/sound";

type GameId = "ttt" | "math" | "memory";

interface GamesSectionProps {
  progress: PlayerProgress;
  onRecordEvent: (event: ProgressEvent) => void;
  onResetProgress: () => void;
}

export default function GamesSection({
  progress,
  onRecordEvent,
  onResetProgress,
}: GamesSectionProps) {
  const [activeGame, setActiveGame] = useState<GameId>("ttt");
  const [muted, setMuted] = useState(false);

  // 1. Tic-Tac-Toe State
  const [board, setBoard] = useState<TTTCell[]>(Array(9).fill(null));
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [tttStats, setTttStats] = useState({ wins: 0, draws: 0, losses: 0 });
  const botTimerRef = useRef<number | null>(null);

  const tttResult = checkTTTWinner(board);

  useEffect(() => {
    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
      }
    };
  }, []);

  function handleTTTCellClick(index: number) {
    if (board[index] !== null || tttResult.winner !== null || isBotThinking) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = "X";
    setBoard(nextBoard);
    playTone("move", muted);

    const afterPlayer = checkTTTWinner(nextBoard);
    if (afterPlayer.winner === "X") {
      setTttStats((s) => ({ ...s, wins: s.wins + 1 }));
      onRecordEvent({ type: "ttt_win" });
      playTone("win", muted);
      return;
    }
    if (afterPlayer.winner === "DRAW") {
      setTttStats((s) => ({ ...s, draws: s.draws + 1 }));
      onRecordEvent({ type: "ttt_draw" });
      return;
    }

    setIsBotThinking(true);
    botTimerRef.current = window.setTimeout(() => {
      const botMove = pickBotTTTMove(nextBoard);
      if (botMove !== null) {
        const botBoard = [...nextBoard];
        botBoard[botMove] = "O";
        setBoard(botBoard);
        playTone("move", muted);

        const afterBot = checkTTTWinner(botBoard);
        if (afterBot.winner === "O") {
          setTttStats((s) => ({ ...s, losses: s.losses + 1 }));
          playTone("wrong", muted);
        } else if (afterBot.winner === "DRAW") {
          setTttStats((s) => ({ ...s, draws: s.draws + 1 }));
          onRecordEvent({ type: "ttt_draw" });
        }
      }
      setIsBotThinking(false);
    }, 320);
  }

  function resetTTT() {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    setIsBotThinking(false);
    setBoard(Array(9).fill(null));
  }

  // 2. Fast Math Challenge State
  const [difficulty, setDifficulty] = useState<MathDifficulty>("easy");
  const [mathProblem, setMathProblem] = useState<MathProblem>(() =>
    createMathProblem("easy")
  );
  const [mathInput, setMathInput] = useState("");
  const [mathScore, setMathScore] = useState(0);
  const [mathStreak, setMathStreak] = useState(0);
  const [mathFeedback, setMathFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function handleDifficultyChange(nextDiff: MathDifficulty) {
    setDifficulty(nextDiff);
    setMathProblem(createMathProblem(nextDiff));
    setMathInput("");
    setMathFeedback(null);
  }

  function checkMathSubmit() {
    const res = evaluateMathAnswer(mathProblem, mathInput);
    if (!res.valid) {
      setMathFeedback({
        type: "err",
        text: "कृपया सही संख्या लिखें।",
      });
      return;
    }
    if (res.correct) {
      const pointsEarned =
        difficulty === "hard" ? 20 : difficulty === "medium" ? 15 : 10;
      const nextScore = mathScore + pointsEarned;
      const nextStreak = mathStreak + 1;
      setMathScore(nextScore);
      setMathStreak(nextStreak);
      onRecordEvent({
        type: "math_correct",
        pointsEarned,
        sessionScore: nextScore,
        streak: nextStreak,
      });
      setMathFeedback({
        type: "ok",
        text: `सही जवाब! +${pointsEarned} अंक (${mathProblem.a} ${mathProblem.operator} ${mathProblem.b} = ${mathProblem.answer})`,
      });
      playTone("win", muted);
      setMathProblem(createMathProblem(difficulty));
      setMathInput("");
    } else {
      setMathStreak(0);
      setMathFeedback({
        type: "err",
        text: `गलत जवाब। सही उत्तर ${mathProblem.answer} था। नया प्रश्न आज़माएं!`,
      });
      playTone("wrong", muted);
      setMathProblem(createMathProblem(difficulty));
      setMathInput("");
    }
  }

  // 3. Memory Match State
  const [cards, setCards] = useState<MemoryCardItem[]>(() => createMemoryDeck());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [memMoves, setMemMoves] = useState(0);
  const [isCheckingPair, setIsCheckingPair] = useState(false);
  const memTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (memTimerRef.current !== null) {
        window.clearTimeout(memTimerRef.current);
      }
    };
  }, []);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;
  const allMatched = matchedPairs === 8;

  function handleMemoryCardClick(index: number) {
    if (isCheckingPair) return;
    if (cards[index].matched || flippedIndices.includes(index)) return;

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);
    playTone("move", muted);

    if (nextFlipped.length === 2) {
      const nextMoves = memMoves + 1;
      setMemMoves(nextMoves);
      const [firstIdx, secondIdx] = nextFlipped;
      if (cards[firstIdx].symbol === cards[secondIdx].symbol) {
        const updated = cards.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
        );
        setCards(updated);
        setFlippedIndices([]);
        const completed = updated.every((c) => c.matched);
        if (completed) {
          onRecordEvent({ type: "memory_complete", moves: nextMoves });
        }
        playTone(completed ? "win" : "match", muted);
      } else {
        setIsCheckingPair(true);
        memTimerRef.current = window.setTimeout(() => {
          setFlippedIndices([]);
          setIsCheckingPair(false);
        }, 650);
      }
    }
  }

  function resetMemoryGame() {
    if (memTimerRef.current !== null) {
      window.clearTimeout(memTimerRef.current);
      memTimerRef.current = null;
    }
    setIsCheckingPair(false);
    setFlippedIndices([]);
    setMemMoves(0);
    setCards(createMemoryDeck());
  }

  return (
    <section aria-labelledby="games-heading" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1
              id="games-heading"
              className="text-2xl font-semibold text-slate-900"
            >
              गेम ज़ोन — मनोरंजन और दिमागी खेल
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              अपनी पसंद का खेल चुनें और दिमाग तेज़ करें।
            </p>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "आवाज़ चालू करें" : "आवाज़ बंद करें"}
            className="inline-flex items-center gap-2 self-start px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
                <span>आवाज़ बंद</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <span>आवाज़ चालू</span>
              </>
            )}
          </button>
        </div>

        {/* Game Switcher Tabs */}
        <div
          role="tablist"
          aria-label="खेल चुनें"
          className="mt-5 inline-flex flex-wrap gap-1.5 p-1 bg-slate-100 rounded-xl"
        >
          {(
            [
              { id: "ttt", label: "टिक-टैक-टो" },
              { id: "math", label: "तेज़ मैथ चैलेंज" },
              { id: "memory", label: "मेमोरी मैच" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeGame === tab.id}
              type="button"
              onClick={() => setActiveGame(tab.id)}
              className={`min-h-[40px] px-4 py-2 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeGame === tab.id
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* GAME 1: Tic-Tac-Toe */}
        {activeGame === "ttt" && (
          <div className="mt-8 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-slate-600 tabular-nums">
              <span>
                आप (X): <strong className="text-indigo-700">{tttStats.wins}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                ड्रॉ: <strong className="text-slate-800">{tttStats.draws}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                कंप्यूटर (O):{" "}
                <strong className="text-rose-600">{tttStats.losses}</strong>
              </span>
            </div>

            <div
              data-testid="ttt-board"
              className="mt-6 grid grid-cols-3 gap-3"
              role="grid"
              aria-label="टिक-टैक-टो बोर्ड"
            >
              {board.map((cell, idx) => {
                const isWinningCell = tttResult.line?.includes(idx) ?? false;
                return (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`खाना ${idx + 1}${cell ? ` (${cell})` : ""}`}
                    disabled={cell !== null || tttResult.winner !== null || isBotThinking}
                    onClick={() => handleTTTCellClick(idx)}
                    className={`w-22 h-22 sm:w-24 sm:h-24 rounded-2xl border text-3xl font-bold flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default ${
                      isWinningCell
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : cell === "X"
                        ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                        : cell === "O"
                        ? "bg-rose-50 border-rose-200 text-rose-600"
                        : "bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-white text-slate-900"
                    }`}
                  >
                    {cell}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 text-center space-y-3">
              <p
                data-testid="ttt-status"
                aria-live="polite"
                className="text-base font-semibold text-slate-800"
              >
                {tttResult.winner === "X"
                  ? "बधाई हो! आप जीत गए।"
                  : tttResult.winner === "O"
                  ? "कंप्यूटर (O) जीत गया! फिर से कोशिश करें।"
                  : tttResult.winner === "DRAW"
                  ? "मैच बराबरी (Draw) पर छूटा!"
                  : isBotThinking
                  ? "कंप्यूटर अपनी चाल चल रहा है..."
                  : "आपकी बारी (X)"}
              </p>
              <button
                type="button"
                onClick={resetTTT}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>फिर से खेलें</span>
              </button>
            </div>
          </div>
        )}

        {/* GAME 2: Fast Math Challenge */}
        {activeGame === "math" && (
          <div className="mt-8 max-w-xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-sm font-semibold tabular-nums">
                <span data-testid="math-score" className="text-slate-800">
                  स्कोर: <strong className="text-indigo-700">{mathScore}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="text-slate-700">
                  लगातार सही: <strong className="text-emerald-700">{mathStreak}</strong>
                </span>
              </div>

              <div className="inline-flex p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: "easy", label: "आसान" },
                    { id: "medium", label: "मध्यम" },
                    { id: "hard", label: "कठिन" },
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleDifficultyChange(d.id)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      difficulty === d.id
                        ? "bg-white text-slate-900 shadow-xs"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 p-6 rounded-2xl border border-slate-200 bg-slate-50/70 text-center">
              <p className="text-xs font-medium text-slate-500">हल करें</p>
              <p
                data-testid="math-problem"
                className="mt-2 text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums"
              >
                {mathProblem.prompt}
              </p>

              <form
                className="mt-6 flex flex-col sm:flex-row gap-3 justify-center"
                onSubmit={(e) => {
                  e.preventDefault();
                  checkMathSubmit();
                }}
              >
                <label htmlFor="mathAnswer" className="sr-only">
                  गणित का उत्तर लिखें
                </label>
                <input
                  id="mathAnswer"
                  type="number"
                  value={mathInput}
                  onChange={(e) => setMathInput(e.target.value)}
                  placeholder="अपना जवाब लिखें..."
                  className="sm:w-48 min-h-[46px] px-4 py-2 bg-white border border-slate-300 rounded-xl text-center text-lg font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <button
                  type="submit"
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  जांचें
                </button>
              </form>

              {mathFeedback && (
                <p
                  role="status"
                  className={`mt-4 text-sm font-semibold ${
                    mathFeedback.type === "ok" ? "text-emerald-700" : "text-rose-700"
                  }`}
                >
                  {mathFeedback.text}
                </p>
              )}
            </div>
          </div>
        )}

        {/* GAME 3: Memory Match */}
        {activeGame === "memory" && (
          <div className="mt-8 flex flex-col items-center">
            <div className="flex flex-wrap items-center justify-center gap-5 text-sm font-medium text-slate-700 tabular-nums">
              <span>
                जोड़ी मिली:{" "}
                <strong className="text-indigo-700">{matchedPairs} / 8</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                कुल चालें: <strong className="text-slate-900">{memMoves}</strong>
              </span>
            </div>

            <div
              data-testid="memory-grid"
              className="mt-6 grid grid-cols-4 gap-3"
            >
              {cards.map((card, idx) => {
                const isRevealed = card.matched || flippedIndices.includes(idx);
                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-label={
                      isRevealed
                        ? `${card.label} कार्ड खुला है`
                        : `मेमोरी कार्ड ${idx + 1}`
                    }
                    disabled={isRevealed || isCheckingPair}
                    onClick={() => handleMemoryCardClick(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border text-2xl sm:text-3xl font-semibold flex items-center justify-center transition-transform duration-150 cursor-pointer disabled:cursor-default ${
                      card.matched
                        ? "bg-emerald-50 border-emerald-400 scale-95"
                        : isRevealed
                        ? "bg-white border-indigo-400 shadow-xs"
                        : "bg-indigo-600 hover:bg-indigo-700 border-indigo-700 text-white"
                    }`}
                  >
                    {isRevealed ? card.symbol : "?"}
                  </button>
                );
              })}
            </div>

            {allMatched && (
              <p
                role="status"
                className="mt-5 text-base font-semibold text-emerald-700 tabular-nums"
              >
                बहुत बढ़िया! आपने सभी 8 जोड़ियाँ {memMoves} चालों में मिला लीं।
              </p>
            )}

            <button
              type="button"
              onClick={resetMemoryGame}
              className="mt-5 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>नया गेम शुरू करें</span>
            </button>
          </div>
        )}
      </div>

      <AchievementsPanel
        progress={progress}
        onResetProgress={onResetProgress}
      />
    </section>
  );
}
