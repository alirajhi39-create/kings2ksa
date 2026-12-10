import React, { useState } from "react";
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Users,
  Calendar,
  Save,
  Archive,
} from "lucide-react";
import { StudentRecord, TOTAL_MAX_POINTS } from "../../data/hajjLessonData";
import { sound } from "../../utils/soundService";

export interface StudentBackupPayload {
  version: number;
  type: "hajj_students_backup";
  exportedAt: string;
  timestamp: number;
  schoolName: string;
  teacherName: string;
  studentsCount: number;
  students: StudentRecord[];
}

interface StudentBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStudents: StudentRecord[];
  onRestoreStudents: (restored: StudentRecord[]) => void;
  teacherName?: string;
  schoolName?: string;
}

export const StudentBackupModal: React.FC<StudentBackupModalProps> = ({
  isOpen,
  onClose,
  currentStudents,
  onRestoreStudents,
  teacherName = "علي راجحي",
  schoolName = "مدرسة العروس الابتدائية",
}) => {
  const [activeTab, setActiveTab] = useState<"import" | "export">("import");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedStudents, setParsedStudents] = useState<StudentRecord[] | null>(null);
  const [backupMeta, setBackupMeta] = useState<{
    exportedAt?: string;
    schoolName?: string;
    teacherName?: string;
    count: number;
  } | null>(null);
  const [importMode, setImportMode] = useState<"merge" | "replace">("merge");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle Export Full JSON Backup
  const handleExportJSON = () => {
    sound.playClick();
    const payload: StudentBackupPayload = {
      version: 1,
      type: "hajj_students_backup",
      exportedAt: new Date().toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      timestamp: Date.now(),
      schoolName,
      teacherName,
      studentsCount: currentStudents.length,
      students: currentStudents,
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `نسخة_احتياطية_نتائج_الطلاب_درس_حج_بيت_الله_الحرام_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    sound.playCorrect();
    setSuccessMessage(`✅ تم تصدير نسخة احتياطية لـ (${currentStudents.length}) طالباً بنجاح!`);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  // Handle Export CSV
  const handleExportCSV = () => {
    sound.playClick();
    const headers = [
      "الرقم",
      "اسم الطالب",
      "الشعبة",
      "المحاولات",
      "النقاط",
      "من 140",
      "نسبة التقدم %",
      "الحالة",
      "آخر نشاط",
    ];

    const rows = currentStudents.map((s, idx) => [
      idx + 1,
      `"${s.name}"`,
      `"${s.classroom}"`,
      s.attempts,
      s.points,
      TOTAL_MAX_POINTS,
      Math.round((s.points / TOTAL_MAX_POINTS) * 100),
      `"${s.status}"`,
      `"${s.lastActive}"`,
    ]);

    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `نتائج_درس_حج_بيت_الله_الحرام_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Parse Uploaded Backup File (JSON or CSV)
  const handleFileChange = (file: File) => {
    if (!file) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    setSelectedFile(file);

    const isJSON = file.name.endsWith(".json") || file.type.includes("json");
    const isCSV = file.name.endsWith(".csv") || file.type.includes("csv") || file.type.includes("excel");

    const reader = new FileReader();

    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (!content) {
        setErrorMessage("الملف المرفوع فارغ.");
        return;
      }

      if (isJSON) {
        try {
          const parsed = JSON.parse(content);
          let studentsList: StudentRecord[] = [];

          if (parsed.type === "hajj_students_backup" && Array.isArray(parsed.students)) {
            studentsList = parsed.students;
            setBackupMeta({
              exportedAt: parsed.exportedAt,
              schoolName: parsed.schoolName,
              teacherName: parsed.teacherName,
              count: studentsList.length,
            });
          } else if (Array.isArray(parsed)) {
            studentsList = parsed;
            setBackupMeta({ count: studentsList.length });
          } else if (parsed.students && Array.isArray(parsed.students)) {
            studentsList = parsed.students;
            setBackupMeta({ count: studentsList.length });
          } else {
            setErrorMessage("صيغة ملف النسخة الاحتياطية غير متوافقة.");
            return;
          }

          if (studentsList.length === 0) {
            setErrorMessage("لم يتم العثور على أي سجلات طلاب داخل النسخة الاحتياطية.");
            return;
          }

          setParsedStudents(studentsList);
          sound.playCorrect();
        } catch {
          setErrorMessage("فشل قراءة ملف JSON. تأكد من صحة الملف.");
        }
      } else if (isCSV) {
        // Parse CSV
        try {
          const lines = content.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim().length > 0);
          if (lines.length < 2) {
            setErrorMessage("ملف CSV لا يحتوي على بيانات كافية.");
            return;
          }

          const parsedList: StudentRecord[] = [];
          // Skip header line
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i];
            // Split by comma or semicolon, respecting quotes
            const parts = line.match(/(?:[^\s",;]+|"[^"]*")+/g) || line.split(/[,;\t]/);
            const cleanParts = parts.map((p) => p.replace(/^"|"$/g, "").trim());

            if (cleanParts.length >= 2) {
              // Expecting: [index, name, classroom, attempts, points, ...]
              const name = cleanParts[1] || cleanParts[0];
              const classroom = cleanParts[2] || "شعبة أ";
              const attempts = parseInt(cleanParts[3], 10) || 1;
              const points = parseInt(cleanParts[4], 10) || 0;
              const status = cleanParts[7] === "مكتمل" ? "مكتمل" : "قيد التنفيذ";

              if (name && name !== "اسم الطالب") {
                parsedList.push({
                  id: `st-csv-${Date.now()}-${i}`,
                  name,
                  classroom,
                  attempts,
                  points,
                  completedStations: points >= 140 ? 12 : Math.max(1, Math.round((points / 140) * 12)),
                  isCompleted: points >= 140,
                  status,
                  lastActive: cleanParts[8] || "مستورد من CSV",
                  stationResults: {},
                });
              }
            }
          }

          if (parsedList.length === 0) {
            setErrorMessage("تعذر استخراج بيانات الطلاب من ملف CSV.");
            return;
          }

          setParsedStudents(parsedList);
          setBackupMeta({ count: parsedList.length, exportedAt: "ملف CSV" });
          sound.playCorrect();
        } catch {
          setErrorMessage("فشل استخراج بيانات الطلاب من ملف CSV.");
        }
      } else {
        setErrorMessage("يرجى اختيار ملف بصيغة .json أو .csv.");
      }
    };

    reader.onerror = () => {
      setErrorMessage("تعذر قراءة الملف.");
    };

    reader.readAsText(file, "utf-8");
  };

  // Confirm and Execute Restore
  const handleApplyImport = () => {
    if (!parsedStudents || parsedStudents.length === 0) return;

    sound.playClick();
    let finalList: StudentRecord[] = [];

    if (importMode === "replace") {
      finalList = [...parsedStudents];
    } else {
      // Merge mode: add new students, update existing students if points or attempts are higher
      const map = new Map<string, StudentRecord>();
      currentStudents.forEach((st) => {
        map.set(st.name.trim().toLowerCase(), { ...st });
      });

      parsedStudents.forEach((newSt) => {
        const key = newSt.name.trim().toLowerCase();
        const existing = map.get(key);

        if (existing) {
          // Merge: take highest points and merge attempt history
          const combinedHistory = [
            ...(existing.attemptHistory || []),
            ...(newSt.attemptHistory || []),
          ];
          // deduplicate history by id
          const uniqueHistory = Array.from(
            new Map(combinedHistory.map((h) => [h.id, h])).values()
          );

          map.set(key, {
            ...existing,
            classroom: newSt.classroom || existing.classroom,
            points: Math.max(existing.points, newSt.points),
            attempts: Math.max(existing.attempts, newSt.attempts, uniqueHistory.length),
            completedStations: Math.max(existing.completedStations, newSt.completedStations),
            isCompleted: existing.isCompleted || newSt.isCompleted,
            status: existing.isCompleted || newSt.isCompleted ? "مكتمل" : existing.status,
            lastActive: newSt.lastActive || existing.lastActive,
            stationResults: {
              ...existing.stationResults,
              ...newSt.stationResults,
            },
            attemptHistory: uniqueHistory.length > 0 ? uniqueHistory : undefined,
            finalAssessment: newSt.finalAssessment || existing.finalAssessment,
          });
        } else {
          map.set(key, { ...newSt });
        }
      });

      finalList = Array.from(map.values());
    }

    onRestoreStudents(finalList);
    sound.playComplete();

    setSuccessMessage(
      `🎉 تم بنجاح ${importMode === "replace" ? "استبدال السجل واستعادة" : "دمج وتحديث"} بيانات (${parsedStudents.length}) طالباً!`
    );

    setTimeout(() => {
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-[#d4a017] text-xl font-black text-[#0b4f3f] shadow-sm">
              <Archive className="h-5 w-5 text-[#0b4f3f]" />
            </div>
            <div>
              <h3 className="text-lg font-black sm:text-xl">
                النسخ الاحتياطي واستيراد نتائج الطلاب
              </h3>
              <p className="text-xs text-emerald-200 font-bold">
                حفظ نسخة كاملة من درجات ومحاولات الطلاب واستعادتها في أي وقت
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

        {/* Tabs */}
        <div className="flex border-b border-emerald-100 bg-[#fdfbf7] p-2 gap-2">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab("import");
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs sm:text-sm font-black transition cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "import"
                ? "bg-[#0f766e] text-white shadow-xs"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-[#e6f6f3]"
            }`}
          >
            <Upload className="h-4 w-4" />
            <span>📥 استيراد نسخة احتياطية (Restore)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setActiveTab("export");
            }}
            className={`flex-1 rounded-xl py-2.5 text-xs sm:text-sm font-black transition cursor-pointer flex items-center justify-center gap-2 ${
              activeTab === "export"
                ? "bg-[#0f766e] text-white shadow-xs"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-[#e6f6f3]"
            }`}
          >
            <Download className="h-4 w-4" />
            <span>📦 تصدير نسخة احتياطية (Backup)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto p-6 space-y-5 bg-white text-slate-800">
          {/* Notifications */}
          {errorMessage && (
            <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-3.5 text-xs sm:text-sm font-black text-rose-900 animate-pop flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-3.5 text-xs sm:text-sm font-black text-emerald-950 animate-pop flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: IMPORT BACKUP */}
          {activeTab === "import" && (
            <div className="space-y-5">
              <div className="rounded-3xl border-2 border-dashed border-emerald-300 bg-[#fdfbf7] p-6 text-center hover:bg-emerald-50/50 transition">
                <div className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-[#0f766e]">
                  <Upload className="h-7 w-7" />
                </div>
                <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                  اختر ملف النسخة الاحتياطية (.json أو .csv)
                </h4>
                <p className="mt-1 text-xs text-slate-500 font-bold">
                  يدعم ملفات النسخ الاحتياطي الرسمية (JSON) وجداول نتائج الطلاب (CSV)
                </p>

                <label className="mt-4 inline-flex items-center gap-2 btn-primary text-xs sm:text-sm py-2.5 px-6 shadow-md cursor-pointer">
                  <Upload className="h-4 w-4" />
                  <span>{selectedFile ? "استبدال الملف المحدد" : "استعراض واختيار ملف"}</span>
                  <input
                    type="file"
                    accept=".json,.csv,application/json,text/csv"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileChange(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {/* Preview of Parsed Backup */}
              {parsedStudents && (
                <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/50 p-5 space-y-4 animate-pop">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      <div>
                        <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                          تمت قراءة النسخة الاحتياطية بنجاح!
                        </h4>
                        <span className="text-xs text-slate-500 font-bold">
                          الملف: {selectedFile?.name}
                        </span>
                      </div>
                    </div>

                    <span className="rounded-full bg-emerald-600 text-white px-3 py-1 text-xs font-black">
                      {parsedStudents.length} طالباً
                    </span>
                  </div>

                  {/* Metadata if available */}
                  {backupMeta && (
                    <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-600 bg-white p-3 rounded-2xl border border-emerald-200">
                      {backupMeta.exportedAt && (
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          <span>تاريخ النسخة: {backupMeta.exportedAt}</span>
                        </div>
                      )}
                      {backupMeta.schoolName && (
                        <div>المدرسة: {backupMeta.schoolName}</div>
                      )}
                      {backupMeta.teacherName && (
                        <div>المعلم: أ. {backupMeta.teacherName}</div>
                      )}
                      <div>إجمالي السجلات: {parsedStudents.length} طلاب</div>
                    </div>
                  )}

                  {/* Sample Students List */}
                  <div>
                    <span className="text-xs font-black text-[#0b4f3f] block mb-2">
                      معاينة لبعض الطلاب في النسخة:
                    </span>
                    <div className="grid gap-1.5 sm:grid-cols-2 max-h-40 overflow-y-auto">
                      {parsedStudents.slice(0, 6).map((st, idx) => (
                        <div
                          key={idx}
                          className="rounded-xl bg-white border border-emerald-100 p-2.5 flex items-center justify-between text-xs"
                        >
                          <span className="font-black text-slate-800 truncate">{st.name}</span>
                          <span className="font-bold text-[#0f766e]">
                            {st.classroom} • {st.points} ن
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Import Mode Chooser */}
                  <div className="pt-2">
                    <span className="block text-xs font-black text-[#0b4f3f] mb-2">
                      طريقة استيراد البيانات:
                    </span>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setImportMode("merge");
                        }}
                        className={`rounded-2xl border-2 p-3 text-right transition cursor-pointer ${
                          importMode === "merge"
                            ? "border-[#0f766e] bg-white text-[#0b4f3f] shadow-xs ring-2 ring-[#0f766e]/30"
                            : "border-slate-200 bg-white/70 text-slate-600"
                        }`}
                      >
                        <p className="font-black text-xs sm:text-sm">🔄 دمج مع السجل الحالي (موصى به)</p>
                        <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                          إضافة الطلاب الجدد وتحديث الدرجات الأعلى دون فقدان الطلاب الحاليين
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          sound.playClick();
                          setImportMode("replace");
                        }}
                        className={`rounded-2xl border-2 p-3 text-right transition cursor-pointer ${
                          importMode === "replace"
                            ? "border-rose-500 bg-white text-rose-900 shadow-xs ring-2 ring-rose-400/30"
                            : "border-slate-200 bg-white/70 text-slate-600"
                        }`}
                      >
                        <p className="font-black text-xs sm:text-sm">⚠️ استبدال السجل بالكامل</p>
                        <p className="text-[11px] font-bold text-slate-500 mt-0.5">
                          مسح قائمة الطلاب الحالية واستبدالها بالكامل ببيانات هذا الملف
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Apply Button */}
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setParsedStudents(null);
                        setSelectedFile(null);
                      }}
                      className="btn-ghost text-xs py-2.5 px-4 cursor-pointer"
                    >
                      إلغاء الملف
                    </button>

                    <button
                      type="button"
                      onClick={handleApplyImport}
                      className="btn-primary text-xs sm:text-sm py-2.5 px-6 shadow-md cursor-pointer flex items-center gap-1.5"
                    >
                      <Save className="h-4 w-4" />
                      <span>اعتماد واستيراد النتائج الآن 🚀</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: EXPORT BACKUP */}
          {activeTab === "export" && (
            <div className="space-y-4">
              <div className="rounded-3xl border-2 border-emerald-100 bg-[#fdfbf7] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#0f766e]" />
                    <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                      حالة سجل الطلاب الحالي:
                    </h4>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-black text-emerald-800">
                    {currentStudents.length} طلاب مسجلين
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-600 leading-relaxed">
                  يحتوي السجل الحالي على كافة نتائج المحطات الاثنتي عشرة، وعدد المحاولات، ودرجات المسابقات، وسجل محاولات كل طالب بالتفصيل.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {/* Full JSON Backup */}
                <div className="rounded-3xl border-2 border-amber-300 bg-amber-50/50 p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 font-black text-[#0b4f3f]">
                      <FileCode className="h-5 w-5 text-amber-600" />
                      <span className="text-sm sm:text-base">نسخة احتياطية كاملة (JSON)</span>
                    </div>
                    <p className="text-xs font-bold text-slate-600 mt-1.5 leading-relaxed">
                      الخيار الأفضل للنسخ الاحتياطي: يحفظ المحاولات، نتائج المحطات التفصيلية، والتواريخ بدقة 100% لاستعادتها لاحقاً.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="btn-gold text-xs sm:text-sm py-2.5 px-4 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 w-full"
                  >
                    <Download className="h-4 w-4" />
                    <span>تصدير نسخة احتياطية (.json)</span>
                  </button>
                </div>

                {/* CSV Excel Export */}
                <div className="rounded-3xl border-2 border-emerald-200 bg-emerald-50/40 p-5 flex flex-col justify-between space-y-3 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 font-black text-[#0b4f3f]">
                      <FileSpreadsheet className="h-5 w-5 text-emerald-700" />
                      <span className="text-sm sm:text-base">جدول إكسل (CSV)</span>
                    </div>
                    <p className="text-xs font-bold text-slate-600 mt-1.5 leading-relaxed">
                      ملف مجدول جاهز للفتح في برنامج Microsoft Excel لطباعة كشوف الدرجات ومشاركتها مع الإدارة المدرسية.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="btn-primary text-xs sm:text-sm py-2.5 px-4 shadow-sm cursor-pointer flex items-center justify-center gap-1.5 w-full"
                  >
                    <Download className="h-4 w-4" />
                    <span>تصدير ملف إكسل (.csv)</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-emerald-100 bg-[#fdfbf7] p-4">
          <span className="text-xs font-bold text-slate-500">
            مدرسة العروس الابتدائية • ملوك المملكة العربية السعودية (الصف السادس)
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost text-xs sm:text-sm py-2 px-5 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
