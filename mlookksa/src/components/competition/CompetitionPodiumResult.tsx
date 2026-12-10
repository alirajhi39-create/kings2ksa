import React, { useEffect, useState } from "react";
import { sound } from "../../utils/soundService";
import { Printer, RotateCcw, Home, Sparkles, CheckCircle2 } from "lucide-react";
import confetti from "canvas-confetti";
import { CompetitionPDFReportModal } from "../modals/CompetitionPDFReportModal";

export interface PodiumParticipant {
  name: string;
  classroom: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
}

interface CompetitionPodiumResultProps {
  title?: string;
  classroomLabel: string;
  pin: string;
  participants: PodiumParticipant[];
  onRestart: () => void;
  onExit: () => void;
  isTeacherView?: boolean;
  teacherName?: string;
  teacherSignature?: string | null;
}

export const CompetitionPodiumResult: React.FC<CompetitionPodiumResultProps> = ({
  title = "مسابقة ملوك المملكة العربية السعودية التفاعلية",
  classroomLabel,
  pin,
  participants,
  onRestart,
  onExit,
  isTeacherView = false,
  teacherName = "علي راجحي",
  teacherSignature,
}) => {
  const [pdfReportModalOpen, setPdfReportModalOpen] = useState(false);

  // Sort descending by score, then by correct answers
  const sorted = [...participants].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.correctAnswers - a.correctAnswers;
  });

  const top3 = sorted.slice(0, 3);
  const remaining = sorted.slice(3);

  useEffect(() => {
    sound.playComplete();

    // Trigger celebration confetti
    try {
      const duration = 2.5 * 1000;
      const end = Date.now() + duration;
      const interval: NodeJS.Timeout = setInterval(() => {
        if (Date.now() > end) return clearInterval(interval);
        confetti({
          startVelocity: 30,
          spread: 360,
          ticks: 60,
          origin: { x: Math.random(), y: Math.random() - 0.2 },
          colors: ["#d4a017", "#0f766e", "#10b981", "#fbbf24"],
        });
      }, 300);
      return () => clearInterval(interval);
    } catch {
      // ignore
    }
  }, []);

  const medals = ["🥇", "🥈", "🥉"];
  const placeLabels = ["المركز الأول", "المركز الثاني", "المركز الثالث"];

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-pop">
      <div className="card bg-white p-6 sm:p-10 text-center border-4 border-[#d4a017] shadow-2xl space-y-6">
        {/* Celebration Header */}
        <div className="space-y-2">
          <div className="text-5xl sm:text-6xl animate-bounce">🎉🏆🎉</div>
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-black text-[#0b4f3f]">
            {classroomLabel} • رمز المسابقة: {pin}
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#0b4f3f]">
            انتهت المسابقة والسباق — مبارك للأبطال الفائزين!
          </h2>
          <p className="text-sm sm:text-base font-bold text-slate-500">
            {isTeacherView
              ? "ظهرت النتيجة النهائية لجميع الطلاب المتنافسين على شاشتك وشاشاتهم في نفس الوقت"
              : "ظهرت النتيجة الآن على جهازك وجهاز المعلم والسبورة في نفس اللحظة"}
          </p>
        </div>

        {/* TOP 3 PODIUM (ترتيب الثلاثة الأوائل) */}
        {top3.length > 0 && (
          <div className="pt-4">
            <div className="flex items-center justify-center gap-2 mb-4 font-black text-lg text-[#0b4f3f]">
              <Sparkles className="h-5 w-5 text-[#d4a017]" />
              <span>منصة التتويج — الثلاثة الأوائل:</span>
              <Sparkles className="h-5 w-5 text-[#d4a017]" />
            </div>

            <div className="grid gap-4 sm:grid-cols-3 items-end">
              {/* Silver (2nd place) - sm:order-1 */}
              {top3[1] && (
                <div className="rounded-3xl border-3 border-slate-300 bg-gradient-to-b from-slate-50 to-slate-100/60 p-5 shadow-lg sm:order-1 transition hover:-translate-y-1">
                  <div className="text-5xl sm:text-6xl mb-1">{medals[1]}</div>
                  <span className="inline-block rounded-full bg-slate-200 text-slate-800 text-xs font-black px-3 py-0.5 mb-2">
                    {placeLabels[1]}
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0b4f3f] truncate">
                    {top3[1].name}
                  </p>
                  <span className="text-xs font-bold text-slate-500 block mt-0.5">
                    {top3[1].classroom}
                  </span>
                  <div className="mt-3 rounded-2xl bg-white p-2.5 border border-slate-200 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-slate-700">
                      {top3[1].score} نقطة
                    </span>
                    <span className="text-[11px] font-bold text-slate-400 block">
                      {top3[1].correctAnswers} إجابات صحيحة
                    </span>
                  </div>
                </div>
              )}

              {/* Gold (1st place) - sm:order-2 Elevated */}
              {top3[0] && (
                <div className="rounded-3xl border-4 border-[#d4a017] bg-gradient-to-b from-amber-50 via-white to-amber-100/70 p-6 shadow-2xl sm:order-2 sm:-translate-y-4 ring-4 ring-amber-300/40 transition hover:-translate-y-5">
                  <div className="text-6xl sm:text-7xl mb-1 animate-pulse">{medals[0]}</div>
                  <span className="inline-block rounded-full bg-amber-400 text-[#0b4f3f] text-xs sm:text-sm font-black px-4 py-1 mb-2 shadow-xs">
                    🏆 {placeLabels[0]}
                  </span>
                  <p className="text-2xl sm:text-3xl font-black text-[#0b4f3f] truncate">
                    {top3[0].name}
                  </p>
                  <span className="text-xs font-bold text-slate-500 block mt-0.5">
                    {top3[0].classroom}
                  </span>
                  <div className="mt-3 rounded-2xl bg-white p-3 border-2 border-amber-300 shadow-sm">
                    <span className="text-2xl sm:text-3xl font-black text-[#0f766e]">
                      {top3[0].score} نقطة
                    </span>
                    <span className="text-xs font-bold text-slate-500 block mt-0.5">
                      {top3[0].correctAnswers} من {top3[0].totalQuestions || 8} إجابات صحيحة
                    </span>
                  </div>
                </div>
              )}

              {/* Bronze (3rd place) - sm:order-3 */}
              {top3[2] && (
                <div className="rounded-3xl border-3 border-amber-700/40 bg-gradient-to-b from-amber-50/50 to-orange-50/60 p-5 shadow-lg sm:order-3 transition hover:-translate-y-1">
                  <div className="text-5xl sm:text-6xl mb-1">{medals[2]}</div>
                  <span className="inline-block rounded-full bg-amber-200 text-amber-900 text-xs font-black px-3 py-0.5 mb-2">
                    {placeLabels[2]}
                  </span>
                  <p className="text-xl sm:text-2xl font-black text-[#0b4f3f] truncate">
                    {top3[2].name}
                  </p>
                  <span className="text-xs font-bold text-slate-500 block mt-0.5">
                    {top3[2].classroom}
                  </span>
                  <div className="mt-3 rounded-2xl bg-white p-2.5 border border-amber-200 shadow-xs">
                    <span className="text-xl sm:text-2xl font-black text-amber-800">
                      {top3[2].score} نقطة
                    </span>
                    <span className="text-[11px] font-bold text-slate-400 block">
                      {top3[2].correctAnswers} إجابات صحيحة
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* REST OF STUDENTS RANKINGS (البقية في الأسفل) */}
        {remaining.length > 0 && (
          <div className="pt-4 text-right">
            <h3 className="text-base sm:text-lg font-black text-[#0b4f3f] mb-3 flex items-center gap-2">
              <span>📋</span>
              <span>بقية الترتيب لطلاب الشعبة ({remaining.length} طلاب):</span>
            </h3>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {remaining.map((p, idx) => {
                const rank = idx + 4;
                return (
                  <div
                    key={p.name}
                    className="rounded-2xl border-2 border-slate-200 bg-[#fdfbf7] p-3.5 flex items-center justify-between hover:border-emerald-300 transition"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-200 text-slate-700 text-xs font-black shrink-0">
                        #{rank}
                      </span>
                      <div>
                        <p className="text-sm sm:text-base font-black text-slate-800 truncate">
                          {p.name}
                        </p>
                        <span className="text-[11px] font-bold text-slate-400">
                          {p.classroom} • {p.correctAnswers} صحيحة
                        </span>
                      </div>
                    </div>

                    <span className="text-base font-black text-[#0f766e]">{p.score} نقطة</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Synchronized Notice Banner */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs sm:text-sm font-black text-emerald-900 flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>تم توثيق النتائج وحفظ تقدم الطلاب بنجاح في سجل لوحة المعلم.</span>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setPdfReportModalOpen(true);
            }}
            className="btn-primary px-6 py-3 text-base shadow-md cursor-pointer flex items-center gap-2"
          >
            <Printer className="h-5 w-5" />
            <span>🖨️ طباعة تقرير نتائج المسابقة PDF</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="btn-gold px-6 py-3 text-base shadow-md cursor-pointer flex items-center gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            <span>إعادة السباق من جديد</span>
          </button>

          <button
            type="button"
            onClick={onExit}
            className="btn-ghost px-6 py-3 text-base cursor-pointer flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            <span>{isTeacherView ? "العودة للوحة المعلم" : "العودة للرئيسية"}</span>
          </button>
        </div>
      </div>

      {/* PDF Report Modal */}
      <CompetitionPDFReportModal
        isOpen={pdfReportModalOpen}
        onClose={() => setPdfReportModalOpen(false)}
        competitionTitle={title}
        classroomLabel={classroomLabel}
        pin={pin}
        teacherName={teacherName}
        teacherSignature={teacherSignature}
        participants={sorted.map((p) => ({
          name: p.name,
          classroom: p.classroom,
          score: p.score,
          correctAnswers: p.correctAnswers,
          totalQuestions: p.totalQuestions,
        }))}
      />
    </div>
  );
};
