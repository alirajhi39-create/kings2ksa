import React, { useState } from "react";
import {
  StudentRecord,
  StudentAttemptDetail,
  TOTAL_MAX_POINTS,
} from "../../data/hajjLessonData";
import {
  SOCIAL_STUDIES_STATIONS,
  SOCIAL_STUDIES_OBJECTIVES,
  SOCIAL_STUDIES_TEXTBOOK_SOLUTIONS,
} from "../../data/socialStudiesLessonData";
import { sound } from "../../utils/soundService";
import { TeacherAudioCustomizer } from "./TeacherAudioCustomizer";
import { StudentProgressPDFModal } from "../modals/StudentProgressPDFModal";
import { DatabaseStatusBadge } from "../DatabaseStatusBadge";
import { NeonConfigModal } from "../modals/NeonConfigModal";
import { StudentAttemptsModal } from "../modals/StudentAttemptsModal";
import { StudentBackupModal } from "../modals/StudentBackupModal";
import { EditStudentModal } from "../modals/EditStudentModal";
import {
  RefreshCw,
  Home,
  Users,
  Smartphone,
  Printer,
  FileSpreadsheet,
  LogOut,
  ChevronDown,
  ChevronUp,
  Volume2,
  BookOpen,
  Search,
  Plus,
  Trash2,
  Eye,
  X,
  Award,
  Target,
  Upload,
  PenTool,
  Clock,
  Edit3,
  FileText,
  Archive,
  ClipboardCheck,
  Sparkles,
  Check,
} from "lucide-react";

