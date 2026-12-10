import React, { useState } from "react";
import {
  X,
  Save,
  Award,
  Sparkles,
  ClipboardCheck,
  Check,
} from "lucide-react";
import {
  StudentRecord,
  HAJJ_STATIONS,
  TOTAL_MAX_POINTS,
  StudentAttemptDetail,
} from "../../data/hajjLessonData";
import { sound } from "../../utils/soundService";

interface EditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentRecord;
  onSave: (updated: StudentRecord) => void;
}

export const EditStudentModal: React.FC<EditStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  onSave,
}) => {
  const [name, setName] = useState(student.name);
  const [classroom, setClassroom] = useState(student.classroom);
  const [points, setPoints] = useState(student.points);
  const [attempts, setAttempts] = useState(student.attempts || 1);
  const [status, setStatus] = useState<"مكتمل" | "قيد التنفيذ" | "لم يبدأ">(student.status);

  // Selected stations completed (1 to 12)
  const [completedStationIds, setCompletedStationIds] = useState<number[]>(() => {
    if (student.completedStations >= 12) {
      return HAJJ_STATIONS.map((s) => s.id);
    }
    const idsFromResults = Object.keys(student.stationResults || {}).map(Number);
    if (idsFromResults.length > 0) return idsFromResults;
    return HAJJ_STATIONS.slice(0, student.completedStations).map((s) => s.id);
  });

  // Final assessment state
  const [hasFinalAssessment, setHasFinalAssessment] = useState<boolean>(() => {
    return !!student.finalAssessment || student.isCompleted;
  });
  const [assessmentScore, setAssessmentScore] = useState<number>(() => {
    return student.finalAssessment?.score ?? (student.isCompleted ? 20 : 20);
  });
  const [assessmentDate, setAssessmentDate] = useState<string>(() => {
    return student.finalAssessment?.date ?? new Date().toLocaleDateString("ar-SA");
  });
  const [assessmentNotes, setAssessmentNotes] = useState<string>(() => {
    return student.finalAssessment?.notes ?? "متقن ومجتاز للتقويم الختامي بنجاح";
  });

  const [notice, setNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  // Toggle specific station
  const toggleStation = (stationId: number) => {
    sound.playClick();
    setCompletedStationIds((prev) => {
      const next = prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId];
      
      // Auto-update points based on selected stations
      const autoPoints = next.reduce((acc, id) => {
        const st = HAJJ_STATIONS.find((s) => s.id === id);
        return acc + (st?.maxPoints || 0);
      }, 0);
      setPoints(autoPoints);

      // Auto-adjust status
      if (next.length === 12) {
        setStatus("مكتمل");
      } else if (next.length > 0) {
        setStatus("قيد التنفيذ");
      } else {
        setStatus("لم يبدأ");
      }

      return next;
    });
  };

  // Quick Action 1: Mark as 100% Completed
  const handleSetCompleted = () => {
    sound.playCorrect();
    const allIds = HAJJ_STATIONS.map((s) => s.id);
    setCompletedStationIds(allIds);
    setPoints(TOTAL_MAX_POINTS);
    setStatus("مكتمل");
    setHasFinalAssessment(true);
    setAssessmentScore(20);
    setNotice("✅ تم ضبط جميع المحطات الـ 12 والنقاط 140 والتقويم الختامي والحالة إلى: مكتمل!");
    setTimeout(() => setNotice(null), 3500);
  };

  // Quick Action 2: Maximize Final Assessment
  const handleSetFullAssessment = () => {
    sound.playCorrect();
    setHasFinalAssessment(true);
    setAssessmentScore(20);
    setNotice("✅ تم ضبط درجة التقويم الختامي كاملة (20 / 20)!");
    setTimeout(() => setNotice(null), 3500);
  };

  // Handle Save
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playCorrect();

    const isDone = status === "مكتمل" || completedStationIds.length === 12;

    // Build new station results
    const newStationResults: Record<number, { points: number; tries: number; firstTryCorrect: boolean }> = {
      ...(student.stationResults || {}),
    };

    completedStationIds.forEach((id) => {
      const st = HAJJ_STATIONS.find((s) => s.id === id);
      if (!newStationResults[id]) {
        newStationResults[id] = {
          points: st?.maxPoints || 10,
          tries: 1,
          firstTryCorrect: true,
        };
      }
    });

    // Remove unselected stations
    Object.keys(newStationResults).forEach((k) => {
      const numKey = Number(k);
      if (!completedStationIds.includes(numKey)) {
        delete newStationResults[numKey];
      }
    });

    // Update history
    const history: StudentAttemptDetail[] = student.attemptHistory ? [...student.attemptHistory] : [];
    if (history.length === 0) {
      history.push({
        id: `att-${student.id}-edit-${Date.now()}`,
        attemptNumber: attempts,
        date: "اليوم",
        points: Math.min(TOTAL_MAX_POINTS, points),
        maxPoints: TOTAL_MAX_POINTS,
        completedStations: completedStationIds.length,
        status,
        duration: "الحصة الصفية",
        notes: isDone ? "أتم المحطات وتم اعتماد الحالة كمكتمل" : "تعديل التقدم من قبل المعلم",
      });
    } else {
      // update latest
      const lastIdx = history.length - 1;
      history[lastIdx] = {
        ...history[lastIdx],
        points: Math.min(TOTAL_MAX_POINTS, points),
        completedStations: completedStationIds.length,
        status,
        notes: "تم تحديث التقدم والدرجات من المعلم",
      };
    }

    const updatedStudent: StudentRecord = {
      ...student,
      name: name.trim() || student.name,
      classroom,
      points: Math.min(TOTAL_MAX_POINTS, Math.max(0, points)),
      completedStations: completedStationIds.length,
      attempts: Math.max(1, attempts),
      isCompleted: isDone,
      status: isDone ? "مكتمل" : status,
      lastActive: "تم التعديل الآن",
      stationResults: newStationResults,
      attemptHistory: history,
      finalAssessment: hasFinalAssessment
        ? {
            score: Math.min(20, Math.max(0, assessmentScore)),
            maxScore: 20,
            date: assessmentDate,
            passed: assessmentScore >= 10,
            notes: assessmentNotes.trim(),
          }
        : undefined,
    };

    onSave(updatedStudent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative flex max-h-[94vh] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-xl font-black text-[#0b4f3f] shadow-sm">
              ✏️
            </div>
            <div>
              <h3 className="text-lg font-black sm:text-xl">
                تعديل تقدم الطالب والتقويم الختامي
              </h3>
              <p className="text-xs text-emerald-200 font-bold">
                الطالب: {student.name} • {student.classroom}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleFormSubmit} className="overflow-y-auto p-5 sm:p-7 space-y-6 bg-[#fdfbf7]">
          {/* Quick Action Buttons */}
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 space-y-2.5 shadow-xs">
            <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[#d4a017]" />
              <span>إجراءات سريعة بنقرة واحدة للمعلم:</span>
            </span>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSetCompleted}
                className="btn-gold py-2 px-4 text-xs sm:text-sm font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Award className="h-4 w-4" />
                <span>🌟 تعيين الحالة إلى «مكتمل» (12 محطة و140 نقطة)</span>
              </button>

              <button
                type="button"
                onClick={handleSetFullAssessment}
                className="btn-primary py-2 px-4 text-xs sm:text-sm font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>📝 رصد التقويم الختامي كاملاً (20 / 20)</span>
              </button>
            </div>
          </div>

          {notice && (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-3 text-center text-xs sm:text-sm font-black text-emerald-950 animate-pop">
              {notice}
            </div>
          )}

          {/* Student Identity Inputs */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-black text-[#0b4f3f] mb-1.5">
                ✏️ اسم الطالب:
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-bold text-slate-800 outline-none focus:border-[#0f766e]"
              />
            </div>

            <div>
              <label className="block text-xs font-black text-[#0b4f3f] mb-1.5">
                🏫 الشعبة / الفصل:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["شعبة أ", "شعبة ب"].map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setClassroom(cls)}
                    className={`rounded-xl border py-2 text-xs sm:text-sm font-black transition cursor-pointer ${
                      classroom === cls
                        ? "border-[#0f766e] bg-[#0f766e] text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Progress & Points Adjustment */}
          <div className="rounded-3xl border-2 border-emerald-200 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
              <h4 className="text-sm font-black text-[#0b4f3f] flex items-center gap-1.5">
                <span>📍</span>
                <span>تعديل التقدم وإنجاز المحطات:</span>
              </h4>

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">
                  المحطات المحددة: <b className="text-[#0f766e]">{completedStationIds.length} من 12</b>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const allIds = HAJJ_STATIONS.map((s) => s.id);
                    setCompletedStationIds(allIds);
                    setPoints(TOTAL_MAX_POINTS);
                    setStatus("مكتمل");
                  }}
                  className="text-xs font-black text-[#0f766e] hover:underline cursor-pointer"
                >
                  تحديد الكل
                </button>
                <span className="text-slate-300">|</span>
                <button
                  type="button"
                  onClick={() => {
                    setCompletedStationIds([]);
                    setPoints(0);
                    setStatus("لم يبدأ");
                  }}
                  className="text-xs font-black text-rose-600 hover:underline cursor-pointer"
                >
                  إلغاء التحديد
                </button>
              </div>
            </div>

            {/* Interactive Stations Checkboxes (1-12) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {HAJJ_STATIONS.map((st) => {
                const isChecked = completedStationIds.includes(st.id);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleStation(st.id)}
                    className={`rounded-xl border-2 p-2.5 text-right transition cursor-pointer flex items-center justify-between ${
                      isChecked
                        ? "border-emerald-500 bg-emerald-50 text-emerald-950 font-black shadow-2xs"
                        : "border-slate-200 bg-[#fdfbf7] text-slate-500 hover:border-emerald-200"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-sm">{st.icon}</span>
                      <span className="text-xs truncate">{st.id}. {st.title}</span>
                    </div>
                    <span className={`grid h-5 w-5 place-items-center rounded-md text-xs shrink-0 ${
                      isChecked ? "bg-emerald-600 text-white" : "border border-slate-300 bg-white"
                    }`}>
                      {isChecked ? <Check className="h-3.5 w-3.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Points, Attempts, and Status row */}
            <div className="grid gap-3 sm:grid-cols-3 pt-2">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  مجموع النقاط (من 140):
                </label>
                <input
                  type="number"
                  min="0"
                  max={TOTAL_MAX_POINTS}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-emerald-200 bg-[#fdfbf7] px-3 py-2 text-base font-black text-center text-[#0f766e] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  عدد المحاولات:
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={attempts}
                  onChange={(e) => setAttempts(Number(e.target.value))}
                  required
                  className="w-full rounded-xl border border-emerald-200 bg-[#fdfbf7] px-3 py-2 text-sm font-black text-center text-slate-800 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  حالة الطالب الحالية:
                </label>
                <div className="flex items-center gap-1">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="flex-1 rounded-xl border-2 border-emerald-300 bg-white px-3 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] outline-none"
                  >
                    <option value="مكتمل">مكتمل ✅</option>
                    <option value="قيد التنفيذ">قيد التنفيذ ⏳</option>
                    <option value="لم يبدأ">لم يبدأ ⚪</option>
                  </select>

                  {status !== "مكتمل" && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playCorrect();
                        setStatus("مكتمل");
                      }}
                      className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-2 text-xs font-black shrink-0 cursor-pointer shadow-xs"
                      title="تحويل الحالة إلى مكتمل فوراً"
                    >
                      مكتمل ✓
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Final Assessment Section (التقويم الختامي ص 39) */}
          <div className="rounded-3xl border-2 border-emerald-200 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-[#0f766e]" />
                <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                  التقويم الختامي للدرس (كتاب التوحيد ص ٣٩):
                </h4>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasFinalAssessment}
                  onChange={(e) => {
                    sound.playClick();
                    setHasFinalAssessment(e.target.checked);
                  }}
                  className="h-4 w-4 rounded accent-emerald-600"
                />
                <span className="text-xs font-black text-slate-700">
                  تم رصد التقويم الختامي للطالب
                </span>
              </label>
            </div>

            {hasFinalAssessment ? (
              <div className="grid gap-3 sm:grid-cols-3 animate-pop">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    درجة التقويم (من 20):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    value={assessmentScore}
                    onChange={(e) => setAssessmentScore(Number(e.target.value))}
                    className="w-full rounded-xl border border-emerald-300 bg-[#fdfbf7] px-3 py-2 text-base font-black text-center text-[#0f766e] outline-none"
                  />
                  <span className="text-[10px] text-slate-400 font-bold block mt-0.5 text-center">
                    {assessmentScore >= 18 ? "ممتاز 🌟" : assessmentScore >= 14 ? "جيد جداً 👏" : "مقبول"}
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    تاريخ أداء التقويم:
                  </label>
                  <input
                    type="text"
                    value={assessmentDate}
                    onChange={(e) => setAssessmentDate(e.target.value)}
                    placeholder="مثال: اليوم أو 1446/09/15"
                    className="w-full rounded-xl border border-emerald-200 bg-[#fdfbf7] px-3 py-2 text-xs sm:text-sm font-bold outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    ملاحظات الإتقان:
                  </label>
                  <input
                    type="text"
                    value={assessmentNotes}
                    onChange={(e) => setAssessmentNotes(e.target.value)}
                    placeholder="ملاحظات حول إتقان الأسئلة..."
                    className="w-full rounded-xl border border-emerald-200 bg-[#fdfbf7] px-3 py-2 text-xs sm:text-sm font-bold outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-[#fdfbf7] p-3 text-center text-xs text-slate-500 font-bold">
                لم يتم رصد التقويم الختامي لهذا الطالب بعد. فعّل الخيار أعلاه لإضافة درجته من 20 نقطة.
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost text-xs sm:text-sm py-2.5 px-5 cursor-pointer"
            >
              إلغاء
            </button>

            <button
              type="submit"
              className="btn-primary text-xs sm:text-sm py-2.5 px-7 shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <Save className="h-4 w-4" />
              <span>حفظ التعديلات واعتماد السجل 🚀</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
