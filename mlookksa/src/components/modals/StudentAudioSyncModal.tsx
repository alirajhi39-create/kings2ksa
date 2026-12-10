import React, { useState } from "react";
import { X, Volume2, CloudDownload, Upload, CheckCircle2, AlertCircle, Music } from "lucide-react";
import { sound } from "../../utils/soundService";
import { syncAudiosFromCloud } from "../../utils/mediaStorage";

interface StudentAudioSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultPin?: string;
}

export const StudentAudioSyncModal: React.FC<StudentAudioSyncModalProps> = ({
  isOpen,
  onClose,
  defaultPin = "139613",
}) => {
  const [pin, setPin] = useState(defaultPin);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [customAudioCount, setCustomAudioCount] = useState(() => Object.keys(sound.getAllCustomAudio()).length);

  if (!isOpen) return null;

  // Cloud Sync
  const handleCloudSync = async () => {
    if (!pin.trim()) {
      setStatusMessage({ text: "⚠️ يرجى إدخال رمز المعلم أو رمز المسابقة.", isError: true });
      return;
    }

    sound.playClick();
    setLoading(true);
    setStatusMessage({ text: `⏳ جارٍ الاتصال واستلام أصوات وتلاوات المعلم (الرمز ${pin})...` });

    try {
      const res = await syncAudiosFromCloud(pin.trim());
      if (res.ok && res.payload && res.payload.sounds) {
        const count = await sound.importAudioPackage(res.payload.sounds);
        setCustomAudioCount(Object.keys(sound.getAllCustomAudio()).length);
        sound.playCorrect();
        setStatusMessage({
          text: `🎉 ما شاء الله! تم استلام وتثبيت ${count} صوتاً وتلاوة من المعلم بنجاح على هذا الجهاز!`,
          isError: false,
        });
      } else {
        sound.playWrong();
        setStatusMessage({
          text: `⚠️ ${res.error || "لم يتم العثور على حزمة أصوات بهذا الرمز. تأكد أن المعلم ضغط «نشر ومزامنة الأصوات» أولاً."}`,
          isError: true,
        });
      }
    } catch {
      sound.playWrong();
      setStatusMessage({
        text: "❌ تعذر الاتصال بالخادم السحابي، تأكد من اتصال الإنترنت أو استخدم استيراد الملف.",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Import JSON File
  const handleFileImport = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (parsed.sounds && typeof parsed.sounds === "object") {
          const count = await sound.importAudioPackage(parsed.sounds);
          setCustomAudioCount(Object.keys(sound.getAllCustomAudio()).length);
          sound.playCorrect();
          setStatusMessage({
            text: `✅ تم استيراد وتثبيت ${count} صوتاً وتلاوة بنجاح على هذا الجهاز!`,
            isError: false,
          });
        } else {
          setStatusMessage({ text: "⚠️ الملف غير صالح لحزمة الأصوات.", isError: true });
        }
      } catch {
        setStatusMessage({ text: "❌ تعذر قراءة ملف حزمة الأصوات.", isError: true });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-emerald-200 max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={() => {
            sound.stopAll();
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 left-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center border-b border-emerald-100 pb-4">
          <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#0f766e] to-[#0b4f3f] text-2xl text-white shadow-md">
            <Volume2 className="h-7 w-7" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#0b4f3f]">
            مزامنة أصوات وتلاوات المعلم
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500">
            لتشغيل أصوات وتلاوات المعلم المسجلة والمرفوعة على جهازك
          </p>
        </div>

        {/* Current Device Audio Status Badge */}
        <div className="my-5 rounded-2xl border-2 border-emerald-100 bg-[#fdfbf7] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Music className="h-5 w-5 text-emerald-700" />
            <div>
              <span className="text-xs font-bold text-slate-500 block">حالة الأصوات على هذا الجهاز:</span>
              <span className="text-sm font-black text-[#0b4f3f]">
                {customAudioCount > 0
                  ? `أصوات المعلم مفعّلة (${customAudioCount} صوتاً وتلاوة) ✅`
                  : "أصوات النظام الافتراضية (القراءة الآلية)"}
              </span>
            </div>
          </div>
          {customAudioCount > 0 && (
            <button
              type="button"
              onClick={() => {
                sound.speak("مرحباً بك، أصوات المعلم تعمل بنجاح على جهازك!");
              }}
              className="btn-ghost text-xs py-1.5 px-3 cursor-pointer"
            >
              🔊 تجربة
            </button>
          )}
        </div>

        {/* Method 1: Cloud Sync with PIN */}
        <div className="space-y-3 rounded-2xl border-2 border-emerald-200 bg-[#e6f6f3]/50 p-4">
          <div className="flex items-center gap-1.5 font-black text-[#0b4f3f] text-sm">
            <CloudDownload className="h-4 w-4 text-[#0f766e]" />
            <span>الطريقة ١: المزامنة السحابية بالرمز (أونلاين)</span>
          </div>
          <p className="text-xs font-bold text-slate-600">
            أدخل رمز المعلم أو رمز المسابقة الذي يشاركه معك المعلم لتحميل الأصوات مباشرة:
          </p>

          <div className="flex gap-2">
            <input
              type="text"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="مثال: 139613"
              className="flex-1 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-base font-black text-center tracking-wider text-[#0b4f3f] outline-none focus:border-[#0f766e]"
            />
            <button
              type="button"
              disabled={loading}
              onClick={handleCloudSync}
              className="btn-primary text-xs sm:text-sm py-2 px-5 cursor-pointer shadow-sm disabled:opacity-60"
            >
              {loading ? "⏳ جارٍ التحميل..." : "🔄 استلام الأصوات"}
            </button>
          </div>
        </div>

        {/* Method 2: Import Audio File */}
        <div className="mt-4 space-y-2 rounded-2xl border-2 border-slate-200 bg-white p-4">
          <div className="flex items-center gap-1.5 font-black text-slate-800 text-sm">
            <Upload className="h-4 w-4 text-slate-600" />
            <span>الطريقة ٢: استيراد ملف حزمة الأصوات (بدون إنترنت)</span>
          </div>
          <p className="text-xs font-bold text-slate-500">
            إذا شارك معك المعلم ملف حزمة الأصوات (.json) عبر الواتساب أو التيمز:
          </p>

          <label className="btn-ghost w-full py-2.5 text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-2">
            <Upload className="h-4 w-4" />
            <span>اختر ملف حزمة الأصوات (.json)</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileImport(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div
            className={`mt-4 rounded-2xl p-3 text-center text-xs sm:text-sm font-bold animate-pop flex items-center justify-center gap-2 ${
              statusMessage.isError
                ? "bg-rose-50 border border-rose-200 text-rose-800"
                : "bg-emerald-50 border border-emerald-200 text-emerald-900 font-black"
            }`}
          >
            {statusMessage.isError ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              sound.stopAll();
              sound.playClick();
              onClose();
            }}
            className="btn-primary text-xs sm:text-sm py-2 px-6 cursor-pointer"
          >
            تم وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
