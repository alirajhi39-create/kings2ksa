import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { HomeHero } from "./components/HomeHero";
import { StudentLogin } from "./components/StudentLogin";
import { StudentHeader } from "./components/StudentHeader";
import { StationEngine } from "./components/stations/StationEngine";
import { CertificateView } from "./components/CertificateView";
import { TeacherDashboard } from "./components/teacher/TeacherDashboard";
import { LiveCompetitionScreen } from "./components/competition/LiveCompetitionScreen";
import { ClassroomCompetitionBoard } from "./components/competition/ClassroomCompetitionBoard";
import { WhiteboardQuiz } from "./components/competition/WhiteboardQuiz";
import { TeacherLoginModal } from "./components/modals/TeacherLoginModal";
import { CompetitionModal, CompetitionConfig } from "./components/modals/CompetitionModal";
import { TextbookModal } from "./components/modals/TextbookModal";
import { StudentPinJoinModal } from "./components/modals/StudentPinJoinModal";
import { FinalAssessmentModal } from "./components/modals/FinalAssessmentModal";
import { StudentAudioSyncModal } from "./components/modals/StudentAudioSyncModal";
import { syncAudiosFromCloud } from "./utils/mediaStorage";

import {
  INITIAL_STUDENTS,
  StudentRecord,
  TOTAL_MAX_POINTS,
  StationData,
} from "./data/hajjLessonData";
import {
  SOCIAL_STUDIES_STATIONS,
} from "./data/socialStudiesLessonData";
import { sound } from "./utils/soundService";

type AppView =
  | "home"
  | "student-login"
  | "journey"
  | "certificate"
  | "teacher"
  | "competition-live"
  | "competition-board"
  | "whiteboard-quiz";

