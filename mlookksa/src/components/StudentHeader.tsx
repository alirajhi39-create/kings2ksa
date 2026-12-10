import React from "react";
import { HAJJ_STATIONS, TOTAL_MAX_POINTS, StationData } from "../data/hajjLessonData";
import { SOCIAL_STUDIES_STATIONS } from "../data/socialStudiesLessonData";
import { sound } from "../utils/soundService";
import { CheckCircle2, Home, Star } from "lucide-react";

interface StudentHeaderProps {
  studentName: string;
  classroom: string;
  currentStationIndex: number;
  totalPoints: number;
  completedStations: number[];
  onSelectStation: (index: number) => void;
  onExitJourney: () => void;
  lessonId?: "hajj" | "social-studies";
}

export const StudentHeader: React.FC<StudentHeaderProps> = ({
  studentName,
  classroom,
  currentStationIndex,
  totalPoints,
  completedStations,
  onSelectStation,
  onExitJourney,
  lessonId = "social-studies",
}) => {
  const isSocial = lessonId === "social-studies";
  const stationsList: StationData[] = isSocial ? SOCIAL_STUDIES_STATIONS : HAJJ_STATIONS;
  const currentStation = stationsList[currentStationIndex] || stationsList[0];
  const maxPoints = stationsList.reduce((acc, s) => acc + s.maxPoints, 0) || TOTAL_MAX_POINTS;
  const percent = Math.min(100, Math.round((completedStations.length / stationsList.length) * 100));

  return (
    <div className="card bg-white p-4 sm:p-5 border-2 border-emerald-100 shadow-md space-y-4">
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Student & Class */}
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-800 text-xl text-white shadow-xs">
            {isSocial ? "🇸🇦" : "👦"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-black text-[#064e3b]">
                {studentName}
              </span>
              <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-black text-emerald-800">
                {classroom}
              </span>
            </div>
            <p className="text-xs font-bold text-slate-500">
              {isSocial
                ? "بطل الدراسات الاجتماعية في مدرسة العروس الابتدائية (الصف السادس)"
                : "بطل التوحيد في مدرسة العروس الابتدائية (الصف الثالث)"}
            </p>
          </div>
        </div>

        {/* Badges: Station, Points, Percentage */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Station Badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs sm:text-sm font-black text-[#064e3b]">
            <span>📍 المحطة {currentStation.id} من 12</span>
          </div>

          {/* Points Badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-black text-amber-900">
            <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
            <span>
              {totalPoints} / {maxPoints} نقطة
            </span>
          </div>

          {/* Progress Percent Badge */}
          <div className="flex items-center gap-1.5 rounded-xl border border-teal-200 bg-[#e6f6f3] px-3 py-1.5 text-xs sm:text-sm font-black text-teal-900">
            <span>📊 {percent}%</span>
          </div>

          {/* Exit / Return Home Button */}
          <button
            type="button"
            onClick={() => {
              sound.stopAll();
              sound.playClick();
              onExitJourney();
            }}
            title="العودة للخريطة الرئيسية"
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition cursor-pointer"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-[#064e3b] transition-all duration-500"
            style={{ width: `${Math.max(5, percent)}%` }}
          />
        </div>
      </div>

      {/* 12 Station Interactive Step Bubbles */}
      <div className="flex items-center justify-between gap-1 overflow-x-auto py-1 scrollbar-none">
        {stationsList.map((st, idx) => {
          const isDone = completedStations.includes(st.id);
          const isCurrent = idx === currentStationIndex;

          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                sound.stopAll();
                sound.playClick();
                onSelectStation(idx);
              }}
              title={`${st.id}. ${st.title} (${isDone ? "مكتملة" : isCurrent ? "الحالية" : "قادمة"})`}
              className={`flex-1 min-w-[2.2rem] sm:min-w-[2.7rem] flex flex-col items-center justify-center rounded-xl py-1.5 px-1 transition duration-150 cursor-pointer ${
                isCurrent
                  ? "bg-[#064e3b] text-white shadow-md ring-2 ring-emerald-300 scale-105"
                  : isDone
                  ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                  : "bg-slate-100 text-slate-400 hover:bg-slate-200"
              }`}
            >
              <div className="flex items-center gap-0.5">
                <span className="text-xs sm:text-sm">{st.icon}</span>
                {isDone && !isCurrent && (
                  <CheckCircle2 className="h-3 w-3 text-emerald-600 fill-emerald-100" />
                )}
              </div>
              <span className="text-[10px] font-black">{st.id}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