interface TeacherDashboardProps {
  students: StudentRecord[];
  onUpdateStudents: (updated: StudentRecord[]) => void;
  onGoHome: () => void;
  onLogout: () => void;
  onOpenWhiteboardQuiz: () => void;
  onOpenSingleClassCompetition: (classroom: string) => void;
  onOpenDeviceQuizModal: () => void;
  teacherPin: string;
  onUpdateTeacherPin: (newPin: string) => void;
  teacherName: string;
  onUpdateTeacherName: (newName: string) => void;
  schoolName: string;
  onUpdateSchoolName: (newName: string) => void;
  teacherSignature?: string | null;
  onUpdateTeacherSignature: (sig: string | null) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  students,
  onUpdateStudents,
  onGoHome,
  onLogout,
  onOpenWhiteboardQuiz,
  onOpenSingleClassCompetition,
  onOpenDeviceQuizModal,
  teacherPin,
  onUpdateTeacherPin,
  teacherName,
  onUpdateTeacherName,
  schoolName,
  onUpdateSchoolName,
  teacherSignature,
  onUpdateTeacherSignature,
}) => {
  const activeStations = SOCIAL_STUDIES_STATIONS;
  const maxLessonPoints = activeStations.reduce((acc, s) => acc + s.maxPoints, 0) || TOTAL_MAX_POINTS;
  // Selected classroom filter
  const [selectedClassroom, setSelectedClassroom] = useState<string>("الكل");
  const [searchQuery, setSearchQuery] = useState("");

  // Collapsible sections
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [voicesOpen, setVoicesOpen] = useState(false);
  const [strategiesOpen, setStrategiesOpen] = useState(false);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [progressPDFModalOpen, setProgressPDFModalOpen] = useState(false);
  const [neonModalOpen, setNeonModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  // Settings local state
  const [tempSchool, setTempSchool] = useState(schoolName);
  const [tempTeacher, setTempTeacher] = useState(teacherName);
  const [tempPin, setTempPin] = useState(teacherPin);
  const [tempVolume, setTempVolume] = useState(sound.getVolume());
  const [tempRate, setTempRate] = useState(sound.getSpeechRate());
  const [settingsNotice, setSettingsNotice] = useState("");

  // Modals state
  const [addStudentModalOpen, setAddStudentModalOpen] = useState(false);
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClass, setNewStudentClass] = useState("شعبة أ");

  const [studentReportModal, setStudentReportModal] = useState<StudentRecord | null>(null);
  const [attemptsModalStudent, setAttemptsModalStudent] = useState<StudentRecord | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);

  // Single student update handler
  const handleUpdateSingleStudent = (updated: StudentRecord) => {
    const updatedList = students.map((s) => (s.id === updated.id ? updated : s));
    onUpdateStudents(updatedList);
    if (studentReportModal && studentReportModal.id === updated.id) {
      setStudentReportModal(updated);
    }
    if (attemptsModalStudent && attemptsModalStudent.id === updated.id) {
      setAttemptsModalStudent(updated);
    }
    if (editingStudent && editingStudent.id === updated.id) {
      setEditingStudent(updated);
    }
  };

  // Quick action: Mark student status as Completed with 12 stations and 140 points
  const handleMarkStudentCompleted = (st: StudentRecord) => {
    sound.playCorrect();
    const allStationResults: Record<number, { points: number; tries: number; firstTryCorrect: boolean }> = {};
    SOCIAL_STUDIES_STATIONS.forEach((s) => {
      allStationResults[s.id] = { points: s.maxPoints, tries: 1, firstTryCorrect: true };
    });

    const history = st.attemptHistory ? [...st.attemptHistory] : [];
    if (history.length === 0) {
      history.push({
        id: `att-${st.id}-completed-${Date.now()}`,
        attemptNumber: 1,
        date: "اليوم",
        points: TOTAL_MAX_POINTS,
        maxPoints: TOTAL_MAX_POINTS,
        completedStations: 12,
        status: "مكتمل",
        duration: "الحصة الصفية",
        notes: "تم تعديل الحالة إلى مكتمل من قبل المعلم 🌟",
      });
    } else {
      history[history.length - 1] = {
        ...history[history.length - 1],
        points: TOTAL_MAX_POINTS,
        completedStations: 12,
        status: "مكتمل",
        notes: "تم تعديل الحالة إلى مكتمل من قبل المعلم 🌟",
      };
    }

    const updated: StudentRecord = {
      ...st,
      points: TOTAL_MAX_POINTS,
      completedStations: 12,
      isCompleted: true,
      status: "مكتمل",
      lastActive: "تم الاعتماد كمكتمل الآن",
      stationResults: allStationResults,
      attemptHistory: history,
      finalAssessment: st.finalAssessment || {
        score: 20,
        maxScore: 20,
        date: new Date().toLocaleDateString("ar-SA"),
        passed: true,
        notes: "مجتاز ومتقن للتقويم الختامي",
      },
    };

    handleUpdateSingleStudent(updated);
  };

  // Quick action: Record/Set Final Assessment for Student
  const handleQuickAddAssessment = (st: StudentRecord, score = 20) => {
    sound.playCorrect();
    const updated: StudentRecord = {
      ...st,
      finalAssessment: {
        score,
        maxScore: 20,
        date: new Date().toLocaleDateString("ar-SA"),
        passed: score >= 10,
        notes: "تم رصد التقويم الختامي من قبل المعلم بنجاح ⭐",
      },
    };
    handleUpdateSingleStudent(updated);
  };

  const getStudentHistory = (st: StudentRecord): StudentAttemptDetail[] => {
    if (st.attemptHistory && st.attemptHistory.length > 0) {
      return st.attemptHistory;
    }
    if (st.attempts > 0 || st.points > 0) {
      const fallbackList: StudentAttemptDetail[] = [];
      for (let i = 1; i <= Math.max(1, st.attempts); i++) {
        fallbackList.push({
          id: `att-${st.id}-${i}`,
          attemptNumber: i,
          date: i === st.attempts ? st.lastActive || "اليوم" : "سابقاً",
          points: i === st.attempts ? st.points : Math.max(0, st.points - (st.attempts - i) * 15),
          maxPoints: TOTAL_MAX_POINTS,
          completedStations: i === st.attempts ? st.completedStations : Math.max(1, st.completedStations - 2),
          status: i === st.attempts ? st.status : "قيد التنفيذ",
          duration: "8 دقائق",
          notes: i === st.attempts ? "المحاولة المعتمدة الحالية" : "محاولة سابقة",
        });
      }
      return fallbackList;
    }
    return [];
  };

  // Filter students
  const filteredStudents = students.filter((st) => {
    const matchesClass = selectedClassroom === "الكل" || st.classroom === selectedClassroom;
    const matchesSearch =
      !searchQuery.trim() ||
      st.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      st.classroom.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchesClass && matchesSearch;
  });

  // Aggregate stats
  const totalStudents = students.length;
  const totalAttempts = students.reduce((acc, s) => acc + s.attempts, 0);
  const completedCount = students.filter((s) => s.isCompleted).length;
  const inProgressCount = students.filter((s) => !s.isCompleted && s.completedStations > 0).length;
  const avgPoints =
    totalStudents > 0
      ? Math.round(students.reduce((acc, s) => acc + s.points, 0) / totalStudents)
      : 0;
  const avgPercent = Math.round((avgPoints / maxLessonPoints) * 100);

  // 12 Station Analytics for active lesson
  const stationStats = activeStations.map((st) => {
    let answered = 0;
    let firstTryCount = 0;
    let totalPointsAchieved = 0;

    students.forEach((s) => {
      const res = s.stationResults[st.id];
      if (res) {
        answered++;
        totalPointsAchieved += res.points;
        if (res.firstTryCorrect) firstTryCount++;
      }
    });

    const completionRate = totalStudents > 0 ? Math.round((answered / totalStudents) * 100) : 0;
    const firstTryRate = answered > 0 ? Math.round((firstTryCount / answered) * 100) : 0;

    return {
      station: st,
      answered,
      firstTryCount,
      completionRate,
      firstTryRate,
    };
  });

  // Save settings
  const handleSaveSettings = () => {
    sound.playCorrect();
    onUpdateSchoolName(tempSchool.trim() || "مدرسة العروس الابتدائية");
    onUpdateTeacherName(tempTeacher.trim() || "علي راجحي");
    if (tempPin.trim().length >= 4) {
      onUpdateTeacherPin(tempPin.trim());
    }
    sound.setVolume(tempVolume);
    sound.setSpeechRate(tempRate);
    setSettingsNotice("✅ تم حفظ الإعدادات بنجاح وستُطبَّق مباشرةً.");
    setTimeout(() => setSettingsNotice(""), 4000);
  };

  // Add Student Handler
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    sound.playClick();
    const newRecord: StudentRecord = {
      id: `st-${Date.now()}`,
      name: newStudentName.trim(),
      classroom: newStudentClass,
      attempts: 1,
      points: 0,
      completedStations: 0,
      isCompleted: false,
      status: "لم يبدأ",
      lastActive: "الآن",
      stationResults: {},
    };

    onUpdateStudents([newRecord, ...students]);
    setNewStudentName("");
    setAddStudentModalOpen(false);
  };

  // Delete Student
  const handleDeleteStudent = (id: string, name: string) => {
    if (confirm(`هل أنت متأكد من حذف الطالب «${name}»؟`)) {
      sound.playClick();
      onUpdateStudents(students.filter((s) => s.id !== id));
    }
  };

  // Export to CSV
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

    const rows = students.map((s, idx) => [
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

  // Open printable student progress PDF report
  const handlePrintClassroom = () => {
    sound.playClick();
    setProgressPDFModalOpen(true);
  };

  return (
    <div className="space-y-8 animate-pop pb-12">
      {/* Top Navbar for Teacher */}
      <header className="pattern-bg rounded-3xl p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-emerald-800/80 px-3 py-1 text-xs font-bold text-emerald-100 border border-emerald-600">
                الدراسات الاجتماعية • الصف السادس الابتدائي
              </span>
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-black">
              👨‍🏫 لوحة المعلم — ملوك المملكة العربية السعودية (ص ٩٦–١٠١)
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-bold text-emerald-100">
              {schoolName} • الدراسات الاجتماعية (الصف السادس) • أ. {teacherName}
            </p>
            <div className="mt-2.5">
              <DatabaseStatusBadge light={true} onOpenConfig={() => setNeonModalOpen(true)} />
            </div>
          </div>

          {/* Top Quick Actions Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onGoHome();
              }}
              className="flex items-center gap-1.5 rounded-xl border-2 border-white/40 px-3.5 py-2 text-xs sm:text-sm font-black hover:bg-white/10 transition cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>صفحة الطالب</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                alert("تم تحديث البيانات بنجاح!");
              }}
              className="flex items-center gap-1.5 rounded-xl border-2 border-white/40 px-3.5 py-2 text-xs sm:text-sm font-black hover:bg-white/10 transition cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
              <span>تحديث</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenSingleClassCompetition(
                  selectedClassroom === "الكل" ? "شعبة أ" : selectedClassroom
                );
              }}
              className="flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-3.5 py-2 text-xs sm:text-sm font-black text-white shadow-md hover:bg-[#0b4f3f] transition cursor-pointer"
              title="مسابقة بين جميع طلاب شعبة واحدة بدون مجموعتين"
            >
              <Target className="h-4 w-4" />
              <span>🎯 مسابقة طلاب شعبة واحدة (السبورة)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenDeviceQuizModal();
              }}
              className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] shadow-md hover:bg-amber-400 transition cursor-pointer"
            >
              <Smartphone className="h-4 w-4" />
              <span>📱 مسابقة بالأجهزة (رمز PIN)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onOpenWhiteboardQuiz();
              }}
              className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs sm:text-sm font-black text-white shadow-md hover:bg-rose-700 transition cursor-pointer"
            >
              <Users className="h-4 w-4" />
              <span>👥 مسابقة المجموعتين (السبورة)</span>
            </button>

            <button
              type="button"
              onClick={handlePrintClassroom}
              className="flex items-center gap-1.5 rounded-xl bg-[#d4a017] px-3.5 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] hover:bg-amber-400 transition cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>🖨️ تقرير الشعبة PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setPlanModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] hover:bg-emerald-50 transition cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              <span>📚 خطة الدرس والحلول</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setBackupModalOpen(true);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs sm:text-sm font-black text-white hover:bg-teal-800 transition cursor-pointer shadow-md"
              title="النسخ الاحتياطي واستيراد وتصدير نتائج ومحاولات الطلاب"
            >
              <Archive className="h-4 w-4" />
              <span>📦 نسخة احتياطية واستيراد</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs sm:text-sm font-black text-[#0b4f3f] hover:bg-emerald-50 transition cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
              <span>⬇️ تصدير Excel (CSV)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onLogout();
              }}
              className="flex items-center gap-1.5 rounded-xl border-2 border-white/40 px-3 py-2 text-xs sm:text-sm font-black text-rose-200 hover:bg-white/10 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج</span>
            </button>
          </div>
        </div>
      </header>

      {/* Classroom Filter Bar & Add Student */}
      <section className="card p-4 flex flex-wrap items-center justify-between gap-3 bg-white border border-emerald-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-black text-[#0b4f3f]">🏫 تصفية الشعبة:</span>
          {["الكل", "شعبة أ", "شعبة ب"].map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => {
                sound.playClick();
                setSelectedClassroom(cls);
              }}
              className={`rounded-xl px-4 py-2 text-sm font-black transition cursor-pointer ${
                selectedClassroom === cls
                  ? "bg-[#0f766e] text-white shadow-xs"
                  : "bg-white border border-emerald-200 text-[#0b4f3f] hover:bg-[#e6f6f3]"
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setAddStudentModalOpen(true);
          }}
          className="btn-primary text-sm py-2 px-4 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة طالب للفصل</span>
        </button>
      </section>

      {/* Section 1: Settings Collapsible */}
      <section className="card overflow-hidden bg-white border border-emerald-200 shadow-sm">
        <button
          type="button"
          onClick={() => setSettingsOpen(!settingsOpen)}
          className="flex w-full items-center justify-between p-5 text-right font-black text-lg text-[#0b4f3f] bg-gradient-to-r from-emerald-50/50 to-white hover:bg-emerald-50 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <span>⚙️</span>
            <span>إعدادات الصوت والمسابقات وبيانات المدرسة والشهادات</span>
          </span>
          {settingsOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>

        {settingsOpen && (
          <div className="p-6 border-t border-emerald-100 space-y-6 animate-pop">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* School Name */}
              <div>
                <label className="block text-xs font-black text-slate-600 mb-1">اسم المدرسة:</label>
                <input
                  type="text"
                  value={tempSchool}
                  onChange={(e) => setTempSchool(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm font-bold outline-none focus:border-[#0f766e]"
                />
              </div>

              {/* Teacher Name */}
              <div>
                <label className="block text-xs font-black text-slate-600 mb-1">اسم المعلم:</label>
                <input
                  type="text"
                  value={tempTeacher}
                  onChange={(e) => setTempTeacher(e.target.value)}
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm font-bold outline-none focus:border-[#0f766e]"
                />
              </div>

              {/* Password PIN Change */}
              <div>
                <label className="block text-xs font-black text-slate-600 mb-1">
                  🔑 كلمة مرور المعلم:
                </label>
                <input
                  type="password"
                  value={tempPin}
                  onChange={(e) => setTempPin(e.target.value)}
                  placeholder="كلمة مرور المعلم..."
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2 text-sm font-bold outline-none focus:border-[#0f766e]"
                />
              </div>

              {/* Sound Volume */}
              <div>
                <div className="flex justify-between text-xs font-black text-slate-600 mb-1">
                  <span>مستوى الصوت العام:</span>
                  <span>{Math.round(tempVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tempVolume}
                  onChange={(e) => setTempVolume(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Speech Rate */}
              <div>
                <div className="flex justify-between text-xs font-black text-slate-600 mb-1">
                  <span>سرعة القراءة الصوتية (TTS):</span>
                  <span>{tempRate}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={tempRate}
                  onChange={(e) => setTempRate(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Test Audio Button */}
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    sound.speak("مرحباً بكم في درس ملوك المملكة العربية السعودية بمدرسة العروس الابتدائية");
                  }}
                  className="btn-ghost w-full py-2 text-sm cursor-pointer"
                >
                  <Volume2 className="h-4 w-4 text-emerald-600" />
                  <span>🔊 تجربة الصوت الآن</span>
                </button>
              </div>

              {/* Teacher Signature Upload Card */}
              <div className="rounded-2xl border-2 border-emerald-200 bg-[#fdfbf7] p-4 sm:p-5 sm:col-span-2 lg:col-span-3">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <PenTool className="h-5 w-5 text-[#0f766e]" />
                      <h4 className="text-sm font-black text-[#0b4f3f]">
                        ✍️ صورة توقيع المعلم المعتمد للشهادات والتقارير
                      </h4>
                    </div>
                    <p className="text-xs font-bold text-slate-500">
                      يظهر التوقيع المرفوع مباشرةً على شهادة التقدير الختامية وتقارير تقدم الطلاب PDF وتقارير المسابقات.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {teacherSignature ? (
                      <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-emerald-300 shadow-xs">
                        <div className="bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 text-center">
                          <span className="text-[10px] font-black text-[#0b4f3f] block">أ. {teacherName}</span>
                          <div className="my-1 border-t border-[#d4a017]/60 w-24 mx-auto" />
                          <img
                            src={teacherSignature}
                            alt="معاينة التوقيع"
                            className="h-9 max-w-[120px] object-contain drop-shadow-xs mx-auto"
                          />
                          <span className="text-[9px] font-black text-[#0f766e] block">التوقيع</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm("هل تريد إزالة صورة توقيع المعلم واستعادة التوقيع الافتراضي؟")) {
                              onUpdateTeacherSignature(null);
                              setSettingsNotice("تمت إزالة صورة التوقيع والعودة للتوقيع الافتراضي.");
                              setTimeout(() => setSettingsNotice(""), 3500);
                            }
                          }}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                          title="حذف صورة التوقيع"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-slate-400 bg-white px-3 py-2 rounded-xl border border-slate-200">
                        لم يُرفع توقيع (يُعتمد التوقيع الخطي)
                      </span>
                    )}

                    <label className="btn-primary text-xs sm:text-sm py-2 px-4 shadow-sm cursor-pointer flex items-center gap-1.5">
                      <Upload className="h-4 w-4" />
                      <span>{teacherSignature ? "استبدال صورة التوقيع" : "رفع صورة التوقيع"}</span>
                      <input
                        type="file"
                        accept="image/*,.png,.jpg,.jpeg,.svg,.webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 8 * 1024 * 1024) {
                              alert("حجم صورة التوقيع كبير جداً (الحد الأقصى 8 ميجابايت)");
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              const dataUrl = reader.result as string;
                              onUpdateTeacherSignature(dataUrl);
                              sound.playCorrect();
                              setSettingsNotice("✅ تم رفع وحفظ صورة توقيع المعلم بنجاح!");
                              setTimeout(() => setSettingsNotice(""), 3500);
                            };
                            reader.readAsDataURL(file);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {settingsNotice && (
              <p className="text-xs font-black text-emerald-900 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                {settingsNotice}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSaveSettings}
                className="btn-primary text-sm py-2.5 px-6 shadow-md cursor-pointer"
              >
                <span>💾 حفظ جميع الإعدادات</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Custom Voices & Recitations for all stations and questions */}
      <section className="card overflow-hidden bg-white border border-emerald-200 shadow-sm">
        <button
          type="button"
          onClick={() => setVoicesOpen(!voicesOpen)}
          className="flex w-full items-center justify-between p-5 text-right font-black text-lg text-[#0b4f3f] bg-gradient-to-r from-emerald-50/50 to-white hover:bg-emerald-50 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <span>🎙️</span>
            <span>تخصيص الأصوات وتلاوات المعلم للمحطات والأسئلة (رفع ملف صوتي أو تسجيل مباشر)</span>
          </span>
          {voicesOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>

        {voicesOpen && (
          <div className="p-6 border-t border-emerald-100 space-y-4 animate-pop">
            <p className="text-xs font-bold text-slate-500">
              يمكن للمعلم تسجيل صوته الخاص عبر الميكروفون أو رفع ملفات صوتية (MP3 / WAV / M4A) لجميع المحطات والأسئلة، وتُحفظ وتُشغّل للطلاب فوراً:
            </p>
            <TeacherAudioCustomizer
              teacherPin={teacherPin}
              teacherName={teacherName}
              schoolName={schoolName}
            />
          </div>
        )}
      </section>

      {/* Section 3: Teaching Strategies & Textbook Solutions */}
      <section className="card overflow-hidden bg-white border border-emerald-200 shadow-sm">
        <button
          type="button"
          onClick={() => setStrategiesOpen(!strategiesOpen)}
          className="flex w-full items-center justify-between p-5 text-right font-black text-lg text-[#0b4f3f] bg-gradient-to-r from-emerald-50/50 to-white hover:bg-emerald-50 transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <span>📚</span>
            <span>استراتيجيات التدريس المقترحة وحلول أنشطة الكتاب (ص ٩٦–١٠١)</span>
          </span>
          {strategiesOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
        </button>

        {strategiesOpen && (
          <div className="p-6 border-t border-emerald-100 space-y-6 animate-pop">
            <div>
              <h3 className="text-base font-black text-[#0b4f3f] mb-3">
                🎯 الأهداف ونواتج التعلم لدرس ملوك المملكة (الصف السادس):
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {SOCIAL_STUDIES_OBJECTIVES.map((obj, oIdx) => (
                  <div
                    key={oIdx}
                    className="rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-3.5 text-xs sm:text-sm font-bold text-slate-700 flex items-start gap-2"
                  >
                    <span className="text-[#059669] font-black shrink-0">✓</span>
                    <span>{obj}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-emerald-100 pt-5">
              <h3 className="text-base font-black text-[#0b4f3f] mb-3">
                📝 نموذج الإجابات الرسمية لأنشطة الكتاب (ص ٩٦ – ١٠١):
              </h3>
              <div className="space-y-3">
                {Object.entries(SOCIAL_STUDIES_TEXTBOOK_SOLUTIONS).map(([k, item]) => (
                  <div
                    key={k}
                    className="rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4"
                  >
                    <p className="text-xs font-black text-[#0b4f3f]">{item.question}</p>
                    <p className="mt-1.5 text-sm font-bold text-slate-800 whitespace-pre-line leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Aggregate Stats Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">🧒</span>
          <p className="text-2xl font-black text-[#0b4f3f]">{totalStudents}</p>
          <span className="text-xs font-bold text-slate-400">إجمالي الطلاب</span>
        </div>

        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">🎯</span>
          <p className="text-2xl font-black text-[#0f766e]">{totalAttempts}</p>
          <span className="text-xs font-bold text-slate-400">المحاولات</span>
        </div>

        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">✅</span>
          <p className="text-2xl font-black text-emerald-600">{completedCount}</p>
          <span className="text-xs font-bold text-slate-400">رحلات مكتملة</span>
        </div>

        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">⏳</span>
          <p className="text-2xl font-black text-amber-600">{inProgressCount}</p>
          <span className="text-xs font-bold text-slate-400">قيد التنفيذ</span>
        </div>

        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">📊</span>
          <p className="text-2xl font-black text-[#0b4f3f]">{avgPercent}%</p>
          <span className="text-xs font-bold text-slate-400">متوسط النسبة</span>
        </div>

        <div className="card p-4 text-center bg-white border border-emerald-100">
          <span className="text-3xl block mb-1">🏆</span>
          <p className="text-2xl font-black text-[#d4a017]">{completedCount}</p>
          <span className="text-xs font-bold text-slate-400">شهادات صادرة</span>
        </div>
      </section>

      {/* 12 Stations Analytics Grid */}
      <section className="card p-6 bg-white border border-emerald-200 space-y-4">
        <div>
          <h2 className="text-xl font-black text-[#0b4f3f]">
            📍 تحليل أداء المحطات الاثنتي عشرة
          </h2>
          <p className="text-xs sm:text-sm font-bold text-slate-500 mt-0.5">
            يساعدك على تشخيص المحطات التي يحتاج فيها الطلاب إلى مزيدٍ من التوضيح والتكرار.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stationStats.map(({ station, answered, completionRate, firstTryRate }) => {
            let progressColor = "bg-emerald-500";
            if (completionRate < 50) progressColor = "bg-rose-400";
            else if (completionRate < 80) progressColor = "bg-amber-400";

            return (
              <div
                key={station.id}
                className="rounded-2xl border border-emerald-100 bg-[#fdfbf7] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{station.icon}</span>
                    <span className="text-sm font-black text-slate-800">
                      {station.id}. {station.title}
                    </span>
                  </div>
                  <span className="text-xs font-black text-[#0f766e]">{completionRate}%</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${progressColor}`}
                    style={{ width: `${completionRate}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-0.5">
                  <span>أنجزها {answered} طلاب</span>
                  <span>من أول محاولة: {firstTryRate}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Students Records Table */}
      <section className="card overflow-hidden bg-white border border-emerald-200 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 p-5 bg-gradient-to-r from-emerald-50/40 to-white">
          <div>
            <h2 className="text-xl font-black text-[#0b4f3f]">
              🧒 سجل الطلاب ({filteredStudents.length})
            </h2>
            <p className="text-xs font-bold text-slate-500 mt-0.5">
              اضغط على أي طالب لعرض تقرير أدائه في المحطات وطباعة شهادته الفردية
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setBackupModalOpen(true);
              }}
              className="rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-black text-teal-900 hover:bg-teal-100 transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
              title="تصدير نسخة احتياطية أو استيراد نتائج سابقة"
            >
              <Archive className="h-3.5 w-3.5 text-teal-700" />
              <span>نسخة احتياطية واستيراد</span>
            </button>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 بحث باسم الطالب..."
                className="w-44 sm:w-56 rounded-xl border border-emerald-200 bg-white px-3 py-2 pl-9 text-xs sm:text-sm font-bold outline-none focus:border-[#0f766e]"
              />
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-4xl mb-2">🕋</p>
            <p className="text-base font-bold text-slate-500">لا يوجد طلاب يطابقون خيارات البحث</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs sm:text-sm">
              <thead className="bg-[#fdfbf7] text-[#0b4f3f] font-black border-b border-emerald-100">
                <tr>
                  <th className="p-3.5">#</th>
                  <th className="p-3.5">اسم الطالب</th>
                  <th className="p-3.5">الشعبة</th>
                  <th className="p-3.5 text-center">المحاولات</th>
                  <th className="p-3.5 text-center">النقاط</th>
                  <th className="p-3.5 text-center">التقدم</th>
                  <th className="p-3.5 text-center">الحالة</th>
                  <th className="p-3.5 text-center">آخر نشاط</th>
                  <th className="p-3.5 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-50">
                {filteredStudents.map((st, idx) => {
                  const percent = Math.round((st.points / TOTAL_MAX_POINTS) * 100);

                  return (
                    <tr key={st.id} className="hover:bg-emerald-50/40 transition">
                      <td className="p-3.5 font-bold text-slate-400">{idx + 1}</td>
                      <td className="p-3.5 font-black text-slate-800">
                        <button
                          type="button"
                          onClick={() => setStudentReportModal(st)}
                          className="hover:text-[#0f766e] underline-offset-4 hover:underline cursor-pointer"
                        >
                          {st.name}
                        </button>
                      </td>
                      <td className="p-3.5 font-bold text-[#0b4f3f]">
                        <span className="rounded-lg bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                          {st.classroom}
                        </span>
                      </td>
                      <td className="p-3.5 text-center font-bold text-slate-600">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setAttemptsModalStudent(st);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-black text-[#0f766e] hover:bg-emerald-100 hover:border-emerald-500 transition cursor-pointer shadow-2xs group"
                          title="اضغط لإظهار جميع محاولات الطالب وحذفها أو تعديلها"
                        >
                          <Clock className="h-3.5 w-3.5 text-emerald-600 group-hover:rotate-12 transition" />
                          <span>{st.attempts}</span>
                          <span className="text-[10px] text-slate-500">
                            {st.attempts === 1 ? "محاولة" : st.attempts === 2 ? "محاولتان" : "محاولات"}
                          </span>
                        </button>
                      </td>
                      <td className="p-3.5 text-center font-black text-[#0f766e]">
                        {st.points} / {TOTAL_MAX_POINTS}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="inline-flex items-center gap-1.5 font-black text-xs">
                          <span>{percent}%</span>
                          <span className="text-[10px] text-slate-400">
                            ({st.completedStations}/12)
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            sound.playClick();
                            setEditingStudent(st);
                          }}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-black transition cursor-pointer hover:scale-105 shadow-2xs ${
                            st.isCompleted
                              ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                              : st.completedStations > 0
                              ? "bg-amber-100 text-amber-900 border border-amber-300"
                              : "bg-slate-100 text-slate-600 border border-slate-300"
                          }`}
                          title="اضغط لتعديل حالة الطالب أو التقدم أو رصد التقويم الختامي"
                        >
                          <span>{st.status}</span>
                          {st.isCompleted && <span className="text-emerald-700">✓</span>}
                        </button>
                      </td>
                      <td className="p-3.5 text-center text-xs font-bold text-slate-400">
                        {st.lastActive}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setEditingStudent(st);
                            }}
                            title="تعديل تقدم الطالب والتقويم الختامي والحالة"
                            className="rounded-lg p-1.5 text-[#0f766e] hover:bg-emerald-100 transition cursor-pointer flex items-center gap-1"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setAttemptsModalStudent(st);
                            }}
                            title="إظهار جميع المحاولات وحذفها أو تعديلها"
                            className="rounded-lg p-1.5 text-amber-700 hover:bg-amber-100 transition cursor-pointer flex items-center gap-1"
                          >
                            <FileText className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              setStudentReportModal(st);
                            }}
                            title="عرض التقرير والشهادة"
                            className="rounded-lg p-1.5 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteStudent(st.id, st.name)}
                            title="حذف الطالب"
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-100 transition cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Student Modal */}
      {addStudentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-pop">
          <div className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border-2 border-emerald-200">
            <button
              type="button"
              onClick={() => setAddStudentModalOpen(false)}
              className="absolute top-4 left-4 rounded-xl p-2 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-xl font-black text-[#0b4f3f] mb-4">إضافة طالب جديد للفصل</h3>

            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-600 mb-1">
                  ✏️ اسم الطالب الكامل:
                </label>
                <input
                  type="text"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="مثال: تركي السديري"
                  autoFocus
                  required
                  className="w-full rounded-xl border border-emerald-200 px-3 py-2.5 text-sm font-bold outline-none focus:border-[#0f766e]"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-600 mb-1">
                  🏫 الشعبة / الفصل:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {["شعبة أ", "شعبة ب"].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewStudentClass(c)}
                      className={`rounded-xl border py-2 text-xs font-black transition cursor-pointer ${
                        newStudentClass === c
                          ? "border-[#0f766e] bg-[#0f766e] text-white"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="btn-primary flex-1 py-2.5 text-sm justify-center cursor-pointer"
                >
                  إضافة الطالب الآن
                </button>
                <button
                  type="button"
                  onClick={() => setAddStudentModalOpen(false)}
                  className="btn-ghost py-2.5 text-xs cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Individual Student Report & Certificate Modal */}
      {studentReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
          <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Award className="h-6 w-6 text-amber-400" />
                <h3 className="text-lg font-black sm:text-xl">
                  تقرير أداء الطالب: {studentReportModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setStudentReportModal(null)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-6">
              {/* Teacher Quick Actions Bar on this student */}
              <div className="rounded-3xl border-2 border-emerald-300 bg-emerald-50/70 p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#d4a017]" />
                  <span className="text-xs sm:text-sm font-black text-[#0b4f3f]">
                    إجراءات فورية على سجل الطالب:
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setEditingStudent(studentReportModal);
                    }}
                    className="btn-primary text-xs py-2 px-3.5 shadow-2xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>تعديل التقدم والتقويم والحالة</span>
                  </button>

                  {studentReportModal.status !== "مكتمل" ? (
                    <button
                      type="button"
                      onClick={() => handleMarkStudentCompleted(studentReportModal)}
                      className="btn-gold text-xs py-2 px-3.5 shadow-2xs cursor-pointer flex items-center gap-1.5"
                    >
                      <Award className="h-3.5 w-3.5" />
                      <span>🌟 تعديل الحالة إلى «مكتمل» (12 محطة و140 نقطة)</span>
                    </button>
                  ) : (
                    <span className="rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-300 px-3 py-1.5 text-xs font-black flex items-center gap-1">
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>الحالة: مكتمل بنجاح</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <span className="text-[11px] font-bold text-slate-400 block">الشعبة</span>
                  <span className="text-base font-black text-[#0b4f3f]">
                    {studentReportModal.classroom}
                  </span>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <span className="text-[11px] font-bold text-slate-400 block">النقاط المحققة</span>
                  <span className="text-base font-black text-[#0f766e]">
                    {studentReportModal.points} / {TOTAL_MAX_POINTS}
                  </span>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <span className="text-[11px] font-bold text-slate-400 block">المحطات المنجزة</span>
                  <span className="text-base font-black text-amber-700">
                    {studentReportModal.completedStations} من 12
                  </span>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3 text-center">
                  <span className="text-[11px] font-bold text-slate-400 block">الحالة</span>
                  <span className="text-base font-black text-emerald-800">
                    {studentReportModal.status}
                  </span>
                </div>
              </div>

              {/* Final Assessment Section (التقويم الختامي ص 39) */}
              <div className="rounded-3xl border-2 border-emerald-200 bg-white p-4 sm:p-5 space-y-3 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-[#0f766e]" />
                    <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                      التقويم الختامي للدرس (كتاب التوحيد ص ٣٩):
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setEditingStudent(studentReportModal);
                    }}
                    className="btn-ghost text-xs py-1.5 px-3 cursor-pointer flex items-center gap-1"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>
                      {studentReportModal.finalAssessment ? "تعديل درجة التقويم" : "➕ رصد التقويم الختامي"}
                    </span>
                  </button>
                </div>

                {studentReportModal.finalAssessment ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
                      <span className="text-slate-400 block text-[11px] font-bold">درجة التقويم</span>
                      <span className="text-lg font-black text-[#0f766e] mt-0.5 block">
                        {studentReportModal.finalAssessment.score} / 20 نقطة
                      </span>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
                      <span className="text-slate-400 block text-[11px] font-bold">حالة الإتقان</span>
                      <span className="text-sm font-black text-emerald-800 mt-1 block">
                        {studentReportModal.finalAssessment.passed ? "مجتاز ومتقن ⭐" : "يحتاج متابعة"}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
                      <span className="text-slate-400 block text-[11px] font-bold">تاريخ الرصد</span>
                      <span className="text-xs font-black text-slate-700 mt-1 block">
                        {studentReportModal.finalAssessment.date}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-3">
                      <span className="text-slate-400 block text-[11px] font-bold">الملاحظات</span>
                      <span className="text-xs font-bold text-slate-700 truncate mt-1 block">
                        {studentReportModal.finalAssessment.notes || "لا توجد ملاحظات"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-dashed border-amber-300 bg-amber-50/40 p-3.5 text-xs">
                    <span className="font-bold text-amber-900">
                      لم يتم رصد درجة التقويم الختامي لهذا الطالب حتى الآن.
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickAddAssessment(studentReportModal, 20)}
                      className="btn-primary text-xs py-1.5 px-3.5 shadow-2xs shrink-0 cursor-pointer flex items-center gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>رصد التقويم كاملاً (20 / 20)</span>
                    </button>
                  </div>
                )}
              </div>

              {/* All Attempts Section with View, Edit, and Delete */}
              <div className="rounded-3xl border-2 border-emerald-200 bg-white p-4 sm:p-5 space-y-3 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-[#0f766e]" />
                    <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                      سجل المحاولات ({getStudentHistory(studentReportModal).length} محاولات مسجلة):
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setAttemptsModalStudent(studentReportModal);
                    }}
                    className="btn-primary text-xs py-1.5 px-3.5 shadow-2xs cursor-pointer flex items-center gap-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>إظهار وتعديل وحذف المحاولات</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {getStudentHistory(studentReportModal).length === 0 ? (
                    <p className="text-xs text-slate-400 font-bold p-2 text-center">
                      لم يتم تسجيل محاولات لهذا الطالب بعد.
                    </p>
                  ) : (
                    getStudentHistory(studentReportModal).map((att) => (
                      <div
                        key={att.id}
                        className="rounded-2xl border border-slate-200 bg-[#fdfbf7] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-7 w-7 place-items-center rounded-xl bg-emerald-100 text-xs font-black text-[#0b4f3f] shrink-0">
                            #{att.attemptNumber}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-black text-slate-900 text-sm">
                                المحاولة {att.attemptNumber}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.2 text-[10px] font-black ${
                                  att.status === "مكتمل"
                                    ? "bg-emerald-100 text-emerald-900"
                                    : "bg-amber-100 text-amber-900"
                                }`}
                              >
                                {att.status}
                              </span>
                            </div>
                            <span className="text-[11px] text-slate-500 font-bold block mt-0.5">
                              {att.date} • {att.completedStations} من 12 محطة {att.notes ? `• ${att.notes}` : ""}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                          <span className="text-sm font-black text-[#0f766e]">
                            {att.points} / {TOTAL_MAX_POINTS} نقطة ({Math.round((att.points / TOTAL_MAX_POINTS) * 100)}%)
                          </span>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setAttemptsModalStudent(studentReportModal);
                              }}
                              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer flex items-center gap-1"
                              title="تعديل درجات هذه المحاولة"
                            >
                              <Edit3 className="h-3 w-3" />
                              <span>تعديل</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                sound.playClick();
                                setAttemptsModalStudent(studentReportModal);
                              }}
                              className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition cursor-pointer flex items-center gap-1"
                              title="حذف هذه المحاولة"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>حذف</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Station results list */}
              <div>
                <h4 className="text-sm font-black text-[#0b4f3f] mb-3">
                  نتائج المحطات الاثنتي عشرة:
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SOCIAL_STUDIES_STATIONS.map((st) => {
                    const res = studentReportModal.stationResults[st.id];
                    return (
                      <div
                        key={st.id}
                        className="rounded-xl border border-emerald-100 bg-[#fdfbf7] p-2.5 flex items-center justify-between text-xs font-bold"
                      >
                        <span className="flex items-center gap-1.5">
                          <span>{st.icon}</span>
                          <span>
                            {st.id}. {st.title}
                          </span>
                        </span>
                        {res ? (
                          <span className="text-emerald-700 font-black">
                            {res.points} / {st.maxPoints} {res.firstTryCorrect ? "✓" : "(محاولتان)"}
                          </span>
                        ) : (
                          <span className="text-slate-400">لم تنجز بعد</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Signatures Row */}
              <div className="grid grid-cols-2 gap-4 border-t border-emerald-100 pt-4 text-center text-xs font-bold text-slate-600">
                <div className="flex flex-col items-center text-center">
                  <span className="block text-slate-400">معلم المادة</span>
                  {/* Name at TOP */}
                  <span className="font-black text-[#0b4f3f] text-sm mt-0.5 block">أ. {teacherName}</span>
                  <div className="my-1.5 w-28 border-t-2 border-[#d4a017]/70" />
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
                  <span className="block text-slate-400">ختم المدرسة والاعتماد</span>
                  <div className="mx-auto my-1 grid h-10 w-24 place-items-center rounded-xl border border-dashed border-emerald-400 text-[10px] text-emerald-800 font-black">
                    معتمد رسمياً 🏅
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-emerald-100 bg-[#fdfbf7] p-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary text-xs sm:text-sm py-2 px-5 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>طباعة هذا التقرير والشهادة</span>
              </button>
              <button
                type="button"
                onClick={() => setStudentReportModal(null)}
                className="btn-ghost text-xs py-2 px-4 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Plan Modal */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
          <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-emerald-100 bg-[#0b4f3f] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <BookOpen className="h-6 w-6 text-emerald-300" />
                <h3 className="text-lg font-black sm:text-xl">
                  خطة الدرس النموذجية ونواتج التعلم — ملوك المملكة العربية السعودية
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-6 text-sm text-slate-800 leading-relaxed">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5">
                <h4 className="font-black text-base text-[#0b4f3f] mb-2">الأهداف ونواتج التعلم:</h4>
                <ul className="space-y-2 font-bold list-disc list-inside">
                  {SOCIAL_STUDIES_OBJECTIVES.map((obj, oIdx) => (
                    <li key={oIdx}>{obj}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <h4 className="font-black text-base text-[#0b4f3f]">
                  الوسائل والتقنيات التعليمية المستخدمة:
                </h4>
                <div className="grid gap-2 sm:grid-cols-2 text-xs font-bold text-slate-700">
                  <div className="rounded-xl bg-[#fdfbf7] p-3 border border-emerald-100">
                    🕋 مجسم ورسم تفاعلي للكعبة المشرفة والمسجد الحرام
                  </div>
                  <div className="rounded-xl bg-[#fdfbf7] p-3 border border-emerald-100">
                    🎮 12 محطة تفاعلية تراعي الفروق الفردية
                  </div>
                  <div className="rounded-xl bg-[#fdfbf7] p-3 border border-emerald-100">
                    📱 مسابقات مباشرة متوافقة مع جميع الأجهزة
                  </div>
                  <div className="rounded-xl bg-[#fdfbf7] p-3 border border-emerald-100">
                    🏆 شهادات تقدير آلية قابلة للطباعة PDF
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-emerald-100 bg-[#fdfbf7] p-4 text-left">
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="btn-primary text-xs py-2 px-5 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Student Progress Printable PDF Modal */}
      <StudentProgressPDFModal
        isOpen={progressPDFModalOpen}
        onClose={() => setProgressPDFModalOpen(false)}
        students={students}
        selectedClassroom={selectedClassroom}
        teacherName={teacherName}
        schoolName={schoolName}
        teacherSignature={teacherSignature}
      />

      {/* Neon Cloud Database Config Modal */}
      <NeonConfigModal
        isOpen={neonModalOpen}
        onClose={() => setNeonModalOpen(false)}
      />

      {/* Student Attempts History & Management Modal (Show all, edit, delete) */}
      {attemptsModalStudent && (
        <StudentAttemptsModal
          isOpen={!!attemptsModalStudent}
          onClose={() => setAttemptsModalStudent(null)}
          student={attemptsModalStudent}
          onUpdateStudent={handleUpdateSingleStudent}
        />
      )}

      {/* Student Results Backup & Restore Modal */}
      <StudentBackupModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        currentStudents={students}
        onRestoreStudents={(restored) => {
          onUpdateStudents(restored);
          import("../../utils/neonDatabase").then(({ neonDb }) => {
            neonDb.syncStudents(restored).catch(() => {});
          }).catch(() => {});
        }}
        teacherName={teacherName}
        schoolName={schoolName}
      />

      {/* Edit Student Progress, Assessment & Status Modal */}
      {editingStudent && (
        <EditStudentModal
          isOpen={!!editingStudent}
          onClose={() => setEditingStudent(null)}
          student={editingStudent}
          onSave={handleUpdateSingleStudent}
        />
      )}
    </div>
  );
};
