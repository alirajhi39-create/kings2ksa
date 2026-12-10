import React, { useState } from "react";
import { X, Database, CheckCircle2, AlertCircle, RefreshCw, Server, ExternalLink } from "lucide-react";
import { neonDb, DatabaseStatus } from "../../utils/neonDatabase";
import { sound } from "../../utils/soundService";

interface NeonConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NeonConfigModal: React.FC<NeonConfigModalProps> = ({ isOpen, onClose }) => {
  const [url, setUrl] = useState(() => neonDb.getConnectionUrl());
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<DatabaseStatus>(() => neonDb.getStatus());
  const [message, setMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  if (!isOpen) return null;

  const handleTestAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    setLoading(true);
    setMessage(null);

    const res = await neonDb.connect(url);
    setStatus(neonDb.getStatus());
    setLoading(false);

    if (res.ok) {
      sound.playCorrect();
      setMessage({
        text: "🎉 تم الاتصال بنجاح بقاعدة بيانات نيون (Neon PostgreSQL)! تم تجهيز الجداول ومزامنة البيانات تلقائياً.",
        isError: false,
      });
    } else {
      sound.playWrong();
      setMessage({
        text: `⚠️ ${res.error || "تعذر الاتصال، يرجى التأكد من صحة رابط الاتصال (Connection String)."}` ,
        isError: true,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative w-full max-w-xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border-2 border-emerald-200 max-h-[92vh] overflow-y-auto">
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

        {/* Header */}
        <div className="text-center border-b border-emerald-100 pb-4">
          <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-800 text-2xl text-white shadow-md">
            <Database className="h-7 w-7" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#0b4f3f]">
            قاعدة بيانات نيون السحابية (Neon PostgreSQL)
          </h3>
          <p className="mt-1 text-xs sm:text-sm font-bold text-slate-500">
            حفظ تلقائي وفوري للأصوات والدرجات والإعدادات على سحابة نيون
          </p>
        </div>

        {/* Current Status Badge */}
        <div className="my-5 rounded-2xl border-2 border-emerald-100 bg-[#fdfbf7] p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-emerald-700" />
            <div>
              <span className="text-xs font-bold text-slate-500 block">حالة الاتصال الحالية:</span>
              <span className="text-sm font-black text-[#0b4f3f]">
                {status.connected ? "🟢 متصلة بنجاح — Neon (سحابية)" : "🔴 غير متصلة"}
              </span>
            </div>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
            PostgreSQL v16
          </span>
        </div>

        <form onSubmit={handleTestAndSave} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs sm:text-sm font-black text-[#0b4f3f]">
                🔑 رابط اتصال نيون (Neon Connection String / DATABASE_URL):
              </label>
              <a
                href="https://neon.tech"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <span>موقع نيون</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <textarea
              rows={3}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="postgresql://user:password@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require"
              dir="ltr"
              className="w-full rounded-2xl border-2 border-emerald-200 bg-slate-50 p-3 text-xs sm:text-sm font-mono text-slate-800 outline-none focus:border-[#0f766e] focus:bg-white"
            />
            <p className="mt-1 text-[11px] font-bold text-slate-400">
              💡 يمكنك نسخ الرابط المباشر من لوحة تحكم Neon Dashboard ولصقه هنا.
            </p>
          </div>

          {/* Status Message */}
          {message && (
            <div
              className={`rounded-2xl p-3.5 text-xs sm:text-sm font-bold animate-pop flex items-center gap-2 ${
                message.isError
                  ? "bg-rose-50 border border-rose-300 text-rose-900"
                  : "bg-emerald-50 border border-emerald-300 text-emerald-950 font-black"
              }`}
            >
              {message.isError ? (
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost text-xs sm:text-sm py-2.5 px-4 cursor-pointer"
            >
              إلغاء
            </button>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary text-xs sm:text-sm py-2.5 px-6 cursor-pointer shadow-md flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "جارٍ الفحص..." : "حفظ واختبار الاتصال بنيون"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
