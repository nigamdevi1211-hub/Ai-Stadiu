import { useState } from "react";
import { CheckCircle2, RotateCcw, Volume2, XCircle, ArrowRight } from "lucide-react";
import {
  GK_HISTORY_FACTS,
  GRAMMAR_TOPICS,
  QUIZ_QUESTIONS,
  SCIENCE_FACTS,
} from "../data/studyContent";
import type { PlayerProgress, ProgressEvent } from "../utils/achievements";
import { generateMultiplicationTable } from "../utils/appLogic";
import { playTone, speakHindi } from "../utils/sound";

type SubjectTab = "science" | "gk" | "grammar";

const PRESET_TABLES = [2, 5, 12, 15, 19, 25];

interface StudySectionProps {
  progress: PlayerProgress;
  onRecordEvent: (event: ProgressEvent) => void;
}

export default function StudySection({
  progress,
  onRecordEvent,
}: StudySectionProps) {
  const [tableInput, setTableInput] = useState("12");
  const [activeTableNum, setActiveTableNum] = useState(12);
  const [tableError, setTableError] = useState<string | null>(null);
  const [subjectTab, setSubjectTab] = useState<SubjectTab>("science");

  // Quiz State
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const tableRows = generateMultiplicationTable(activeTableNum);
  const currentQuestion = QUIZ_QUESTIONS[quizIndex];

  function handleGenerateTable(override?: number) {
    const val = override ?? Number(tableInput);
    if (!Number.isFinite(val) || val < 1 || val > 1000) {
      setTableError("कृपया 1 से 1000 के बीच की कोई संख्या लिखें।");
      return;
    }
    const clean = Math.floor(val);
    setTableError(null);
    setTableInput(String(clean));
    setActiveTableNum(clean);
  }

  function speakTable() {
    const text = tableRows
      .map((r) => `${activeTableNum} गुना ${r.multiplier} बराबर ${r.product}`)
      .join("। ");
    speakHindi(text);
  }

  function handleOptionClick(optIdx: number) {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);
    setAnsweredCount((c) => c + 1);
    if (optIdx === currentQuestion.correctIndex) {
      const nextSessionScore = quizScore + 1;
      setQuizScore(nextSessionScore);
      onRecordEvent({ type: "quiz_correct", sessionScore: nextSessionScore });
      playTone("match");
    } else {
      playTone("wrong");
    }
  }

  function handleNextQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  }

  function handleResetQuiz() {
    setSelectedOption(null);
    setQuizIndex(0);
    setQuizScore(0);
    setAnsweredCount(0);
  }

  const activeFacts =
    subjectTab === "science"
      ? SCIENCE_FACTS
      : subjectTab === "gk"
      ? GK_HISTORY_FACTS
      : GRAMMAR_TOPICS;

  return (
    <section aria-labelledby="study-heading" className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Math Table Generator */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col">
          <h1
            id="study-heading"
            className="text-xl font-semibold text-slate-900"
          >
            गणित — पहाड़ा (Table) जनरेटर
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            1 से 1000 तक किसी भी संख्या का पहाड़ा तुरंत देखें।
          </p>

          <form
            className="mt-4 flex gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerateTable();
            }}
          >
            <label htmlFor="tableNum" className="sr-only">
              पहाड़ा की संख्या
            </label>
            <input
              id="tableNum"
              type="number"
              min={1}
              max={1000}
              value={tableInput}
              onChange={(e) => {
                setTableInput(e.target.value);
                if (tableError) setTableError(null);
              }}
              className="w-28 min-h-[44px] px-3 py-2 border border-slate-300 rounded-xl text-slate-900 font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-600"
            />
            <button
              type="submit"
              className="flex-1 min-h-[44px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              पहाड़ा देखें
            </button>
          </form>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESET_TABLES.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleGenerateTable(num)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg tabular-nums transition-colors cursor-pointer ${
                  activeTableNum === num
                    ? "bg-indigo-100 text-indigo-800"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {num} का पहाड़ा
              </button>
            ))}
          </div>

          {tableError && (
            <p role="alert" className="mt-3 text-sm text-rose-600 font-medium">
              {tableError}
            </p>
          )}

          <div
            data-testid="table-result"
            className="mt-5 pt-4 border-t border-slate-200"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-slate-800 tabular-nums">
                {activeTableNum} का पहाड़ा
              </span>
              <button
                type="button"
                onClick={speakTable}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>सुनें</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:text-base font-medium text-slate-800 tabular-nums">
              {tableRows.map((row) => (
                <div
                  key={row.multiplier}
                  className="py-1.5 border-b border-slate-100 flex justify-between"
                >
                  <span className="text-slate-600">
                    {activeTableNum} × {row.multiplier}
                  </span>
                  <span className="font-semibold text-indigo-700">
                    = {row.product}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Subjects Explorer */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
            <h2 className="text-xl font-semibold text-slate-900">
              सभी विषयों के मुख्य नोट्स
            </h2>
            <div
              role="tablist"
              aria-label="विषय चुनें"
              className="inline-flex p-1 bg-slate-100 rounded-xl self-start"
            >
              {(
                [
                  { id: "science", label: "विज्ञान" },
                  { id: "gk", label: "सामान्य ज्ञान" },
                  { id: "grammar", label: "व्याकरण" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={subjectTab === tab.id}
                  type="button"
                  onClick={() => setSubjectTab(tab.id)}
                  className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    subjectTab === tab.id
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 divide-y divide-slate-200 flex-1">
            {activeFacts.map((fact) => (
              <div key={fact.title} className="py-4 first:pt-2 last:pb-0">
                <h3 className="text-base font-semibold text-slate-900">
                  {fact.title}
                </h3>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {fact.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Quiz Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              ज्ञान परीक्षा (Quick Quiz)
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 tabular-nums">
              {currentQuestion.subject} · प्रश्न {quizIndex + 1} /{" "}
              {QUIZ_QUESTIONS.length} · बेस्ट स्कोर: {progress.quizBestScore}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span
              data-testid="quiz-score"
              className="text-sm font-semibold text-slate-800 tabular-nums"
            >
              सही उत्तर: {quizScore} / {answeredCount}
            </span>
            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>रीसेट</span>
            </button>
          </div>
        </div>

        <p
          data-testid="quiz-question"
          className="mt-5 text-lg sm:text-xl font-semibold text-slate-900"
        >
          {currentQuestion.question}
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === currentQuestion.correctIndex;
            const showResult = selectedOption !== null;

            let btnStyle =
              "border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-800";
            if (showResult && isCorrect) {
              btnStyle =
                "border-emerald-600 bg-emerald-50 text-emerald-900 font-semibold";
            } else if (showResult && isSelected && !isCorrect) {
              btnStyle = "border-rose-500 bg-rose-50 text-rose-900";
            } else if (showResult) {
              btnStyle = "border-slate-200 bg-slate-50 text-slate-500";
            }

            return (
              <button
                key={option}
                type="button"
                disabled={showResult}
                onClick={() => handleOptionClick(idx)}
                className={`min-h-[48px] px-4 py-3 text-left rounded-xl border text-sm sm:text-base transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <span>{option}</span>
                {showResult && isCorrect && (
                  <CheckCircle2
                    className="w-5 h-5 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                )}
                {showResult && isSelected && !isCorrect && (
                  <XCircle
                    className="w-5 h-5 text-rose-600 shrink-0"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {selectedOption !== null && (
          <div
            role="status"
            className={`mt-5 p-4 rounded-xl border text-sm sm:text-base flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              selectedOption === currentQuestion.correctIndex
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                : "border-rose-200 bg-rose-50/70 text-rose-900"
            }`}
          >
            <div>
              <p className="font-semibold flex items-center gap-2">
                {selectedOption === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>शाबाश! बिल्कुल सही उत्तर।</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-rose-600" aria-hidden="true" />
                    <span>
                      गलत उत्तर। सही जवाब:{" "}
                      {currentQuestion.options[currentQuestion.correctIndex]}
                    </span>
                  </>
                )}
              </p>
              <p className="mt-1 text-slate-700">{currentQuestion.explanation}</p>
            </div>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>अगला प्रश्न</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