export default function App() {
  // Navigation View State
  const [view, setView] = useState<AppView>("home");

  // Persistent Settings
  const [teacherPin, setTeacherPin] = useState<string>(() => {
    return localStorage.getItem("alaroos_teacher_pin") || "139613";
  });
  const [teacherName, setTeacherName] = useState<string>("علي راجحي");
  const [schoolName, setSchoolName] = useState<string>("مدرسة العروس الابتدائية");
  const [teacherSignature, setTeacherSignature] = useState<string | null>(() => {
    return localStorage.getItem("alaroos_teacher_signature") || null;
  });
  const [isMuted, setIsMuted] = useState<boolean>(() => sound.isMuted());

  // Load signature from IndexedDB asynchronously
  useEffect(() => {
    import("./utils/mediaStorage").then(({ getItemFromDB, SIGNATURE_STORAGE_KEY }) => {
      getItemFromDB<string>(SIGNATURE_STORAGE_KEY).then((sig) => {
        if (sig) setTeacherSignature(sig);
      }).catch(() => {});
    }).catch(() => {});
  }, []);

  const handleUpdateTeacherSignature = (sig: string | null) => {
    setTeacherSignature(sig);
    if (sig) {
      try {
        localStorage.setItem("alaroos_teacher_signature", sig);
      } catch {
        // ignore
      }
      import("./utils/mediaStorage").then(({ setItemInDB, SIGNATURE_STORAGE_KEY }) => {
        setItemInDB(SIGNATURE_STORAGE_KEY, sig).catch(() => {});
      }).catch(() => {});
    } else {
      try {
        localStorage.removeItem("alaroos_teacher_signature");
      } catch {
        // ignore
      }
      import("./utils/mediaStorage").then(({ removeItemFromDB, SIGNATURE_STORAGE_KEY }) => {
        removeItemFromDB(SIGNATURE_STORAGE_KEY).catch(() => {});
      }).catch(() => {});
    }
  };

  // Modals
  const [teacherLoginModalOpen, setTeacherLoginModalOpen] = useState(false);
  const [competitionModalOpen, setCompetitionModalOpen] = useState(false);
  const [textbookModalOpen, setTextbookModalOpen] = useState(false);
  const [studentPinModalOpen, setStudentPinModalOpen] = useState(false);
  const [finalAssessmentModalOpen, setFinalAssessmentModalOpen] = useState(false);
  const [studentAudioSyncModalOpen, setStudentAudioSyncModalOpen] = useState(false);
  const [customAudioCount, setCustomAudioCount] = useState(() => Object.keys(sound.getAllCustomAudio()).length);

  // Periodically check custom audio count
  useEffect(() => {
    const updateCount = () => {
      setCustomAudioCount(Object.keys(sound.getAllCustomAudio()).length);
    };
    updateCount();
    const interval = setInterval(updateCount, 4000);
    return () => clearInterval(interval);
  }, []);

  // Active Device Competition Session
  const [competitionConfig, setCompetitionConfig] = useState<CompetitionConfig>({
    mode: "single",
    classrooms: ["شعبة أ"],
    questionCount: 8,
    secondsPerQuestion: 20,
    pin: "392018",
  });

  // Persistent Student Records for Social Studies (Grade 6)
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const saved = localStorage.getItem("alaroos_students_records_social_studies_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_STUDENTS;
  });

  const currentLessonStations: StationData[] = SOCIAL_STUDIES_STATIONS;
  const currentMaxPoints = currentLessonStations.reduce((acc, s) => acc + s.maxPoints, 0) || TOTAL_MAX_POINTS;

  const handleUpdateStudents = (updated: StudentRecord[]) => {
    setStudents(updated);
    try {
      localStorage.setItem("alaroos_students_records_social_studies_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }

    import("./utils/neonDatabase").then(({ neonDb }) => {
      neonDb.syncStudents(updated).catch(() => {});
    }).catch(() => {});
  };

  // Active Student State
  const [activeStudentName, setActiveStudentName] = useState("خالد بن فهد");
  const [activeClassroom, setActiveClassroom] = useState("شعبة أ");
  const [currentStationIndex, setCurrentStationIndex] = useState(0);
  const [completedStations, setCompletedStations] = useState<number[]>([1]);
  const [stationResults, setStationResults] = useState<
    Record<number, { points: number; tries: number; firstTryCorrect: boolean }>
  >({
    1: { points: 10, tries: 1, firstTryCorrect: true },
  });
  const [journeyStartTime, setJourneyStartTime] = useState<number>(Date.now() - 1000 * 60 * 12);

  // Stop any active audio immediately when transitioning between slides/stations or switching views
  useEffect(() => {
    sound.stopAll();
  }, [currentStationIndex, view]);

  // Persist teacher PIN
  const handleUpdateTeacherPin = (newPin: string) => {
    setTeacherPin(newPin);
    localStorage.setItem("alaroos_teacher_pin", newPin);
  };

  // Sound Toggle
  const handleToggleSound = () => {
    const enabled = sound.toggleMute();
    setIsMuted(!enabled);
  };

  // Start Student Journey (from login screen)
  const handleStartStudentJourney = (name: string, classroom: string) => {
    setActiveStudentName(name);
    setActiveClassroom(classroom);
    setCurrentStationIndex(0);
    setCompletedStations([]);
    setStationResults({});
    setJourneyStartTime(Date.now());
    setView("journey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Resume Journey
  const handleResumeJourney = () => {
    setView("journey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open Specific Station
  const handleOpenStation = (stationIdx: number) => {
    setCurrentStationIndex(stationIdx);
    setView("journey");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Station Completed in Journey
  const handleCompleteStation = (stationId: number, earnedPoints: number, firstTry: boolean) => {
    setCompletedStations((prev) => (prev.includes(stationId) ? prev : [...prev, stationId]));
    setStationResults((prev) => {
      const existing = prev[stationId];
      return {
        ...prev,
        [stationId]: {
          points: earnedPoints,
          tries: existing ? existing.tries + (firstTry ? 0 : 1) : firstTry ? 1 : 2,
          firstTryCorrect: existing ? existing.firstTryCorrect : firstTry,
        },
      };
    });

    // Update students list in teacher dashboard
    const isAllDone = completedStations.length + (completedStations.includes(stationId) ? 0 : 1) >= currentLessonStations.length;
    const updatedResults = {
      ...stationResults,
      [stationId]: { points: earnedPoints, tries: 1, firstTryCorrect: firstTry },
    };
    const totalPts = Object.values(updatedResults).reduce((sum, item) => sum + item.points, 0);

    const prevList = [...students];
    const existingIdx = prevList.findIndex((s) => s.name === activeStudentName);

    if (existingIdx !== -1) {
      const copy = [...prevList];
      const student = copy[existingIdx];
      const history = student.attemptHistory ? [...student.attemptHistory] : [];
      if (isAllDone && history.length === 0) {
        history.push({
          id: `att-${student.id}-1`,
          attemptNumber: 1,
          date: "اليوم",
          points: Math.min(currentMaxPoints, totalPts),
          maxPoints: currentMaxPoints,
          completedStations: currentLessonStations.length,
          status: "مكتمل",
          duration: formatTimeSpent(),
          notes: "أتم محطات درس ملوك المملكة بنجاح 🇸🇦",
        });
      }
      copy[existingIdx] = {
        ...student,
        points: Math.min(currentMaxPoints, totalPts),
        completedStations: isAllDone ? currentLessonStations.length : Math.max(student.completedStations, completedStations.length + 1),
        isCompleted: isAllDone,
        status: isAllDone ? "مكتمل" : "قيد التنفيذ",
        lastActive: "الآن",
        stationResults: updatedResults,
        attemptHistory: history,
      };
      handleUpdateStudents(copy);
    } else {
      const newRecord: StudentRecord = {
        id: `st-${Date.now()}`,
        name: activeStudentName,
        classroom: activeClassroom,
        attempts: 1,
        points: Math.min(currentMaxPoints, totalPts),
        completedStations: 1,
        isCompleted: false,
        status: "قيد التنفيذ",
        lastActive: "الآن",
        stationResults: updatedResults,
        attemptHistory: [
          {
            id: `att-new-1-${Date.now()}`,
            attemptNumber: 1,
            date: "اليوم",
            points: Math.min(currentMaxPoints, totalPts),
            maxPoints: currentMaxPoints,
            completedStations: 1,
            status: "قيد التنفيذ",
            duration: "الحصة الصفية",
            notes: "المحاولة الأولى",
          },
        ],
      };
      handleUpdateStudents([newRecord, ...prevList]);
    }
  };

  // Next Station / Finish
  const handleNextStation = () => {
    if (currentStationIndex + 1 < currentLessonStations.length) {
      setCurrentStationIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setView("certificate");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Launch Competition from Teacher Modal
  const handleLaunchCompetition = (config: CompetitionConfig) => {
    setCompetitionConfig(config);
    setCompetitionModalOpen(false);

    if (config.mode === "teams") {
      setView("whiteboard-quiz");
    } else {
      setView("competition-board");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Launch Single Classroom Board directly
  const handleOpenSingleClassCompetition = (classroom: string) => {
    const generatedPin = Math.floor(100000 + Math.random() * 900000).toString();
    setCompetitionConfig({
      mode: "single",
      classrooms: [classroom],
      questionCount: 8,
      secondsPerQuestion: 20,
      pin: generatedPin,
    });
    setView("competition-board");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Join competition via PIN (student device)
  const handleStudentJoinWithPin = (data: { pin: string; studentName: string; classroom: string }) => {
    setStudentPinModalOpen(false);
    setActiveStudentName(data.studentName);
    setActiveClassroom(data.classroom);
    setCompetitionConfig((prev) => ({
      ...prev,
      pin: data.pin,
    }));

    // In the background, auto-sync any custom teacher audios associated with this PIN
    syncAudiosFromCloud(data.pin)
      .then((res) => {
        if (res.ok && res.payload?.sounds) {
          sound.importAudioPackage(res.payload.sounds).then(() => {
            setCustomAudioCount(Object.keys(sound.getAllCustomAudio()).length);
          });
        }
      })
      .catch(() => {});

    setView("competition-live");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Finish Competition and record in Teacher Dashboard
  const handleFinishCompetition = (result: {
    studentName: string;
    classroom: string;
    points: number;
    correctCount: number;
    totalQuestions: number;
  }) => {
    const prevList = [...students];
    const idx = prevList.findIndex((s) => s.name === result.studentName);
    if (idx !== -1) {
      const copy = [...prevList];
      const student = copy[idx];
      const history = student.attemptHistory ? [...student.attemptHistory] : [];
      const nextAttNum = history.length + 1;
      history.push({
        id: `att-${student.id}-comp-${Date.now()}`,
        attemptNumber: nextAttNum,
        date: "اليوم",
        points: result.points,
        maxPoints: currentMaxPoints,
        completedStations: currentLessonStations.length,
        status: "مكتمل",
        duration: "المسابقة المباشرة",
        notes: `مسابقة تفاعلية (${result.correctCount}/${result.totalQuestions} إجابات صحيحة)`,
      });

      copy[idx] = {
        ...student,
        points: Math.min(currentMaxPoints, Math.max(student.points, result.points)),
        attempts: nextAttNum,
        status: "مكتمل",
        lastActive: "مسابقة بالأجهزة",
        attemptHistory: history,
      };
      handleUpdateStudents(copy);
    } else {
      const newRecord: StudentRecord = {
        id: `st-${Date.now()}`,
        name: result.studentName,
        classroom: result.classroom,
        attempts: 1,
        points: Math.min(currentMaxPoints, result.points),
        completedStations: currentLessonStations.length,
        isCompleted: true,
        status: "مكتمل",
        lastActive: "مسابقة بالأجهزة",
        stationResults: {},
        attemptHistory: [
          {
            id: `att-new-comp-${Date.now()}`,
            attemptNumber: 1,
            date: "اليوم",
            points: result.points,
            maxPoints: currentMaxPoints,
            completedStations: currentLessonStations.length,
            status: "مكتمل",
            duration: "المسابقة المباشرة",
            notes: `مسابقة تفاعلية (${result.correctCount}/${result.totalQuestions} إجابات صحيحة)`,
          },
        ],
      };
      handleUpdateStudents([newRecord, ...prevList]);
    }
  };

  // Calculate total student points in journey
  const currentTotalScore = Object.values(stationResults).reduce((sum, item) => sum + item.points, 0);

  // Time spent formatted
  const formatTimeSpent = () => {
    const diffSec = Math.max(60, Math.floor((Date.now() - journeyStartTime) / 1000));
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins} دقيقة و ${secs} ثانية`;
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col font-cairo">
      {/* Top Fixed Navigation Bar */}
      <Navbar
        onOpenTeacherLogin={() => setTeacherLoginModalOpen(true)}
        onOpenCompetition={() => setStudentPinModalOpen(true)}
        onOpenTextbook={() => setTextbookModalOpen(true)}
        onOpenFinalAssessment={() => setFinalAssessmentModalOpen(true)}
        onOpenAudioSync={() => setStudentAudioSyncModalOpen(true)}
        customAudioCount={customAudioCount}
        onGoHome={() => {
          sound.playClick();
          setView("home");
        }}
        isMuted={isMuted}
        onToggleSound={handleToggleSound}
        activeView={view}
      />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* VIEW 1: HOME */}
        {view === "home" && (
          <HomeHero
            onStartStudent={() => setView("student-login")}
            onResumeStudent={handleResumeJourney}
            onEnterPin={() => setStudentPinModalOpen(true)}
            onOpenStation={handleOpenStation}
            onOpenFinalAssessment={() => setFinalAssessmentModalOpen(true)}
            activeStudentName={activeStudentName}
            activeStationIndex={currentStationIndex}
            completedStations={completedStations}
          />
        )}

        {/* VIEW 2: STUDENT LOGIN */}
        {view === "student-login" && (
          <div className="py-6">
            <StudentLogin
              onStartJourney={handleStartStudentJourney}
              onBack={() => setView("home")}
              defaultName={activeStudentName}
              defaultClassroom={activeClassroom}
              lessonId="social-studies"
              studentsList={students}
            />
          </div>
        )}

        {/* VIEW 3: 12 STATIONS JOURNEY */}
        {view === "journey" && (
          <div className="space-y-6">
            <StudentHeader
              studentName={activeStudentName}
              classroom={activeClassroom}
              currentStationIndex={currentStationIndex}
              totalPoints={currentTotalScore}
              completedStations={completedStations}
              onSelectStation={(idx) => {
                setCurrentStationIndex(idx);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onExitJourney={() => setView("home")}
              lessonId="social-studies"
            />

            <StationEngine
              station={currentLessonStations[currentStationIndex] || currentLessonStations[0]}
              stationIndex={currentStationIndex}
              totalStations={currentLessonStations.length}
              onCompleteStation={handleCompleteStation}
              onNextStation={handleNextStation}
              onPrevStation={
                currentStationIndex > 0
                  ? () => setCurrentStationIndex((prev) => prev - 1)
                  : undefined
              }
              isAlreadyCompleted={completedStations.includes(
                currentLessonStations[currentStationIndex]?.id
              )}
              earnedPoints={stationResults[currentLessonStations[currentStationIndex]?.id]?.points}
            />
          </div>
        )}

        {/* VIEW 4: CERTIFICATE & COMPLETION */}
        {view === "certificate" && (
          <CertificateView
            studentName={activeStudentName}
            classroom={activeClassroom}
            score={currentTotalScore}
            completedAt={new Date().toLocaleDateString("ar-SA", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            timeSpent={formatTimeSpent()}
            stationResults={stationResults}
            onRestart={() => {
              // Archive finished attempt into attempts history and prepare student for next attempt
              const prevList = [...students];
              const idx = prevList.findIndex((s) => s.name === activeStudentName);
              if (idx !== -1) {
                const copy = [...prevList];
                const st = copy[idx];
                const history = st.attemptHistory ? [...st.attemptHistory] : [];
                const nextAttNum = history.length + 1;
                history.push({
                  id: `att-${st.id}-${nextAttNum}-${Date.now()}`,
                  attemptNumber: nextAttNum,
                  date: "اليوم",
                  points: currentTotalScore,
                  maxPoints: currentMaxPoints,
                  completedStations: completedStations.length,
                  status: completedStations.length >= currentLessonStations.length ? "مكتمل" : "قيد التنفيذ",
                  duration: formatTimeSpent(),
                  notes: "أتم درس ملوك المملكة بنجاح 🇸🇦",
                });
                copy[idx] = {
                  ...st,
                  attempts: nextAttNum,
                  attemptHistory: history,
                };
                handleUpdateStudents(copy);
              }

              setCurrentStationIndex(0);
              setCompletedStations([]);
              setStationResults({});
              setView("student-login");
            }}
            onEditStudentName={(newName) => setActiveStudentName(newName)}
            onOpenFinalAssessment={() => setFinalAssessmentModalOpen(true)}
            teacherName={teacherName}
            teacherSignature={teacherSignature}
            lessonId="social-studies"
          />
        )}

        {/* VIEW 5: TEACHER DASHBOARD */}
        {view === "teacher" && (
          <TeacherDashboard
            students={students}
            onUpdateStudents={handleUpdateStudents}
            onGoHome={() => setView("home")}
            onLogout={() => setView("home")}
            onOpenWhiteboardQuiz={() => setView("whiteboard-quiz")}
            onOpenSingleClassCompetition={handleOpenSingleClassCompetition}
            onOpenDeviceQuizModal={() => setCompetitionModalOpen(true)}
            teacherPin={teacherPin}
            onUpdateTeacherPin={handleUpdateTeacherPin}
            teacherName={teacherName}
            onUpdateTeacherName={(n) => setTeacherName(n)}
            schoolName={schoolName}
            onUpdateSchoolName={(s) => setSchoolName(s)}
            teacherSignature={teacherSignature}
            onUpdateTeacherSignature={handleUpdateTeacherSignature}
          />
        )}

        {/* VIEW 6: LIVE COMPETITION FOR ALL DEVICES (STUDENT SCREEN) */}
        {view === "competition-live" && (
          <LiveCompetitionScreen
            config={competitionConfig}
            studentName={activeStudentName}
            classroom={activeClassroom}
            teacherName={teacherName}
            teacherSignature={teacherSignature}
            onFinish={handleFinishCompetition}
            onExit={() => setView("home")}
            lessonId="social-studies"
          />
        )}

        {/* VIEW 7: CLASSROOM SMARTBOARD COMPETITION (SINGLE CLASSROOM WITHOUT GROUPS OR MULTI) */}
        {view === "competition-board" && (
          <ClassroomCompetitionBoard
            config={competitionConfig}
            allStudents={students}
            onUpdateStudents={handleUpdateStudents}
            teacherName={teacherName}
            teacherSignature={teacherSignature}
            onExit={() => setView("teacher")}
            lessonId="social-studies"
          />
        )}

        {/* VIEW 8: WHITEBOARD 2-TEAM QUIZ */}
        {view === "whiteboard-quiz" && (
          <WhiteboardQuiz onExit={() => setView("teacher")} lessonId="social-studies" />
        )}
      </main>

      {/* Footer */}
      <footer className="no-print mt-12 border-t border-emerald-100 bg-white/80 py-6 text-center text-xs sm:text-sm font-bold text-slate-500">
        <div className="mx-auto max-w-7xl px-4 space-y-2">
          <p>
            🇸🇦 {schoolName} • الصف السادس الابتدائي • الدراسات الاجتماعية: ملوك المملكة العربية السعودية • ص 96–101
          </p>
          <div className="flex justify-center items-center gap-4 text-[#064e3b]">
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTeacherLoginModalOpen(true);
              }}
              className="hover:underline font-black cursor-pointer"
            >
              لوحة المعلم
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setStudentPinModalOpen(true);
              }}
              className="hover:underline font-black cursor-pointer"
            >
              المسابقة المباشرة
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setTextbookModalOpen(true);
              }}
              className="hover:underline font-black cursor-pointer"
            >
              الكتاب المدرسي (ص ٩٦–١٠١)
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setFinalAssessmentModalOpen(true);
              }}
              className="hover:underline font-black cursor-pointer"
            >
              التقويم الختامي (ص ١٠١)
            </button>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      <TeacherLoginModal
        isOpen={teacherLoginModalOpen}
        onClose={() => setTeacherLoginModalOpen(false)}
        onSuccess={() => {
          setTeacherLoginModalOpen(false);
          setView("teacher");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        correctPin={teacherPin}
      />

      <CompetitionModal
        isOpen={competitionModalOpen}
        onClose={() => setCompetitionModalOpen(false)}
        onLaunch={handleLaunchCompetition}
        availableClassrooms={["شعبة أ", "شعبة ب"]}
        defaultClassroom={activeClassroom}
      />

      <StudentPinJoinModal
        isOpen={studentPinModalOpen}
        onClose={() => setStudentPinModalOpen(false)}
        onJoin={handleStudentJoinWithPin}
        activeSessionPin={competitionConfig.pin}
        defaultName={activeStudentName}
        defaultClassroom={activeClassroom}
      />

      <TextbookModal
        isOpen={textbookModalOpen}
        onClose={() => setTextbookModalOpen(false)}
      />

      <FinalAssessmentModal
        isOpen={finalAssessmentModalOpen}
        onClose={() => setFinalAssessmentModalOpen(false)}
        studentName={activeStudentName}
        classroom="الصف السادس الابتدائي"
        onSaveAssessmentScore={(earned) => {
          const prevList = [...students];
          const idx = prevList.findIndex((s) => s.name === activeStudentName);
          if (idx !== -1) {
            const copy = [...prevList];
            copy[idx] = {
              ...copy[idx],
              points: Math.min(currentMaxPoints, Math.max(copy[idx].points, earned)),
              lastActive: "حل التقويم الختامي",
            };
            handleUpdateStudents(copy);
          }
        }}
      />

      <StudentAudioSyncModal
        isOpen={studentAudioSyncModalOpen}
        onClose={() => {
          setStudentAudioSyncModalOpen(false);
          setCustomAudioCount(Object.keys(sound.getAllCustomAudio()).length);
        }}
        defaultPin={teacherPin}
      />
    </div>
  );
}
