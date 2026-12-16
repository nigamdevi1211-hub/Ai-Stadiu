import { useEffect, useState } from "react";
import { Award, X } from "lucide-react";
import SmartSearchSection from "./components/SmartSearchSection";
import StudySection from "./components/StudySection";
import GamesSection from "./components/GamesSection";
import DrawingSection from "./components/DrawingSection";
import AchievementsPanel from "./components/AchievementsPanel";
import {
  applyProgressEvent,
  createInitialProgress,
  loadProgress,
  saveProgress,
  type AchievementDef,
  type PlayerProgress,
  type ProgressEvent,
} from "./utils/achievements";
import { CREATOR_RESPONSE } from "./utils/appLogic";
import { speakHindi } from "./utils/sound";

type AppTab = "search" | "study" | "games" | "draw";

const NAV_TABS: ReadonlyArray<{ id: AppTab; label: string }> = [
  { id: "search", label: "स्मार्ट सर्च" },
  { id: "study", label: "पढ़ाई" },
  { id: "games", label: "गेम ज़ोन" },
  { id: "draw", label: "ड्राइंग बोर्ड" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("search");
  const [showCreatorNotice, setShowCreatorNotice] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [unlockedToast, setUnlockedToast] = useState<AchievementDef | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  function handleRecordEvent(event: ProgressEvent) {
    setProgress((current) => {
      const { nextProgress, newlyUnlocked } = applyProgressEvent(current, event);
      if (newlyUnlocked.length > 0) {
        setUnlockedToast(newlyUnlocked[0]);
      }
      return nextProgress;
    });
  }

  function handleResetProgress() {
    const fresh = createInitialProgress();
    setProgress(fresh);
    setUnlockedToast(null);
  }

  function announceCreator() {
    setShowCreatorNotice(true);
    speakHindi("मुझे विराज कुमार ने बनाया है!");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab("search")}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600 rounded"
          >
            विराज स्मार्ट ऐप
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="मुख्य नेविगेशन"
            className="hidden md:flex items-center gap-6"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`py-1.5 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    isActive
                      ? "border-indigo-600 text-indigo-700"
                      : "border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={announceCreator}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              निर्माता: विराज कुमार
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Section Navigation (non-sticky so sticky height stays < 7% of viewport) */}
      <nav
        aria-label="मोबाइल नेविगेशन"
        className="md:hidden bg-white border-b border-slate-200 px-3 py-2"
      >
        <div className="grid grid-cols-4 gap-1.5">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`min-h-[42px] px-2 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap truncate cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-blocking Creator Announcement Banner */}
      {showCreatorNotice && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            data-testid="creator-notice"
            className="flex items-center justify-between gap-4 px-5 py-3.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-950 text-sm sm:text-base"
          >
            <p className="font-medium">{CREATOR_RESPONSE}</p>
            <button
              type="button"
              onClick={() => setShowCreatorNotice(false)}
              aria-label="सूचना बंद करें"
              className="p-1.5 rounded-lg text-indigo-700 hover:bg-indigo-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Achievement Unlocked Toast */}
      {unlockedToast && (
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div
            role="status"
            data-testid="achievement-toast"
            className="flex items-center justify-between gap-4 px-5 py-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-950 text-sm sm:text-base"
          >
            <div className="flex items-center gap-3">
              <Award className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
              <p className="font-medium tabular-nums">
                नई उपलब्धि अनलॉक: <strong>{unlockedToast.title}</strong> (+
                {unlockedToast.rewardPoints} बोनस अंक)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUnlockedToast(null)}
              aria-label="उपलब्धि सूचना बंद करें"
              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === "search" && <SmartSearchSection />}
        {activeTab === "study" && (
          <div className="space-y-8">
            <StudySection
              progress={progress}
              onRecordEvent={handleRecordEvent}
            />
            <AchievementsPanel
              progress={progress}
              onResetProgress={handleResetProgress}
            />
          </div>
        )}
        {activeTab === "games" && (
          <GamesSection
            progress={progress}
            onRecordEvent={handleRecordEvent}
            onResetProgress={handleResetProgress}
          />
        )}
        {activeTab === "draw" && <DrawingSection />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>विराज स्मार्ट ऐप · निर्माता: विराज कुमार</span>
          <span className="tabular-nums">
            कुल अंक: {progress.totalPoints} · उपलब्धियाँ: {progress.unlockedIds.length} / 6
          </span>
        </div>
      </footer>
    </div>
  );
}
