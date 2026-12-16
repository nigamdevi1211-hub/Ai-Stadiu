import { useState } from "react";
import {
  ExternalLink,
  Loader2,
  Search,
  Send,
  ShoppingBag,
  Volume2,
  AlertCircle,
} from "lucide-react";
import {
  buildExternalSearchUrl,
  matchBuiltInKnowledge,
  type SearchPlatform,
} from "../utils/appLogic";
import { speakHindi } from "../utils/sound";

interface ConversationItem {
  id: number;
  question: string;
  answer: string;
  source: "local" | "ai";
}

const SAMPLE_PROMPTS = [
  "आपको किसने बनाया है?",
  "सौर मंडल क्या है?",
  "प्रकाश संश्लेषण कैसे होता है?",
  "कंप्यूटर के जनक कौन हैं?",
];

const EXTERNAL_PLATFORMS: ReadonlyArray<{
  id: SearchPlatform;
  label: string;
  kind: "search" | "shop";
}> = [
  { id: "google", label: "Google पर खोजें", kind: "search" },
  { id: "youtube", label: "YouTube वीडियो", kind: "search" },
  { id: "amazon", label: "Amazon से मंगाएं", kind: "shop" },
  { id: "flipkart", label: "Flipkart से मंगाएं", kind: "shop" },
];

export default function SmartSearchSection() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestAnswer, setLatestAnswer] = useState<string>(
    "नमस्ते! मैं आपका विराज स्मार्ट ऐप हूँ। मुझसे कुछ भी पूछें — जैसे 'आपको किसने बनाया है?' या पढ़ाई से जुड़ा कोई भी सवाल।"
  );
  const [latestQuestion, setLatestQuestion] = useState<string | null>(null);
  const [history, setHistory] = useState<ConversationItem[]>([]);

  async function askAI(overrideQuery?: string) {
    const activeQuery = (overrideQuery ?? query).trim();
    if (!activeQuery) {
      setErrorMsg("कृपया पहले अपना प्रश्न या विषय लिखें।");
      return;
    }

    if (overrideQuery !== undefined) {
      setQuery(overrideQuery);
    }
    setErrorMsg(null);

    // 1. Instant Hindi response for creator identity & common GK curriculum topics
    const builtInReply = matchBuiltInKnowledge(activeQuery);
    if (builtInReply) {
      setLatestQuestion(activeQuery);
      setLatestAnswer(builtInReply);
      setHistory((prev) => [
        {
          id: Date.now(),
          question: activeQuery,
          answer: builtInReply,
          source: "local",
        },
        ...prev.slice(0, 5),
      ]);
      if (activeQuery.includes("किसने बनाया") || activeQuery.toLowerCase().includes("creator")) {
        speakHindi(builtInReply);
      }
      return;
    }

    // 2. Real Gemini API query via server-side /api/ask
    setLoading(true);
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: activeQuery }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok || !data.answer) {
        setErrorMsg(
          data.error || "AI से उत्तर प्राप्त करने में समस्या आई। कृपया पुनः प्रयास करें।"
        );
        return;
      }

      setLatestQuestion(activeQuery);
      setLatestAnswer(data.answer);
      setHistory((prev) => [
        {
          id: Date.now(),
          question: activeQuery,
          answer: data.answer!,
          source: "ai",
        },
        ...prev.slice(0, 5),
      ]);
    } catch {
      setErrorMsg("नेटवर्क कनेक्शन की समस्या है। कृपया इंटरनेट जांचकर दोबारा प्रयास करें।");
    } finally {
      setLoading(false);
    }
  }

  function handleEmptyExternalClick() {
    if (!query.trim()) {
      setErrorMsg("बाहरी खोज या शॉपिंग के लिए कृपया पहले ऊपर कुछ लिखें।");
    }
  }

  return (
    <section aria-labelledby="search-heading" className="space-y-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl">
          <h1
            id="search-heading"
            className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight text-balance"
          >
            विराज AI सहायक और स्मार्ट सर्च
          </h1>
          <p className="mt-2 text-slate-600 text-base leading-relaxed">
            पढ़ाई, विज्ञान, सामान्य ज्ञान से जुड़ा कोई भी प्रश्न हिंदी या अंग्रेज़ी में पूछें, या
            नीचे दिए विकल्पों से सीधे वेब और शॉपिंग साइट पर खोजें।
          </p>
        </div>

        <form
          className="mt-6 flex flex-col sm:flex-row gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            askAI();
          }}
        >
          <label htmlFor="userQuery" className="sr-only">
            अपना सवाल या सामान का नाम लिखें
          </label>
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              id="userQuery"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="यहाँ अपना सवाल या सामान का नाम लिखें..."
              className="w-full min-h-[46px] pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>सोच रहा हूँ...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>पूछें</span>
              </>
            )}
          </button>
        </form>

        {/* Sample quick prompt buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">
            त्वरित प्रश्न:
          </span>
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => askAI(sample)}
              className="px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Validation or API Error Feedback */}
        {errorMsg && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-sm"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">ध्यान दें</p>
              <p className="mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* AI Output Area (clean hairline border, no thick left accent stripe) */}
        <div
          id="aiOutput"
          data-testid="ai-output"
          aria-live="polite"
          className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
            <div className="text-xs font-medium text-slate-500">
              {latestQuestion ? (
                <span>
                  प्रश्न: <strong className="text-slate-800">{latestQuestion}</strong>
                </span>
              ) : (
                <span>विराज AI सहायक</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => speakHindi(latestAnswer)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="उत्तर सुनें"
            >
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>सुनें</span>
            </button>
          </div>
          <p className="mt-3 text-slate-800 text-base leading-relaxed whitespace-pre-line">
            {latestAnswer}
          </p>
        </div>

        {/* External Search & Shopping Links */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <p className="text-xs font-medium text-slate-500 mb-3">
            वेब सर्च और शॉपिंग लिंक
          </p>
          <div className="flex flex-wrap gap-2.5">
            {EXTERNAL_PLATFORMS.map((platform) => {
              const url = buildExternalSearchUrl(platform.id, query);
              const Icon = platform.kind === "shop" ? ShoppingBag : ExternalLink;

              if (!url) {
                return (
                  <button
                    key={platform.id}
                    type="button"
                    onClick={handleEmptyExternalClick}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Icon className="w-4 h-4 text-slate-500" aria-hidden="true" />
                    <span>{platform.label}</span>
                  </button>
                );
              }

              return (
                <a
                  key={platform.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-indigo-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Icon className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <span>{platform.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Questions in Session */}
      {history.length > 1 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            पिछले पूछे गए प्रश्न
          </h2>
          <div className="divide-y divide-slate-200">
            {history.slice(1).map((item) => (
              <div key={item.id} className="py-3.5 first:pt-0 last:pb-0">
                <p className="text-sm font-semibold text-slate-900">
                  {item.question}
                </p>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
