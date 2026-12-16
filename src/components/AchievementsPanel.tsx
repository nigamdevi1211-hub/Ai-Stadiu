import { Award, CheckCircle2, Lock, RotateCcw, Trophy } from "lucide-react";
import { ACHIEVEMENTS, type PlayerProgress } from "../utils/achievements";

interface AchievementsPanelProps {
  progress: PlayerProgress;
  onResetProgress: () => void;
}

export default function AchievementsPanel({
  progress,
  onResetProgress,
}: AchievementsPanelProps) {
  const unlockedSet = new Set(progress.unlockedIds);

  return (
    <div
      data-testid="achievements-panel"
      className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
            <Trophy className="w-5 h-5 text-indigo-700" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              स्कोरबोर्ड और उपलब्धियाँ
            </h2>
            <p className="text-sm text-slate-500 tabular-nums">
              कुल अंक: <strong className="text-slate-900">{progress.totalPoints}</strong>
              <span aria-hidden="true" className="mx-2">·</span>
              अनलॉक पुरस्कार:{" "}
              <strong className="text-indigo-700">
                {progress.unlockedIds.length} / {ACHIEVEMENTS.length}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>प्रगति रीसेट करें</span>
        </button>
      </div>

      {/* High-Score Summary Strip */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">क्विज़ बेस्ट स्कोर</p>
          <p
            data-testid="stat-quiz-best"
            className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
          >
            {progress.quizBestScore}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">मैथ हाई स्कोर</p>
          <p
            data-testid="stat-math-best"
            className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
          >
            {progress.mathBestScore}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">टिक-टैक-टो जीत</p>
          <p
            data-testid="stat-ttt-wins"
            className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
          >
            {progress.tttWins}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-slate-500">मेमोरी बेस्ट चालें</p>
          <p
            data-testid="stat-memory-best"
            className="mt-1 text-2xl font-bold text-slate-900 tabular-nums"
          >
            {progress.memoryBestMoves !== null ? progress.memoryBestMoves : "—"}
          </p>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = unlockedSet.has(ach.id);
          return (
            <div
              key={ach.id}
              data-unlocked={unlocked ? "true" : "false"}
              className={`rounded-xl border p-4 transition-colors ${
                unlocked
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-slate-200 bg-slate-50/60 opacity-80"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {unlocked ? (
                    <Award
                      className="w-5 h-5 text-emerald-700 shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock
                      className="w-4 h-4 text-slate-400 shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <h3 className="text-sm font-semibold text-slate-900">
                    {ach.title}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    unlocked ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {unlocked && (
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {unlocked ? "अनलॉक" : "बाकी"}
                </span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                {ach.description}
              </p>
              <p className="mt-2.5 text-xs font-medium text-slate-500 tabular-nums">
                {ach.tier} पुरस्कार · +{ach.rewardPoints} अंक
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
