import React, { useState } from "react";
import {
  X,
  Clock,
  Edit3,
  Trash2,
  Plus,
  Save,
  AlertTriangle,
} from "lucide-react";
import { StudentRecord, StudentAttemptDetail, TOTAL_MAX_POINTS } from "../../data/hajjLessonData";
import { sound } from "../../utils/soundService";

interface StudentAttemptsModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentRecord;
  onUpdateStudent: (updated: StudentRecord) => void;
}

export const StudentAttemptsModal: React.FC<StudentAttemptsModalProps> = ({
  isOpen,
  onClose,
  student,
  onUpdateStudent,
}) => {
  // Normalize attempt history: if student doesn't have an explicit attemptHistory array, build one from their current record
  const initialHistory = (): StudentAttemptDetail[] => {
    if (student.attemptHistory && student.attemptHistory.length > 0) {
      return [...student.attemptHistory];
    }
    // Fallback: create attempt entry from current student stats
    if (student.attempts > 0 || student.points > 0) {
      const fallbackList: StudentAttemptDetail[] = [];
      for (let i = 1; i <= Math.max(1, student.attempts); i++) {
        fallbackList.push({
          id: `att-${student.id}-${i}-${Date.now()}`,
          attemptNumber: i,
          date: i === student.attempts ? student.lastActive || "اليوم" : "سابقاً",
          points: i === student.attempts ? student.points : Math.max(0, student.points - (student.attempts - i) * 15),
          maxPoints: TOTAL_MAX_POINTS,
          completedStations: i === student.attempts ? student.completedStations : Math.max(1, student.completedStations - 2),
          status: i === student.attempts ? student.status : "قيد التنفيذ",
          duration: "8 دقائق",
          notes: i === student.attempts ? "المحاولة المعتمدة الحالية" : "محاولة سابقة",
        });
      }
      return fallbackList;
    }
    return [];
  };

  const [history, setHistory] = useState<StudentAttemptDetail[]>(initialHistory);

  // Edit State
  const [editingAttemptId, setEditingAttemptId] = useState<string | null>(null);
  const [editPoints, setEditPoints] = useState<number>(140);
  const [editStations, setEditStations] = useState<number>(12);
  const [editStatus, setEditStatus] = useState<"مكتمل" | "قيد التنفيذ" | "لم يبدأ">("مكتمل");
  const [editDate, setEditDate] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");

  // Add Attempt State
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newPoints, setNewPoints] = useState<number>(140);
  const [newStations, setNewStations] = useState<number>(12);
  const [newStatus, setNewStatus] = useState<"مكتمل" | "قيد التنفيذ" | "لم يبدأ">("مكتمل");
  const [newNotes, setNewNotes] = useState<string>("محاولة جديدة مسجلة من المعلم");

  // Notification message
  const [notice, setNotice] = useState<{ text: string; isError?: boolean } | null>(null);

  if (!isOpen) return null;

  const showNotification = (text: string, isError = false) => {
    setNotice({ text, isError });
    setTimeout(() => setNotice(null), 3500);
  };

  // Sync back to student record
  const syncStudentRecord = (newHistory: StudentAttemptDetail[]) => {
    setHistory(newHistory);

    let highestPoints = 0;
    let maxCompletedStations = 0;
    let isAnyCompleted = false;
    let isAnyInProgress = false;
    let lastActiveDate = student.lastActive;

    if (newHistory.length > 0) {
      newHistory.forEach((att) => {
        if (att.points > highestPoints) {
          highestPoints = att.points;
        }
        if (att.completedStations > maxCompletedStations) {
          maxCompletedStations = att.completedStations;
        }
        if (att.status === "مكتمل") {
          isAnyCompleted = true;
        }
        if (att.status === "قيد التنفيذ" || att.completedStations > 0) {
          isAnyInProgress = true;
        }
      });
      const latest = newHistory[newHistory.length - 1];
      lastActiveDate = latest.date || "الآن";
    }

    const finalStatus: "مكتمل" | "قيد التنفيذ" | "لم يبدأ" = isAnyCompleted
      ? "مكتمل"
      : isAnyInProgress
      ? "قيد التنفيذ"
      : "لم يبدأ";

    const updatedStudent: StudentRecord = {
      ...student,
      attempts: newHistory.length,
      points: highestPoints,
      completedStations: maxCompletedStations,
      isCompleted: finalStatus === "مكتمل",
      status: finalStatus,
      lastActive: lastActiveDate,
      attemptHistory: newHistory,
    };

    onUpdateStudent(updatedStudent);
  };

  // Start Editing an Attempt
  const handleStartEdit = (att: StudentAttemptDetail) => {
    sound.playClick();
    setEditingAttemptId(att.id);
    setEditPoints(att.points);
    setEditStations(att.completedStations);
    setEditStatus(att.status);
    setEditDate(att.date);
    setEditNotes(att.notes || "");
    setIsAddingNew(false);
  };

  // Save Edited Attempt
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAttemptId) return;

    sound.playCorrect();
    const updatedHistory = history.map((att) => {
      if (att.id === editingAttemptId) {
        return {
          ...att,
          points: Math.max(0, Math.min(TOTAL_MAX_POINTS, editPoints)),
          completedStations: Math.max(0, Math.min(12, editStations)),
          status: editStatus,
          date: editDate.trim() || att.date,
          notes: editNotes.trim(),
        };
      }
      return att;
    });

    syncStudentRecord(updatedHistory);
    setEditingAttemptId(null);
    showNotification("✅ تم تعديل بيانات المحاولة بنجاح وتحديث نتيجة الطالب!");
  };

  // Delete an Attempt
  const handleDeleteAttempt = (attemptId: string, attemptNum: number) => {
    if (confirm(`هل أنت متأكد من حذف «المحاولة رقم ${attemptNum}» للطالب ${student.name}؟`)) {
      sound.playClick();
      const filtered = history.filter((a) => a.id !== attemptId);

      // Re-number remaining attempts
      const renumbered = filtered.map((att, idx) => ({
        ...att,
        attemptNumber: idx + 1,
      }));

      syncStudentRecord(renumbered);
      if (editingAttemptId === attemptId) {
        setEditingAttemptId(null);
      }
      showNotification(`🗑️ تم حذف المحاولة رقم ${attemptNum} وإعادة احتساب درجات الطالب.`);
    }
  };

  // Add New Attempt
  const handleAddNewAttempt = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playCorrect();

    const newAttemptNumber = history.length + 1;
    const todayStr = `اليوم ${new Date().toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })}`;

    const newAttempt: StudentAttemptDetail = {
      id: `att-${student.id}-${newAttemptNumber}-${Date.now()}`,
      attemptNumber: newAttemptNumber,
      date: todayStr,
      points: Math.max(0, Math.min(TOTAL_MAX_POINTS, newPoints)),
      maxPoints: TOTAL_MAX_POINTS,
      completedStations: Math.max(0, Math.min(12, newStations)),
      status: newStatus,
      duration: "الحصة الصفية",
      notes: newNotes.trim() || "محاولة إضافية مسجلة من المعلم",
    };

    const updatedHistory = [...history, newAttempt];
    syncStudentRecord(updatedHistory);
    setIsAddingNew(false);
    setNewNotes("محاولة جديدة مسجلة من المعلم");
    showNotification(`🎉 تم تسجيل «المحاولة رقم ${newAttemptNumber}» بنجاح وتحديث سجل الطالب!`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-xl font-black text-[#0b4f3f] shadow-sm">
              📑
            </div>
            <div>
              <h3 className="text-lg font-black sm:text-xl">
                سجل محاولات الطالب: {student.name}
              </h3>
              <p className="text-xs text-emerald-200 font-bold">
                {student.classroom} • إظهار جميع المحاولات وحذفها أو تعديلها
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6 bg-[#fdfbf7]">
          {/* Notification Alert */}
          {notice && (
            <div
              className={`rounded-2xl border-2 p-3 text-center text-xs sm:text-sm font-black shadow-xs animate-pop ${
                notice.isError
                  ? "border-rose-400 bg-rose-50 text-rose-900"
                  : "border-emerald-400 bg-emerald-50 text-emerald-950"
              }`}
            >
              {notice.text}
            </div>
          )}

          {/* Quick Summary Banner */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
            <div className="rounded-2xl border border-emerald-200 bg-white p-3">
              <span className="text-[11px] font-bold text-slate-400 block">إجمالي المحاولات</span>
              <span className="text-xl font-black text-[#0b4f3f] mt-0.5 block">
                {history.length} محاولات
              </span>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-3">
              <span className="text-[11px] font-bold text-slate-400 block">أعلى درجة محققة</span>
              <span className="text-xl font-black text-[#0f766e] mt-0.5 block">
                {student.points} / {TOTAL_MAX_POINTS}
              </span>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-3">
              <span className="text-[11px] font-bold text-slate-400 block">المحطات المنجزة</span>
              <span className="text-xl font-black text-amber-700 mt-0.5 block">
                {student.completedStations} من 12
              </span>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-3">
              <span className="text-[11px] font-bold text-slate-400 block">الحالة العامة</span>
              <span className="text-sm font-black text-emerald-800 mt-1 block">
                {student.status}
              </span>
            </div>
          </div>

          {/* Top Actions: Add New Attempt */}
          <div className="flex items-center justify-between">
            <h4 className="text-sm sm:text-base font-black text-[#0b4f3f] flex items-center gap-1.5">
              <span>📋</span>
              <span>قائمة المحاولات المسجلة ({history.length}):</span>
            </h4>

            {!isAddingNew && !editingAttemptId && (
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setIsAddingNew(true);
                  setNewPoints(student.points || 140);
                  setNewStations(student.completedStations || 12);
                  setNewStatus("مكتمل");
                }}
                className="btn-primary text-xs py-2 px-3.5 shadow-sm cursor-pointer flex items-center gap-1.5"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة محاولة جديدة للطالب</span>
              </button>
            )}
          </div>

          {/* ADD ATTEMPT FORM */}
          {isAddingNew && (
            <form
              onSubmit={handleAddNewAttempt}
              className="rounded-3xl border-2 border-emerald-400 bg-emerald-50/50 p-5 space-y-4 animate-pop shadow-md"
            >
              <div className="flex items-center justify-between border-b border-emerald-200 pb-2.5">
                <h5 className="font-black text-sm text-[#0b4f3f] flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-emerald-700" />
                  <span>تسجيل محاولة جديدة للطالب (محاولة رقم {history.length + 1})</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    النقاط المحققة (من 140):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={TOTAL_MAX_POINTS}
                    value={newPoints}
                    onChange={(e) => setNewPoints(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-black text-center text-[#0f766e] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    المحطات المنجزة (من 12):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={newStations}
                    onChange={(e) => setNewStations(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-sm font-black text-center text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    حالة المحاولة:
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs sm:text-sm font-black outline-none"
                  >
                    <option value="مكتمل">مكتمل ✅</option>
                    <option value="قيد التنفيذ">قيد التنفيذ ⏳</option>
                    <option value="لم يبدأ">لم يبدأ ⚪</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  ملاحظات المعلم حول هذه المحاولة:
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="مثال: إعادة تقويم بعد حصة الدعم..."
                  className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="btn-ghost text-xs py-2 px-4 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs py-2 px-5 shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ المحاولة الجديدة</span>
                </button>
              </div>
            </form>
          )}

          {/* EDIT ATTEMPT FORM */}
          {editingAttemptId && (
            <form
              onSubmit={handleSaveEdit}
              className="rounded-3xl border-2 border-amber-400 bg-amber-50/60 p-5 space-y-4 animate-pop shadow-md"
            >
              <div className="flex items-center justify-between border-b border-amber-200 pb-2.5">
                <h5 className="font-black text-sm text-amber-950 flex items-center gap-1.5">
                  <Edit3 className="h-4 w-4 text-amber-700" />
                  <span>تعديل بيانات المحاولة</span>
                </h5>
                <button
                  type="button"
                  onClick={() => setEditingAttemptId(null)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    النقاط (من 140):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={TOTAL_MAX_POINTS}
                    value={editPoints}
                    onChange={(e) => setEditPoints(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm font-black text-center text-[#0f766e] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    المحطات (من 12):
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="12"
                    value={editStations}
                    onChange={(e) => setEditStations(Number(e.target.value))}
                    required
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm font-black text-center text-slate-800 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    الحالة:
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as any)}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-black outline-none"
                  >
                    <option value="مكتمل">مكتمل ✅</option>
                    <option value="قيد التنفيذ">قيد التنفيذ ⏳</option>
                    <option value="لم يبدأ">لم يبدأ ⚪</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-black text-slate-700 mb-1">
                    تاريخ ووقت المحاولة:
                  </label>
                  <input
                    type="text"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    placeholder="اليوم 10:00 ص"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">
                  ملاحظات المعلم:
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="ملاحظات حول تحسن الدرجة أو الإتقان..."
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditingAttemptId(null)}
                  className="btn-ghost text-xs py-2 px-4 cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="btn-gold text-xs py-2 px-5 shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="h-4 w-4" />
                  <span>اعتماد وحفظ التعديلات</span>
                </button>
              </div>
            </form>
          )}

          {/* ATTEMPTS LIST CARDS */}
          {history.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 text-center text-slate-400">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-amber-500" />
              <p className="font-bold text-sm">لا توجد محاولات مسجلة لهذا الطالب حالياً.</p>
              <button
                type="button"
                onClick={() => setIsAddingNew(true)}
                className="mt-3 btn-primary text-xs py-2 px-4 cursor-pointer"
              >
                ➕ إضافة أول محاولة للطالب
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {history.map((att) => {
                const percent = Math.round((att.points / TOTAL_MAX_POINTS) * 100);
                const isSelectedForEdit = editingAttemptId === att.id;

                return (
                  <div
                    key={att.id}
                    className={`rounded-2xl border-2 p-4 transition shadow-xs ${
                      isSelectedForEdit
                        ? "border-amber-400 bg-amber-50/70 ring-2 ring-amber-300"
                        : "border-slate-200 bg-white hover:border-emerald-300"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      {/* Left info */}
                      <div className="flex items-start gap-3">
                        <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-base font-black text-[#0b4f3f] shrink-0 mt-0.5">
                          #{att.attemptNumber}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-slate-900 text-sm sm:text-base">
                              المحاولة رقم {att.attemptNumber}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                                att.status === "مكتمل"
                                  ? "bg-emerald-100 text-emerald-900"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {att.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1 font-bold">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5 text-slate-400" />
                              <span>{att.date}</span>
                            </span>
                            {att.duration && (
                              <span>• المدة: {att.duration}</span>
                            )}
                            <span>• المحطات: {att.completedStations} من 12</span>
                          </div>

                          {att.notes && (
                            <p className="mt-1 text-xs text-emerald-800 font-bold bg-[#fdfbf7] px-2.5 py-1 rounded-lg border border-emerald-100 w-fit">
                              💬 {att.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right score & Action buttons */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="text-right sm:text-left">
                          <span className="text-lg sm:text-xl font-black text-[#0f766e] block">
                            {att.points} / {TOTAL_MAX_POINTS}
                          </span>
                          <span className="text-[11px] font-black text-[#d4a017] block">
                            {percent}%
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(att)}
                            className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer flex items-center gap-1"
                            title="تعديل درجات ومحطات هذه المحاولة"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>تعديل</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAttempt(att.id, att.attemptNumber)}
                            className="rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer flex items-center gap-1"
                            title="حذف هذه المحاولة"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>حذف</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-emerald-100 bg-[#fdfbf7] p-4">
          <span className="text-xs font-bold text-slate-500">
            يتم تحديث نتيجة الطالب تلقائياً في السجل عند أي تعديل أو حذف.
          </span>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="btn-primary text-xs sm:text-sm py-2 px-5 cursor-pointer"
          >
            تم وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
