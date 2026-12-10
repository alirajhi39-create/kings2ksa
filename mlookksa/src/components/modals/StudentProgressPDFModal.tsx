import React, { useState } from "react";
import { X, Printer, Users, CheckCircle2, Clock, BarChart3 } from "lucide-react";
import { StudentRecord, TOTAL_MAX_POINTS } from "../../data/hajjLessonData";
import { SOCIAL_STUDIES_STATIONS } from "../../data/socialStudiesLessonData";
import { sound } from "../../utils/soundService";
import { printDocument } from "../../utils/printReport";

interface StudentProgressPDFModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentRecord[];
  selectedClassroom: string;
  teacherName?: string;
  schoolName?: string;
  teacherSignature?: string | null;
}

export const StudentProgressPDFModal: React.FC<StudentProgressPDFModalProps> = ({
  isOpen,
  onClose,
  students,
  selectedClassroom,
  teacherName = "علي راجحي",
  schoolName = "مدرسة العروس الابتدائية",
  teacherSignature,
}) => {
  if (!isOpen) return null;

  const filtered = students.filter(
    (s) => selectedClassroom === "الكل" || s.classroom === selectedClassroom
  );

  const totalCount = filtered.length;
  const completedCount = filtered.filter((s) => s.isCompleted).length;
  const inProgressCount = filtered.filter((s) => !s.isCompleted && s.completedStations > 0).length;
  const avgPoints =
    totalCount > 0
      ? Math.round(filtered.reduce((acc, s) => acc + s.points, 0) / totalCount)
      : 0;
  const avgPercent = Math.round((avgPoints / TOTAL_MAX_POINTS) * 100);

  const todayDate = new Date().toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const [printing, setPrinting] = useState(false);

  const handlePrint = () => {
    if (printing) return;
    setPrinting(true);
    sound.stopAll();
    printDocument("printable-student-progress-report", {
      documentTitle: `تقرير تقدم الطلاب - ${selectedClassroom}`,
      landscape: false,
    });
    setTimeout(() => {
      setPrinting(false);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-pop print-modal-container">
      <div className="relative flex max-h-[94vh] w-full max-w-5xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden print-modal-content">
        {/* Top Control Bar (Hidden on print) */}
        <div className="no-print flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-emerald-300" />
            <span className="font-black text-sm sm:text-base">
              معاينة وطباعة تقرير تقدم الطلاب PDF
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={printing}
              onClick={handlePrint}
              className="btn-gold py-1.5 px-4 text-xs sm:text-sm cursor-pointer shadow-sm disabled:opacity-60 flex items-center gap-1.5"
            >
              <Printer className="h-4 w-4" />
              <span>{printing ? "⏳ جارٍ تجهيز الطباعة..." : "طباعة التقرير / حفظ PDF"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-1.5 text-white hover:bg-white/20 transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div
          id="printable-student-progress-report"
          className="overflow-y-auto p-4 sm:p-8 space-y-5 bg-white text-slate-800 print-scroll-body print:p-2 print:m-0 w-full max-w-full"
        >
          {/* Header */}
          <div className="border-b-2 border-emerald-700 pb-4">
            <div className="header-row flex items-center justify-between gap-2 w-full">
              <div className="text-right space-y-0.5 max-w-[36%] shrink-0">
                <p className="text-[11px] font-bold text-slate-500">المملكة العربية السعودية</p>
                <p className="text-[11px] font-bold text-slate-500">وزارة التعليم</p>
                <p className="text-xs sm:text-sm font-black text-[#0b4f3f] truncate">{schoolName}</p>
                <p className="text-[11px] font-bold text-slate-600 leading-tight">
                  الدراسات الاجتماعية • الصف السادس الابتدائي
                </p>
              </div>

              {/* Center */}
              <div className="text-center shrink-0 px-2">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-[#064e3b] to-[#042f2e] text-2xl text-white shadow-xs">
                  🇸🇦
                </div>
                <span className="text-[11px] font-black text-emerald-800 mt-1 block whitespace-nowrap">
                  ملوك المملكة العربية السعودية
                </span>
              </div>

              <div className="text-left space-y-0.5 text-[11px] font-bold text-slate-500 max-w-[36%] shrink-0">
                <p className="flex items-center justify-end gap-1">
                  <span>التاريخ:</span>
                  <span className="font-black text-slate-800">{todayDate}</span>
                </p>
                <p className="flex items-center justify-end gap-1">
                  <span>معلم المادة:</span>
                  <span className="font-black text-slate-800 truncate">أ. {teacherName}</span>
                </p>
                <p className="flex items-center justify-end gap-1">
                  <span>الشعبة:</span>
                  <span className="font-black text-[#0f766e]">{selectedClassroom}</span>
                </p>
              </div>
            </div>

            {/* Title Banner */}
            <div className="mt-4 text-center bg-gradient-to-r from-emerald-50 via-[#e6f6f3] to-emerald-50 py-2.5 px-3 rounded-2xl border border-emerald-200 w-full">
              <h2 className="text-base sm:text-xl font-black text-[#0b4f3f]">
                📊 تقرير المتابعة الشامل لتقدم الطلاب في محطات الدرس (1 – 12)
              </h2>
              <p className="text-xs font-bold text-slate-600 mt-0.5">
                كتاب الدراسات الاجتماعية (ص ٩٦ – ١٠١) • إجمالي الدرجة المستهدفة: {TOTAL_MAX_POINTS} نقطة
              </p>
            </div>
          </div>

          {/* KPI Statistics */}
          <div className="stats-row grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-center w-full">
            <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-2.5">
              <span className="text-[11px] font-bold text-slate-500 block flex items-center justify-center gap-1">
                <Users className="h-3.5 w-3.5 text-emerald-600" />
                <span>إجمالي الطلاب</span>
              </span>
              <span className="text-lg font-black text-[#0b4f3f] mt-0.5 block">{totalCount}</span>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-2.5">
              <span className="text-[11px] font-bold text-slate-500 block flex items-center justify-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>رحلات مكتملة (12 محطة)</span>
              </span>
              <span className="text-lg font-black text-emerald-700 mt-0.5 block">{completedCount}</span>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-2.5">
              <span className="text-[11px] font-bold text-slate-500 block flex items-center justify-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span>قيد التنفيذ</span>
              </span>
              <span className="text-lg font-black text-amber-700 mt-0.5 block">{inProgressCount}</span>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-2.5">
              <span className="text-[11px] font-bold text-slate-500 block">متوسط النسبة العامة</span>
              <span className="text-lg font-black text-[#0f766e] mt-0.5 block">{avgPercent}%</span>
            </div>
          </div>

          {/* Students Comprehensive Table */}
          <div className="w-full rounded-2xl border border-emerald-200 overflow-hidden print:border print:rounded-lg">
            <table className="w-full text-right text-xs table-auto border-collapse">
              <thead className="bg-[#fdfbf7] text-[#0b4f3f] font-black border-b border-emerald-200">
                <tr>
                  <th className="p-2 text-center w-10">#</th>
                  <th className="p-2">اسم الطالب</th>
                  <th className="p-2 w-16">الشعبة</th>
                  <th className="p-2 text-center w-24">المحطات المنجزة</th>
                  <th className="p-2 text-center w-20">النقاط (من 140)</th>
                  <th className="p-2 text-center w-16">نسبة الإنجاز</th>
                  <th className="p-2 text-center w-20">الحالة</th>
                  <th className="p-2 text-center w-24">التقويم (ص ٣٩)</th>
                  <th className="p-2 text-center w-20">التقدير</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100">
                {filtered.map((s, idx) => {
                  const pct = Math.round((s.points / TOTAL_MAX_POINTS) * 100);
                  const evalGrade =
                    pct >= 90
                      ? "ممتاز 🌟"
                      : pct >= 80
                      ? "جيد جداً 👏"
                      : pct >= 65
                      ? "جيد 👍"
                      : "يحتاج متابعة";

                  return (
                    <tr
                      key={s.id}
                      className={idx % 2 === 0 ? "bg-white" : "bg-[#fdfbf7]/50"}
                    >
                      <td className="p-2 text-center font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-2 font-black text-slate-800">{s.name}</td>
                      <td className="p-2 font-bold text-[#0b4f3f]">{s.classroom}</td>
                      <td className="p-2 text-center font-bold text-slate-700">
                        {s.completedStations} من 12
                      </td>
                      <td className="p-2 text-center font-black text-[#0f766e]">{s.points}</td>
                      <td className="p-2 text-center font-black text-slate-800">{pct}%</td>
                      <td className="p-2 text-center">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-black ${
                            s.isCompleted
                              ? "bg-emerald-100 text-emerald-900"
                              : s.completedStations > 0
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="p-2 text-center font-bold text-slate-700">
                        {s.finalAssessment ? (
                          <span className="text-emerald-800 font-black text-[11px]">
                            {s.finalAssessment.score}/20 ⭐
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">—</span>
                        )}
                      </td>
                      <td className="p-2 text-center font-black text-emerald-800">{evalGrade}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* 12 Stations Breakdown Overview */}
          <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-3 space-y-2 w-full">
            <h4 className="text-[11px] font-black text-[#0b4f3f]">
              📍 ملخص إتقان المحطات الاثنتي عشرة للصف:
            </h4>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-full">
              {SOCIAL_STUDIES_STATIONS.map((st) => {
                const countAnswered = filtered.filter((s) => s.stationResults[st.id]).length;
                const rate = totalCount > 0 ? Math.round((countAnswered / totalCount) * 100) : 0;
                return (
                  <div
                    key={st.id}
                    className="rounded-xl border border-emerald-100 bg-white p-1.5 text-center"
                  >
                    <span className="text-[11px] block">{st.icon}</span>
                    <span className="text-[10px] font-black text-slate-700 block truncate">
                      {st.id}. {st.title}
                    </span>
                    <span className="text-[11px] font-black text-[#0f766e]">{rate}%</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Signatures & Seal */}
          <div className="signatures-row grid grid-cols-3 gap-3 border-t-2 border-emerald-700 pt-5 text-center text-xs font-bold text-slate-600 w-full">
            <div className="flex flex-col items-center text-center">
              <span className="block text-slate-400">معلم المادة</span>
              {/* Name at TOP */}
              <span className="font-black text-[#0b4f3f] text-sm mt-1 block">أ. {teacherName}</span>
              <div className="my-1.5 w-28 sm:w-36 border-t-2 border-[#d4a017]/70" />
              {/* Signature at BOTTOM */}
              <div className="flex flex-col items-center justify-center min-h-[40px]">
                {teacherSignature ? (
                  <img
                    src={teacherSignature}
                    alt="توقيع المعلم"
                    className="h-9 max-w-[120px] object-contain drop-shadow-xs"
                  />
                ) : (
                  <svg
                    viewBox="0 0 160 55"
                    className="h-8 w-28 text-slate-900 drop-shadow-xs select-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M25 38 C40 38, 70 34, 110 22 C135 15, 145 18, 142 26 C138 34, 120 40, 105 45 C90 49, 45 48, 20 46 C15 46, 12 38, 30 35 C60 30, 95 24, 115 26" />
                    <path d="M102 32 L112 45 M116 28 L108 46" />
                  </svg>
                )}
                <span className="text-[10px] font-black text-[#0f766e] mt-0.5">التوقيع</span>
              </div>
            </div>

            <div>
              <span className="block text-slate-400">ختم المدرسة الرسمي</span>
              <div className="mx-auto my-1 grid h-12 w-24 place-items-center rounded-xl border border-dashed border-emerald-400 text-[11px] text-emerald-800 font-black">
                ختم الاعتماد 🏅
              </div>
            </div>

            <div>
              <span className="block text-slate-400">مدير المدرسة</span>
              <span className="font-black text-slate-800 text-sm mt-1 block">إدارة مدرسة العروس</span>
              <span className="text-[11px] text-slate-400 block mt-1">معتمد وموثق</span>
            </div>
          </div>
        </div>

        {/* Modal Bottom Close (No Print) */}
        <div className="no-print flex items-center justify-between border-t border-emerald-100 bg-[#fdfbf7] p-4">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-primary text-xs sm:text-sm py-2 px-5 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة هذا التقرير الآن</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost text-xs sm:text-sm py-2 px-4 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
