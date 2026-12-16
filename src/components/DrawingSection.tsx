import { useEffect, useRef, useState } from "react";
import { Download, Eraser, Paintbrush, Trash2, Undo2 } from "lucide-react";

const PRESET_COLORS = [
  { hex: "#4f46e5", name: "नीला (Indigo)" },
  { hex: "#0f172a", name: "काला (Black)" },
  { hex: "#dc2626", name: "लाल (Red)" },
  { hex: "#059669", name: "हरा (Green)" },
  { hex: "#d97706", name: "नारंगी (Amber)" },
  { hex: "#db2777", name: "गुलाबी (Pink)" },
];

export default function DrawingSection() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [brushColor, setBrushColor] = useState("#4f46e5");
  const [brushSize, setBrushSize] = useState(5);
  const [tool, setTool] = useState<"brush" | "eraser">("brush");
  const [canUndo, setCanUndo] = useState(false);

  // Initialize crisp white canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    historyRef.current = [ctx.getImageData(0, 0, canvas.width, canvas.height)];
    setCanUndo(false);
  }, []);

  function getCanvasCoords(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  function saveSnapshot() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    historyRef.current = [...historyRef.current.slice(-19), snapshot];
    setCanUndo(historyRef.current.length > 1);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const point = getCanvasCoords(e);
    isDrawingRef.current = true;
    lastPointRef.current = point;

    ctx.beginPath();
    ctx.arc(
      point.x,
      point.y,
      (tool === "eraser" ? Math.max(brushSize * 2, 12) : brushSize) / 2,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = tool === "eraser" ? "#ffffff" : brushColor;
    ctx.fill();
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const current = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(current.x, current.y);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : brushColor;
    ctx.lineWidth = tool === "eraser" ? Math.max(brushSize * 2, 12) : brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    lastPointRef.current = current;
  }

  function handlePointerUp() {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    saveSnapshot();
  }

  function handleUndo() {
    if (historyRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const trimmed = historyRef.current.slice(0, -1);
    historyRef.current = trimmed;
    ctx.putImageData(trimmed[trimmed.length - 1], 0, 0);
    setCanUndo(trimmed.length > 1);
  }

  function handleClear() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveSnapshot();
  }

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = "viraj-smart-drawing.png";
    link.href = url;
    link.click();
  }

  return (
    <section aria-labelledby="draw-heading" className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <h1
              id="draw-heading"
              className="text-2xl font-semibold text-slate-900"
            >
              डिजिटल ड्राइंग बोर्ड
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              रंग और ब्रश चुनें, चित्र बनाएं और PNG के रूप में सेव करें।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-45 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
              <span>पूर्ववत</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>साफ़ करें</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>सेव करें</span>
            </button>
          </div>
        </div>

        {/* Drawing Toolbar */}
        <div className="mt-5 flex flex-wrap items-center gap-5">
          {/* Brush / Eraser Toggle */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setTool("brush")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tool === "brush"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Paintbrush className="w-4 h-4" aria-hidden="true" />
              <span>ब्रश</span>
            </button>
            <button
              type="button"
              onClick={() => setTool("eraser")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                tool === "eraser"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eraser className="w-4 h-4" aria-hidden="true" />
              <span>इरेज़र</span>
            </button>
          </div>

          {/* Preset Swatches + Color Picker */}
          <div className="flex items-center gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-label={c.name}
                onClick={() => {
                  setBrushColor(c.hex);
                  setTool("brush");
                }}
                style={{ backgroundColor: c.hex }}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  tool === "brush" && brushColor === c.hex
                    ? "border-slate-900 scale-110"
                    : "border-white ring-1 ring-slate-300"
                }`}
              />
            ))}
            <label className="inline-flex items-center gap-1.5 ml-1 text-xs font-medium text-slate-600">
              <span>अन्य रंग</span>
              <input
                type="color"
                aria-label="कस्टम रंग चुनें"
                value={brushColor}
                onChange={(e) => {
                  setBrushColor(e.target.value);
                  setTool("brush");
                }}
                className="w-8 h-8 rounded border border-slate-300 cursor-pointer bg-white"
              />
            </label>
          </div>

          {/* Brush Size Slider with explicit numeric label */}
          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <span className="tabular-nums whitespace-nowrap">
              ब्रश साइज़: {brushSize} px
            </span>
            <input
              type="range"
              min={1}
              max={30}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-28 accent-indigo-600 cursor-pointer"
            />
          </label>
        </div>

        {/* Canvas */}
        <div className="mt-5">
          <canvas
            ref={canvasRef}
            data-testid="drawing-canvas"
            width={960}
            height={480}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-auto block bg-white border border-slate-300 rounded-xl touch-none cursor-crosshair"
          />
        </div>
      </div>
    </section>
  );
}
