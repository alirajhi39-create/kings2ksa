import React, { useState } from "react";
import { X, Trophy, Timer, HelpCircle } from "lucide-react";
import { sound } from "../../utils/soundService";

export interface CompetitionConfig {
  mode: "single" | "multi" | "teams";
  classrooms: string[];
  questionCount: number;
  secondsPerQuestion: number;
  pin: string;
}

interface CompetitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunch: (config: CompetitionConfig) => void;
  availableClassrooms: string[];
  defaultClassroom?: string;
}

export const CompetitionModal: React.FC<CompetitionModalProps> = ({
  isOpen,
  onClose,
  onLaunch,
  availableClassrooms,
  defaultClassroom = "شعبة أ",
}) => {
  const [mode, setMode] = useState<"single" | "multi" | "teams">("single");
  const [selectedClassroom, setSelectedClassroom] = useState<string>(defaultClassroom);
  const [selectedMultiClasses, setSelectedMultiClasses] = useState<string[]>([...availableClassrooms]);
  const [customClass, setCustomClass] = useState("");
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState<number>(20);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleToggleMultiClass = (cls: string) => {
    sound.playClick();
    if (selectedMultiClasses.includes(cls)) {
      if (selectedMultiClasses.length <= 1) return;
      setSelectedMultiClasses((prev) => prev.filter((c) => c !== cls));
    } else {
      setSelectedMultiClasses((prev) => [...prev, cls]);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();

    let targetClasses: string[] = [];
    if (mode === "single" || mode === "teams") {
      const cls = customClass.trim() || selectedClassroom;
      if (!cls) {
        setError("يرجى اختيار الشعبة المخصصة للمسابقة");
        return;
      }
      targetClasses = [cls];
    } else {
      if (selectedMultiClasses.length < 2) {
        setError("اختر شعبتين على الأقل للتحدي بين الشعب");
        return;
      }
      targetClasses = selectedMultiClasses;
    }

    // Generate clean 6-digit PIN
    const generatedPin = Math.floor(100000 + Math.random() * 900000).toString();

    onLaunch({
      mode,
      classrooms: targetClasses,
      questionCount,
      secondsPerQuestion,
      pin: generatedPin,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-emerald-200 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 left-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center border-b border-emerald-100 pb-4">
          <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-2xl shadow-md text-[#0b4f3f]">
            <Trophy className="h-7 w-7 text-[#0b4f3f]" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#0b4f3f]">
            تحديد نوع التحدي للمسابقة وإعداد المسابقة
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500">
            أعدّ تحدياً حماسياً بين طلاب الصف السادس الابتدائي في درس ملوك المملكة العربية السعودية
          </p>
        </div>

        <form onSubmit={handleCreate} className="mt-6 space-y-6">
          {/* 1. Mode Chooser (3 distinct choices) */}
          <div>
            <label className="block text-sm font-black text-[#0b4f3f] mb-2 flex items-center gap-1.5">
              <span>١. نوع المشاركة في المسابقة:</span>
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {/* Option 1: Single Classroom (All students individually - NO GROUPS) */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMode("single");
                  setError("");
                }}
                className={`rounded-2xl border-2 p-3.5 text-right transition cursor-pointer flex flex-col justify-between ${
                  mode === "single"
                    ? "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f] shadow-md ring-2 ring-[#0f766e]/30"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-black text-sm sm:text-base">
                    <span>🎯</span>
                    <span>جميع طلاب شعبة واحدة</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    تنافس فردي بين جميع طلاب الشعبة (بدون تقسيم لمجموعتين)
                  </p>
                </div>
                {mode === "single" && (
                  <span className="mt-2 inline-block rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white w-fit">
                    محدد ✓
                  </span>
                )}
              </button>

              {/* Option 2: Multi-Classroom */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMode("multi");
                  if (selectedMultiClasses.length < 2 && availableClassrooms.length >= 2) {
                    setSelectedMultiClasses([...availableClassrooms]);
                  }
                  setError("");
                }}
                className={`rounded-2xl border-2 p-3.5 text-right transition cursor-pointer flex flex-col justify-between ${
                  mode === "multi"
                    ? "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f] shadow-md ring-2 ring-[#0f766e]/30"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-black text-sm sm:text-base">
                    <span>🏫</span>
                    <span>منافسة بين الشُّعب</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    تحدٍّ بين شعبتين أو أكثر مع مقارنة مجموع كل شعبة
                  </p>
                </div>
                {mode === "multi" && (
                  <span className="mt-2 inline-block rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white w-fit">
                    محدد ✓
                  </span>
                )}
              </button>

              {/* Option 3: Two Groups Whiteboard */}
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setMode("teams");
                  setError("");
                }}
                className={`rounded-2xl border-2 p-3.5 text-right transition cursor-pointer flex flex-col justify-between ${
                  mode === "teams"
                    ? "border-[#0f766e] bg-[#e6f6f3] text-[#0b4f3f] shadow-md ring-2 ring-[#0f766e]/30"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-1.5 font-black text-sm sm:text-base">
                    <span>👥</span>
                    <span>تحدي المجموعتين (فريقين)</span>
                  </div>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    تقسيم الصف لفريقين على السبورة (الصفا × المروة)
                  </p>
                </div>
                {mode === "teams" && (
                  <span className="mt-2 inline-block rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white w-fit">
                    محدد ✓
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* 2. Classroom(s) Selection */}
          {mode === "single" || mode === "teams" ? (
            <div className="rounded-2xl border border-emerald-200 bg-[#e6f6f3]/40 p-4 space-y-3">
              <label className="block text-sm font-black text-[#0b4f3f]">
                ٢. اختر الشعبة المخصصة لها المسابقة:
              </label>
              <div className="flex flex-wrap gap-2">
                {availableClassrooms.map((cls, idx) => {
                  const isSelected = !customClass.trim() && selectedClassroom === cls;
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        setSelectedClassroom(cls);
                        setCustomClass("");
                        setError("");
                      }}
                      className={`rounded-xl border-2 px-4 py-2 font-black transition cursor-pointer ${
                        isSelected
                          ? "border-[#0f766e] bg-[#0f766e] text-white shadow-xs"
                          : "border-emerald-200 bg-white text-[#0b4f3f] hover:bg-emerald-50"
                      }`}
                    >
                      {idx === 0 ? "🅰️" : idx === 1 ? "🅱️" : "🏫"} {cls}
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  أو اكتب اسم شعبة أخرى (اختياري):
                </label>
                <input
                  type="text"
                  value={customClass}
                  onChange={(e) => {
                    setCustomClass(e.target.value);
                    setError("");
                  }}
                  placeholder="مثال: ثالث / ٣"
                  className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-bold outline-none focus:border-[#0f766e]"
                />
              </div>

              <p className="text-xs font-bold text-emerald-800 bg-white p-2.5 rounded-xl border border-emerald-100">
                {mode === "single" ? (
                  <>
                    ✅ ستكون المسابقة تنافساً فردياً بين جميع طلاب{" "}
                    <span className="font-black">«{customClass.trim() || selectedClassroom}»</span>{" "}
                    <b>دون تقسيمهم لمجموعتين</b>.
                  </>
                ) : (
                  <>
                    ✅ سيتم تقسيم طلاب{" "}
                    <span className="font-black">«{customClass.trim() || selectedClassroom}»</span>{" "}
                    إلى فريقين على السبورة.
                  </>
                )}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-black text-amber-950">
                  ٢. حدّد الشُّعب المتنافسة ({selectedMultiClasses.length} مختارة):
                </label>
                <button
                  type="button"
                  onClick={() => setSelectedMultiClasses([...availableClassrooms])}
                  className="text-xs font-black text-emerald-700 hover:underline cursor-pointer"
                >
                  تحديد الكل
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableClassrooms.map((cls) => {
                  const isChecked = selectedMultiClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => handleToggleMultiClass(cls)}
                      className={`rounded-xl border-2 px-4 py-2 font-black transition cursor-pointer ${
                        isChecked
                          ? "border-[#0f766e] bg-[#0f766e] text-white shadow-xs"
                          : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"
                      }`}
                    >
                      {isChecked ? "☑️" : "⬜"} {cls}
                    </button>
                  );
                })}
              </div>

              {selectedMultiClasses.length >= 2 && (
                <p className="text-xs font-bold text-amber-900 bg-white p-2.5 rounded-xl border border-amber-200">
                  🏆 ستجري المنافسة الحماسية بين: {selectedMultiClasses.join(" × ")}
                </p>
              )}
            </div>
          )}

          {/* 3. Question Count & Timer */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-4">
              <label className="block text-sm font-black text-[#0b4f3f] mb-2 flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-emerald-600" />
                <span>عدد أسئلة المسابقة:</span>
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-emerald-200 bg-white px-3 py-2.5 text-base font-bold outline-none focus:border-[#0f766e]"
              >
                {[6, 8, 10, 12, 14, 16].map((cnt) => (
                  <option key={cnt} value={cnt}>
                    {cnt} أسئلة
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black text-[#0b4f3f] flex items-center gap-1.5">
                  <Timer className="h-4 w-4 text-amber-600" />
                  <span>زمن كل سؤال:</span>
                </label>
                <span className="text-xs font-black rounded-md bg-amber-100 px-2 py-0.5 text-amber-900">
                  {secondsPerQuestion} ثانية
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={60}
                step={5}
                value={secondsPerQuestion}
                onChange={(e) => setSecondsPerQuestion(Number(e.target.value))}
                className="w-full accent-emerald-600 cursor-pointer mt-3"
              />
              <div className="flex justify-between text-[11px] text-slate-400 font-bold mt-1">
                <span>10 ثوانٍ</span>
                <span>30 ثانية</span>
                <span>60 ثانية</span>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs font-black text-rose-600 bg-rose-50 p-2.5 rounded-xl">{error}</p>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-emerald-100">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="btn-ghost py-3 px-5 text-sm cursor-pointer"
            >
              إلغاء
            </button>

            <button
              type="submit"
              className="btn-primary py-3.5 px-7 text-base font-black shadow-lg cursor-pointer"
            >
              <span>
                {mode === "single"
                  ? "🚀 بدء مسابقة طلاب الشعبة (فردي)"
                  : mode === "multi"
                  ? "🚀 بدء مسابقة الشُّعب"
                  : "🚀 بدء مسابقة المجموعتين على السبورة"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
