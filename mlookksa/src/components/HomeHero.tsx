import React from "react";
import { SaudiKingsIllustration } from "./SaudiKingsIllustration";
import { SOCIAL_STUDIES_STATIONS } from "../data/socialStudiesLessonData";
import { sound } from "../utils/soundService";
import { ArrowLeft, Play, Sparkles, Trophy, ClipboardCheck } from "lucide-react";

interface HomeHeroProps {
  onStartStudent: () => void;
  onResumeStudent: () => void;
  onEnterPin: () => void;
  onOpenStation: (stationIndex: number) => void;
  onOpenFinalAssessment?: () => void;
  activeStudentName?: string;
  activeStationIndex?: number;
  completedStations?: number[];
}

export const HomeHero: React.FC<HomeHeroProps> = ({
  onStartStudent,
  onResumeStudent,
  onEnterPin,
  onOpenStation,
  onOpenFinalAssessment,
  activeStudentName,
  activeStationIndex = 0,
  completedStations = [],
}) => {
  const lessonStations = SOCIAL_STUDIES_STATIONS;

  const badges = [
    { icon: "👑", label: "الملك خالد بن عبدالعزيز" },
    { icon: "📚", label: "الملك فهد بن عبدالعزيز" },
    { icon: "🚆", label: "الملك عبدالله بن عبدالعزيز" },
    { icon: "🏭", label: "الهيئة الملكية للجبيل وينبع" },
    { icon: "🕌", label: "توسعة الحرمين والمشاعر" },
    { icon: "📜", label: "الأنظمة الإدارية الأربعة" },
  ];

  const featureCards = [
    {
      icon: "🔍",
      title: "اكتشف",
      desc: "بطاقات شرح لمولد ونشأة وإنجازات الملوك الثلاثة (خالد - فهد - عبدالله)",
    },
    {
      icon: "🎮",
      title: "العب",
      desc: "تصنيف إنجازات التعليم والصحة والمواصلات، وترتيب الأنظمة الإدارية",
    },
    {
      icon: "🇸🇦",
      title: "الوحدة الرابعة",
      desc: "حل أنشطة الكتاب ١، ٢، ٣ وتحليل خطاب تولي الحكم وحقوق الراعي",
    },
    {
      icon: "🏆",
      title: "احصل على الشهادة",
      desc: "شهادة «بطل الدراسات الاجتماعية ومؤرخ ملوك المملكة» قابلة للطباعة PDF",
    },
  ];

  const totalPoints = lessonStations.reduce((acc, s) => acc + s.maxPoints, 0);

  return (
    <div className="space-y-8">
      {/* Hero Main Card */}
      <section className="card overflow-hidden bg-gradient-to-br from-white via-[#fffdf9] to-[#f4faf7] p-6 sm:p-10 border-2 border-emerald-100 shadow-xl">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          {/* Right Info Section (RTL Start) */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-1.5 text-xs sm:text-sm font-extrabold text-[#064e3b]">
                🇸🇦 الوحدة الرابعة • الدرس 13 • الصف السادس الابتدائي • ص 96–101
              </span>

              <h1 className="mt-4 text-3xl sm:text-5xl font-black tracking-tight text-[#064e3b] leading-tight">
                ملوك المملكة العربية السعودية
              </h1>

              <p className="mt-1 text-base sm:text-xl font-black text-[#d4a017]">
                (الملك خالد - الملك فهد - الملك عبدالله)
              </p>

              <p className="mt-3 text-base sm:text-lg font-bold leading-relaxed text-slate-600">
                رحلة تعليمية تفاعلية من{" "}
                <span className="text-[#064e3b] font-black underline decoration-emerald-400 decoration-wavy">
                  12 محطة
                </span>
                : اكتشف سيرة الملوك، العب، فكّر، وأجب… ثم احصل على شهادة{" "}
                <span className="text-[#d4a017] font-black bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                  «بطل الدراسات الاجتماعية ومؤرخ ملوك المملكة»
                </span>
                !
              </p>
            </div>

            {/* Topic Badges */}
            <div className="flex flex-wrap gap-2">
              {badges.map((badge, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-100 bg-white px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-700 shadow-xs hover:border-emerald-300 transition"
                >
                  <span>{badge.icon}</span>
                  <span>{badge.label}</span>
                </span>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onStartStudent();
                }}
                className="btn-primary text-base sm:text-lg px-6 sm:px-8 py-3.5 shadow-lg group cursor-pointer"
              >
                <span>🚀 دخول الطالب وبدء الرحلة</span>
                <ArrowLeft className="h-5 w-5 transition group-hover:-translate-x-1" />
              </button>

              {activeStudentName && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onResumeStudent();
                  }}
                  className="btn-gold text-base sm:text-lg px-6 py-3.5 shadow-lg cursor-pointer"
                >
                  <Play className="h-5 w-5 fill-current" />
                  <span>
                    متابعة رحلة {activeStudentName} (المحطة {activeStationIndex + 1})
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  onEnterPin();
                }}
                className="btn-ghost text-sm sm:text-base px-5 py-3.5 cursor-pointer"
              >
                <Trophy className="h-4 w-4 text-amber-500" />
                <span>📱 دخول المسابقة بالرمز</span>
              </button>

              {onOpenFinalAssessment && (
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onOpenFinalAssessment();
                  }}
                  className="btn-ghost text-sm sm:text-base px-5 py-3.5 cursor-pointer border-emerald-300 bg-emerald-50/50 hover:bg-emerald-100/70"
                >
                  <ClipboardCheck className="h-4 w-4 text-emerald-700" />
                  <span>📝 التقويم الختامي (ص ١٠١)</span>
                </button>
              )}
            </div>
          </div>

          {/* Left Illustration Section */}
          <div className="relative lg:col-span-5 flex flex-col items-center">
            <SaudiKingsIllustration />
            <div className="mt-3 flex items-center justify-center gap-2 text-amber-600 font-black text-sm">
              <Sparkles className="h-4 w-4 animate-spin text-[#d4a017]" />
              <span>رحلة وطنية خالدة مع ملوك المملكة العربية السعودية</span>
              <Sparkles className="h-4 w-4 animate-spin text-[#d4a017]" />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {featureCards.map((card, idx) => (
          <div
            key={idx}
            className="card p-5 text-center transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
          >
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-100 text-3xl shadow-xs">
              {card.icon}
            </div>
            <h2 className="text-lg font-black text-[#064e3b]">{card.title}</h2>
            <p className="mt-2 text-xs sm:text-sm font-semibold leading-relaxed text-slate-500">
              {card.desc}
            </p>
          </div>
        ))}
      </section>

      {/* 12 Stations Map Section */}
      <section className="card p-6 sm:p-8 bg-white border border-emerald-200">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#064e3b] flex items-center gap-2">
              <span>🗺️</span>
              <span>خريطة المحطات الاثنتي عشرة لملوك المملكة (ص ٩٦ – ١٠١)</span>
            </h2>
            <p className="text-xs sm:text-sm font-bold text-slate-500 mt-1">
              أتمم جميع المحطات بالتسلسل لتحصد النقاط الكاملة وتنال وسام التميز والشهادة
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 px-4 py-2 text-xs sm:text-sm font-black text-[#064e3b] border border-emerald-200">
            ⭐ إجمالي النقاط المستهدف: {totalPoints} نقطة
          </div>
        </div>

        <ol className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 list-none p-0">
          {lessonStations.map((station, idx) => {
            const isCompleted = completedStations.includes(station.id);
            const isCurrent = activeStationIndex === idx;

            return (
              <li
                key={station.id}
                onClick={() => {
                  sound.playClick();
                  onOpenStation(idx);
                }}
                className={`group relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-200 select-none ${
                  isCompleted
                    ? "border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100/70"
                    : isCurrent
                    ? "border-[#064e3b] bg-[#e6f6f3] shadow-md ring-2 ring-[#064e3b]/30"
                    : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-lg text-xs font-black ${
                        isCompleted
                          ? "bg-emerald-600 text-white"
                          : isCurrent
                          ? "bg-[#064e3b] text-white"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {station.id}
                    </span>
                    <span className="text-2xl">{station.icon}</span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                      isCompleted
                        ? "bg-emerald-200 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {station.maxPoints} نقاط
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-base font-black text-slate-800 group-hover:text-[#064e3b] transition line-clamp-1">
                    {station.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-slate-500 line-clamp-1">
                    {station.subtitle}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs font-bold">
                  {isCompleted ? (
                    <span className="text-emerald-700 flex items-center gap-1 font-black">
                      ✓ أُنجزت بنجاح
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[#064e3b] font-black">▶️ المحطة الحالية</span>
                  ) : (
                    <span className="text-slate-400">انقر للبدء</span>
                  )}
                  <span className="text-[#064e3b] font-black group-hover:translate-x-[-2px] transition">
                    ابدأ ⬅
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};
