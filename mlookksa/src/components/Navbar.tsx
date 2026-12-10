import React from "react";
import { Volume2, VolumeX, BookOpen, Trophy, UserCheck, ClipboardCheck } from "lucide-react";
import { sound } from "../utils/soundService";

interface NavbarProps {
  onOpenTeacherLogin: () => void;
  onOpenCompetition: () => void;
  onOpenTextbook: () => void;
  onOpenFinalAssessment?: () => void;
  onOpenAudioSync?: () => void;
  customAudioCount?: number;
  onGoHome?: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
  activeView?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenTeacherLogin,
  onOpenCompetition,
  onOpenTextbook,
  onOpenFinalAssessment,
  onOpenAudioSync,
  customAudioCount = 0,
  onGoHome,
  isMuted,
  onToggleSound,
  activeView,
}) => {
  return (
    <header className="no-print sticky top-0 z-40 bg-[#064e3b] text-white shadow-lg border-b border-[#059669]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* School & Lesson Brand */}
        <div
          onClick={onGoHome}
          className="flex items-center gap-3 cursor-pointer select-none group"
          title="العودة للصفحة الرئيسية"
        >
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-[#ffe082] to-[#d4a017] text-2xl shadow-md text-[#064e3b] font-black transition group-hover:scale-105">
            🇸🇦
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg font-black tracking-wide">
                مدرسة العروس الابتدائية
              </span>
              <span className="rounded-full bg-emerald-800 px-2 py-0.5 text-xs font-bold text-emerald-100 border border-emerald-600">
                الدرس ١٣
              </span>
            </div>
            <p className="text-xs font-semibold text-emerald-200">
              الدراسات الاجتماعية • الصف السادس الابتدائي • ملوك المملكة العربية السعودية (ص ٩٦–١٠١)
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onToggleSound();
            }}
            title={isMuted ? "تشغيل الصوت" : "كتم الصوت"}
            className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs sm:text-sm font-bold transition hover:bg-white/20 active:scale-95 cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="h-4 w-4 text-rose-300" />
                <span className="text-rose-200">كتم الصوت</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-emerald-300" />
                <span className="text-emerald-100">الصوت يعمل</span>
              </>
            )}
          </button>

          {/* Teacher Audio Sync Button */}
          {onOpenAudioSync && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenAudioSync();
              }}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs sm:text-sm font-extrabold transition active:scale-95 cursor-pointer ${
                customAudioCount > 0
                  ? "border-emerald-300 bg-emerald-800 text-white hover:bg-emerald-700 shadow-sm"
                  : "border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20"
              }`}
              title="مزامنة أصوات وتلاوات المعلم على هذا الجهاز"
            >
              <span>🎙️ أصوات المعلم</span>
              {customAudioCount > 0 ? (
                <span className="rounded-full bg-emerald-400 text-emerald-950 px-1.5 py-0.2 text-[10px] font-black">
                  مفعلة ✓
                </span>
              ) : (
                <span className="rounded-full bg-white/20 px-1.5 py-0.2 text-[10px] font-bold text-emerald-200">
                  مزامنة
                </span>
              )}
            </button>
          )}

          {/* Textbook Button */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenTextbook();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-900/60 px-3 py-2 text-xs sm:text-sm font-extrabold text-white transition hover:bg-emerald-800 active:scale-95 cursor-pointer"
            title="عرض صفحات الكتاب المدرسي (ص ٩٦ – ١٠١)"
          >
            <BookOpen className="h-4 w-4 text-emerald-300" />
            <span>📖 الكتاب</span>
          </button>

          {/* Simple Final Assessment Button */}
          {onOpenFinalAssessment && (
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenFinalAssessment();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-300/40 bg-emerald-800/80 px-3 py-2 text-xs sm:text-sm font-extrabold text-emerald-100 transition hover:bg-emerald-700 active:scale-95 cursor-pointer"
              title="حل التقويم الختامي لدرس ملوك المملكة (ص ١٠١)"
            >
              <ClipboardCheck className="h-4 w-4 text-emerald-300" />
              <span>📝 التقويم الختامي</span>
            </button>
          )}

          {/* Competition Button */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenCompetition();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-amber-300/40 bg-amber-900/40 px-3 py-2 text-xs sm:text-sm font-extrabold text-amber-200 transition hover:bg-amber-800/60 active:scale-95 cursor-pointer"
            title="الانضمام إلى المسابقة المباشرة بالرمز"
          >
            <Trophy className="h-4 w-4 text-amber-300" />
            <span>🏆 المسابقة</span>
          </button>

          {/* Teacher Dashboard Entry */}
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onOpenTeacherLogin();
            }}
            className={`flex items-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-sm font-black transition active:scale-95 cursor-pointer shadow-md ${
              activeView === "teacher"
                ? "bg-white text-[#064e3b]"
                : "bg-[#d4a017] text-[#064e3b] hover:bg-[#b8860b] hover:text-white"
            }`}
            title="لوحة المعلم"
          >
            <UserCheck className="h-4 w-4" />
            <span>👨‍🏫 دخول المعلم</span>
          </button>
        </div>
      </div>
    </header>
  );
};
