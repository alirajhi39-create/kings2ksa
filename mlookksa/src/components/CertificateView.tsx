import React, { useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import { HAJJ_STATIONS, TOTAL_MAX_POINTS, StationData } from "../data/hajjLessonData";
import { SOCIAL_STUDIES_STATIONS } from "../data/socialStudiesLessonData";
import { sound } from "../utils/soundService";
import { printDocument } from "../utils/printReport";
import { Printer, RotateCcw, Award, Star, ClipboardCheck } from "lucide-react";

interface CertificateViewProps {
  studentName: string;
  classroom: string;
  score: number;
  completedAt: string;
  timeSpent: string;
  stationResults: Record<number, { points: number; tries: number; firstTryCorrect: boolean }>;
  onRestart: () => void;
  onEditStudentName?: (newName: string) => void;
  onOpenFinalAssessment?: () => void;
  teacherName?: string;
  teacherSignature?: string | null;
  lessonId?: "hajj" | "social-studies";
}

export const CertificateView: React.FC<CertificateViewProps> = ({
  studentName,
  classroom,
  score,
  completedAt,
  timeSpent,
  stationResults,
  onRestart,
  onEditStudentName,
  onOpenFinalAssessment,
  teacherName = "علي راجحي",
  teacherSignature,
  lessonId = "social-studies",
}) => {
  const isSocial = lessonId === "social-studies";
  const stationsList: StationData[] = isSocial ? SOCIAL_STUDIES_STATIONS : HAJJ_STATIONS;
  const maxScore = stationsList.reduce((acc, s) => acc + s.maxPoints, 0) || TOTAL_MAX_POINTS;

  const certRef = useRef<HTMLDivElement>(null);
  const percent = Math.min(100, Math.round((score / maxScore) * 100));

  useEffect(() => {
    sound.playComplete();

    // Fire fireworks celebration confetti
    try {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const interval: NodeJS.Timeout = setInterval(function () {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) {
          return clearInterval(interval);
        }
        const particleCount = 50 * (timeLeft / duration);
        confetti({
          ...defaults,
          particleCount,
          origin: { x: 0.2, y: 0.5 },
          colors: ["#d4a017", "#059669", "#064e3b", "#fde047"],
        });
        confetti({
          ...defaults,
          particleCount,
          origin: { x: 0.8, y: 0.5 },
          colors: ["#d4a017", "#059669", "#064e3b", "#fde047"],
        });
      }, 250);

      return () => clearInterval(interval);
    } catch {
      // ignore
    }
  }, []);

  const handlePrint = () => {
    sound.stopAll();
    printDocument("printable-certificate", {
      documentTitle: `شهادة تقدير - ${studentName}`,
      landscape: true,
    });
  };

  return (
    <div className="space-y-8 animate-pop">
      {/* Congratulatory Top Banner */}
      <section className="card no-print bg-gradient-to-br from-emerald-50 via-white to-amber-50 p-6 sm:p-10 text-center border-2 border-emerald-200 shadow-xl">
        <div className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-4xl shadow-lg">
          🏆
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-[#064e3b]">
          مُبَارَكٌ يَا {studentName}! أَتْمَمْتَ الرِّحْلَةَ بِنَجَاحٍ 🎉
        </h1>
        <p className="mt-2 text-base sm:text-xl font-extrabold text-slate-600">
          أَصْبَحْتَ الآنَ مُؤَرِّخاً لِمُلُوكِ المَمْلَكَةِ الأَبْطَالِ — فَخُورُونَ بِكَ جِدًّا!
        </p>

        {/* 4 Stats Cards */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-xs">
            <span className="text-xs font-bold text-slate-400 block">مجموع النقاط</span>
            <span className="text-xl sm:text-3xl font-black text-[#0f766e]">
              {score} / {maxScore}
            </span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-xs">
            <span className="text-xs font-bold text-slate-400 block">نسبة الإنجاز</span>
            <span className="text-xl sm:text-3xl font-black text-[#064e3b]">
              {percent}%
            </span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-xs">
            <span className="text-xs font-bold text-slate-400 block">المحطات المنجزة</span>
            <span className="text-xl sm:text-3xl font-black text-amber-600">12 من 12</span>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-4 text-center shadow-xs">
            <span className="text-xs font-bold text-slate-400 block">الوقت المستغرق</span>
            <span className="text-xl sm:text-3xl font-black text-slate-700">{timeSpent}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="btn-gold text-base sm:text-lg px-8 py-3.5 shadow-lg cursor-pointer"
          >
            <Printer className="h-5 w-5" />
            <span>🖨️ طباعة الشهادة / حفظ PDF</span>
          </button>

          {onOpenFinalAssessment && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenFinalAssessment();
              }}
              className="btn-primary text-base px-6 py-3.5 shadow-md cursor-pointer flex items-center gap-2"
            >
              <ClipboardCheck className="h-5 w-5" />
              <span>
                📝 حل التقويم الختامي (ص ١٠١)
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onRestart();
            }}
            className="btn-ghost text-base px-6 py-3.5 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>🔁 رحلة جديدة</span>
          </button>
        </div>
      </section>

      {/* Ornate Gold Border Certificate (Printable Area) */}
      <section
        ref={certRef}
        id="printable-certificate"
        className="relative mx-auto max-w-4xl rounded-3xl bg-white p-6 sm:p-12 border-8 border-double border-[#d4a017] shadow-2xl print:border-8 print:p-8 print:shadow-none"
      >
        {/* Decorative Corner Ornaments */}
        <div className="absolute top-3 right-3 text-2xl text-[#d4a017] select-none">⚜️</div>
        <div className="absolute top-3 left-3 text-2xl text-[#d4a017] select-none">⚜️</div>
        <div className="absolute bottom-3 right-3 text-2xl text-[#d4a017] select-none">⚜️</div>
        <div className="absolute bottom-3 left-3 text-2xl text-[#d4a017] select-none">⚜️</div>

        <div className="text-center space-y-6">
          {/* Certificate Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2">
              <Award className="h-10 w-10 text-[#d4a017]" />
              <h2 className="font-amiri text-3xl sm:text-5xl font-black text-[#064e3b] tracking-wide">
                شَهَادَةُ تَقْدِيرٍ
              </h2>
              <Award className="h-10 w-10 text-[#d4a017]" />
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-slate-500">
              المملكة العربية السعودية • وزارة التعليم • مدرسة العروس الابتدائية
            </p>
            <p className="text-xs font-bold text-emerald-800">
              مادة الدراسات الاجتماعية • الصف السادس الابتدائي
            </p>
          </div>

          {/* Certificate Body Text */}
          <div className="space-y-4 py-4">
            <p className="text-lg sm:text-2xl font-bold text-slate-700">
              تَشْهَدُ إِدَارَةُ المَدْرَسَةِ بِأَنَّ الطَّالِبَ/ـةَ:
            </p>

            {/* Student Name */}
            <div className="inline-block border-b-2 border-[#d4a017] px-8 pb-2">
              {onEditStudentName ? (
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => onEditStudentName(e.target.value)}
                  className="font-amiri text-2xl sm:text-4xl font-black text-[#0f766e] text-center bg-transparent outline-none focus:ring-0"
                  title="اضغط لتعديل الاسم في الشهادة"
                />
              ) : (
                <span className="font-amiri text-2xl sm:text-4xl font-black text-[#0f766e]">
                  {studentName}
                </span>
              )}
              <span className="block text-xs font-bold text-slate-400 mt-1">({classroom})</span>
            </div>

            <p className="mx-auto max-w-2xl text-base sm:text-xl font-bold text-slate-700 leading-relaxed">
              قَدْ أَتَمَّ بِنَجَاحٍ رِحْلَةَ دَرْسِ «
              <span className="font-black text-[#064e3b]">
                مُلُوكُ المَمْلَكَةِ العَرَبِيَّةِ السُّعُودِيَّةِ (المَلِكُ خَالِد - المَلِكُ فَهْد - المَلِكُ عَبْدُالله)
              </span>
              » بِمَحَطَّاتِهَا الاِثْنَتَيْ عَشْرَةَ، وَحَصَلَ عَلَى{" "}
              <span className="font-black text-[#0f766e]">{score}</span> مِنْ{" "}
              <span className="font-black">{maxScore}</span> نُقْطَةً (
              <span className="font-black text-[#d4a017]">{percent}%</span>)، وَنَالَ بِجَدَارَةٍ
              لَقَبَ:
            </p>

            {/* Honorary Title Ribbon */}
            <div className="my-6 inline-block rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 px-8 py-3.5 shadow-md">
              <span className="font-amiri text-2xl sm:text-4xl font-black text-[#064e3b] tracking-wide">
                « بَطَلُ الدِّرَاسَاتِ الاِجْتِمَاعِيَّةِ — مُؤَرِّخُ مُلُوكِ المَمْلَكَةِ الأَبْطَالِ » 🇸🇦
              </span>
            </div>
          </div>

          {/* Stars of Excellence */}
          <div className="flex items-center justify-center gap-2 text-[#d4a017]">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-6 w-6 fill-[#d4a017] text-[#d4a017]" />
            ))}
          </div>

          {/* Certificate Signatures Footer */}
          <div className="grid grid-cols-3 gap-4 border-t-2 border-emerald-100 pt-6 text-center text-xs sm:text-sm font-bold text-slate-600 items-end">
            <div>
              <span className="block text-slate-400">تاريخ الإنجاز</span>
              <span className="font-black text-slate-800 mt-1 block">{completedAt}</span>
              <div className="my-1.5 w-24 mx-auto border-t-2 border-slate-200" />
              <span className="text-xs font-bold text-slate-500 block">معتمد وموثق</span>
            </div>

            {/* Teacher Name AT TOP, Signature AT BOTTOM */}
            <div className="flex flex-col items-center">
              <span className="block text-slate-400">معلم المادة</span>
              <span className="font-black text-[#064e3b] text-sm sm:text-base mt-1 block">
                أ. {teacherName}
              </span>
              <div className="my-1.5 w-32 sm:w-40 border-t-2 border-[#d4a017]/70" />
              <div className="flex flex-col items-center justify-center min-h-[44px]">
                {teacherSignature ? (
                  <img
                    src={teacherSignature}
                    alt="توقيع المعلم"
                    className="h-10 sm:h-12 max-w-[130px] object-contain drop-shadow-xs"
                  />
                ) : (
                  <svg
                    viewBox="0 0 160 55"
                    className="h-9 sm:h-11 w-28 sm:w-36 text-slate-900 drop-shadow-xs select-none"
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
                <span className="text-[11px] font-black text-[#0f766e] mt-0.5">التوقيع</span>
              </div>
            </div>

            <div>
              <span className="block text-slate-400">مدير المدرسة</span>
              <span className="font-black text-slate-800 text-sm sm:text-base mt-1 block">
                أ. حسن مسودي
              </span>
              <div className="my-1.5 w-32 sm:w-40 mx-auto border-t-2 border-slate-200" />
              <span className="text-xs text-amber-600 block">ختم التميز والاعتماد 🏅</span>
            </div>
          </div>
        </div>
      </section>

      {/* 12 Stations Performance Summary */}
      <section className="card no-print p-6 sm:p-8 bg-white border border-emerald-200">
        <h3 className="text-lg sm:text-xl font-black text-[#064e3b] mb-4 flex items-center gap-2">
          <span>📊</span>
          <span>ملخص أداء الطالب في المحطات الاثنتي عشرة</span>
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stationsList.map((st) => {
            const res = stationResults[st.id] || {
              points: st.maxPoints,
              tries: 1,
              firstTryCorrect: true,
            };
            return (
              <div
                key={st.id}
                className="rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{st.icon}</span>
                  <div>
                    <h4 className="text-sm font-black text-slate-800">
                      {st.id}. {st.title}
                    </h4>
                    <span className="text-xs font-semibold text-slate-400">
                      {res.firstTryCorrect ? "من أول محاولة ✓" : `المحاولات: ${res.tries}`}
                    </span>
                  </div>
                </div>

                <div className="text-left">
                  <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-black text-emerald-800">
                    {res.points} / {st.maxPoints}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
