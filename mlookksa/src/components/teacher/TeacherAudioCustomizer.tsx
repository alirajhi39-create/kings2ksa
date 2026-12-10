import React, { useState, useRef, useEffect } from "react";
import { sound, CustomAudioMeta } from "../../utils/soundService";
import {
  Upload,
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  Music,
  CloudUpload,
  Download,
  Share2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  exportAudioPackage,
  publishAudiosToCloud,
  encodeMonoWAV,
  StoredAudioMeta,
} from "../../utils/mediaStorage";

interface AudioItemConfig {
  key: string;
  category: "stations" | "questions" | "effects";
  title: string;
  stationNum?: number;
  subtitle: string;
  defaultText: string;
}

export const AUDIO_ITEMS: AudioItemConfig[] = [
  // --- Effects ---
  {
    key: "fx-correct",
    category: "effects",
    title: "صوت الإجابة الصحيحة",
    subtitle: "يُشغَّل عند اختيار الطالب للإجابة الصحيحة في أي محطة أو مسابقة",
    defaultText: "صوت تشجيعي للإجابة الصحيحة",
  },
  {
    key: "fx-wrong",
    category: "effects",
    title: "صوت الإجابة الخاطئة",
    subtitle: "يُشغَّل عند الإجابة الخاطئة (نغمة لطيفة تحث على المحاولة)",
    defaultText: "صوت المحاولة مرة أخرى",
  },
  {
    key: "fx-complete",
    category: "effects",
    title: "صوت إتمام الرحلة والشهادة",
    subtitle: "يُشغَّل في شاشة التتويج والشهادة عند إنهاء المحطات الاثنتي عشرة",
    defaultText: "صوت التتويج والشهادة",
  },

  // --- Station 1 ---
  {
    key: "station-1",
    category: "stations",
    stationNum: 1,
    title: "المحطة 1: ملوك المملكة ونشأة الملك خالد",
    subtitle: "قراءة مدخل الدرس ومولد الملك خالد بن عبدالعزيز عام 1331هـ بالرياض",
    defaultText:
      "تتميز المملكة العربية السعودية بأن فيها الأسرة المالكة آل سعود، التي تحكم بالشريعة الإسلامية وتعمل لتنمية البلاد ورقيها.",
  },
  {
    key: "station-1-q1",
    category: "questions",
    stationNum: 1,
    title: "المحطة 1 - سؤال 1: أين ومتى وُلد الملك خالد؟",
    subtitle: "قراءة السؤال وخيارات الإجابة للمحطة الأولى",
    defaultText:
      "أين ومتى وُلد الملك خالد بن عبدالعزيز آل سعود؟ في الرياض عام 1331هـ، في مكة المكرمة، في الطائف، أم في جدة؟",
  },

  // --- Station 2 ---
  {
    key: "station-2",
    category: "stations",
    stationNum: 2,
    title: "المحطة 2: أبرز إنجازات الملك خالد",
    subtitle: "قراءة إنجازات الملك خالد (عشرين وزارة، جامعة أم القرى، جامعة الملك فيصل)",
    defaultText:
      "واصلت المملكة في عهد الملك خالد مسيرة التقدم والازدهار، فوصلت الوزارات إلى عشرين وزارة، وافتتحت جامعة أم القرى وجامعة الملك فيصل.",
  },

  // --- Station 3 ---
  {
    key: "station-3",
    category: "stations",
    stationNum: 3,
    title: "المحطة 3: رتّب مهام الملك خالد قبل الحكم",
    subtitle: "توجيهات ترتيب المناصب والمسؤوليات القيادية للملك خالد",
    defaultText:
      "رتّب أجزاء العبارة التاريخية الخاصة بمهام الملك خالد قبل توليه الحكم بالترتيب الصحيح.",
  },

  // --- Station 4 ---
  {
    key: "station-4",
    category: "stations",
    stationNum: 4,
    title: "المحطة 4: نشاط ١ (الهيئة الملكية للجبيل وينبع)",
    subtitle: "قراءة مهام الهيئة الملكية وسمات شخصية الملك خالد الحكيمة",
    defaultText:
      "أبرز مهام الهيئة الملكية للجبيل وينبع: تخطيط وتطوير وإدارة المدن الصناعية، وتوطين الصناعات البتروكيماوية والتعدينية.",
  },

  // --- Station 5 ---
  {
    key: "station-5",
    category: "stations",
    stationNum: 5,
    title: "المحطة 5: الملك فهد: مولده ونشأته",
    subtitle: "قراءة سيرة الملك فهد ومولده عام 1340هـ وتعيينه أول وزير للمعارف",
    defaultText:
      "وُلد الملك فهد بن عبدالعزيز في الرياض عام 1340هـ، وحرص والده على تعليمه، وعُيّن أول وزير للمعارف بالمملكة سنة 1373هـ.",
  },

  // --- Station 6 ---
  {
    key: "station-6",
    category: "stations",
    stationNum: 6,
    title: "المحطة 6: إنجازات الملك فهد وتوسعة الحرمين",
    subtitle: "قراءة إنجازات الملك فهد ورائد النهضة التعليمية ولقب خادم الحرمين الشريفين",
    defaultText:
      "يُعد الملك فهد رائد النهضة التعليمية الحديثة، وشهدت المملكة في عهده أكبر توسعة تاريخية للحرمين الشريفين، واتخذ لقب خادم الحرمين الشريفين.",
  },

  // --- Station 7 ---
  {
    key: "station-7",
    category: "stations",
    stationNum: 7,
    title: "المحطة 7: الأنظمة الإدارية الأربعة الكبرى",
    subtitle: "قراءة الأنظمة التي صدرت في عهد الملك فهد (الحكم، الوزراء، الشورى، المناطق)",
    defaultText:
      "صدرت في عهد الملك فهد أربعة أنظمة إدارية كبرى: النظام الأساسي للحكم، نظام مجلس الوزراء، نظام مجلس الشورى، ونظام المناطق.",
  },

  // --- Station 8 ---
  {
    key: "station-8",
    category: "stations",
    stationNum: 8,
    title: "المحطة 8: نشاط ٢ (تصنيف إنجازات الملك فهد)",
    subtitle: "توجيهات تصنيف إنجازات الملك فهد في مجالات التعليم والصحة والمواصلات",
    defaultText:
      "صنّف إنجازات الملك فهد في الجدول: التعليم، الصحة، والمواصلات.",
  },

  // --- Station 9 ---
  {
    key: "station-9",
    category: "stations",
    stationNum: 9,
    title: "المحطة 9: الملك عبدالله: مولده ومشروعاته الكبرى",
    subtitle: "قراءة سيرة الملك عبدالله وجامعة الأميرة نورة ومنشأة الجمرات وقطار المشاعر",
    defaultText:
      "وُلد الملك عبدالله بن عبدالعزيز عام 1343هـ، ومن أبرز أعماله جامعة الأميرة نورة، وتوسعة الحرمين، ومنشأة الجمرات، وقطار المشاعر.",
  },

  // --- Station 10 ---
  {
    key: "station-10",
    category: "stations",
    stationNum: 10,
    title: "المحطة 10: صح أم خطأ؟ في سيرة الملوك الثلاثة",
    subtitle: "قراءة توجيهات وعبارات اختبار صح أم خطأ",
    defaultText:
      "اقرأ كل عبارة تاريخية بتأنٍ ثم اختر صح أو خطأ في سيرة وإنجازات الملوك خالد وفهد وعبدالله.",
  },

  // --- Station 11 ---
  {
    key: "station-11",
    category: "stations",
    stationNum: 11,
    title: "المحطة 11: نشاط ٣ (خطاب تولي الحكم وحقوق الراعي)",
    subtitle: "قراءة نص خطاب الملك عبدالله للشعب وواجبات الرعية نحو ولي الأمر",
    defaultText:
      "أعاهد الله ثم أعاهدكم أن أتخذ القرآن دستوري، والإسلام منهجي، وأن يكون شغلي الشاغل إحقاق الحق، وإرساء العدل، وخدمة المواطنين كافة بلا تفرقة.",
  },

  // --- Station 12 ---
  {
    key: "station-12",
    category: "stations",
    stationNum: 12,
    title: "المحطة 12: محطة الختام (منارات الملوك التنموية)",
    subtitle: "توجيهات إكمال الشواهد التاريخية للملوك الثلاثة في ختام الرحلة",
    defaultText:
      "أكمل إنجازات ملوك المملكة العربية السعودية لتتوج بلقب بطل الدراسات الاجتماعية ومؤرخ ملوك المملكة.",
  },
];

interface TeacherAudioCustomizerProps {
  teacherPin?: string;
  teacherName?: string;
  schoolName?: string;
}

export const TeacherAudioCustomizer: React.FC<TeacherAudioCustomizerProps> = ({
  teacherPin = "139613",
  teacherName = "علي راجحي",
  schoolName = "مدرسة العروس الابتدائية",
}) => {
  const [activeTab, setActiveTab] = useState<"all" | "stations" | "questions" | "effects">("all");
  const [search, setSearch] = useState("");
  const [recordingKey, setRecordingKey] = useState<string | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [audioMap, setAudioMap] = useState<Record<string, CustomAudioMeta>>({});
  const [message, setMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [publishing, setPublishing] = useState(false);

  // Mic recording refs
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const audioSamplesRef = useRef<Float32Array[]>([]);
  const recordTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync with soundService
  useEffect(() => {
    setAudioMap(sound.getAllCustomAudio());
  }, []);

  const showToast = (text: string, isError = false) => {
    setMessage({ text, isError });
    setTimeout(() => setMessage(null), 4500);
  };

  // Handle File Upload
  const handleFileUpload = (key: string, file: File) => {
    if (!file) return;
    const maxSizeMB = 35;
    if (file.size > maxSizeMB * 1024 * 1024) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(1);
      showToast(`⚠️ حجم الملف (${fileSizeMB} م.ب) كبير جداً. الحد الأقصى المسموح به هو (${maxSizeMB} م.ب).`, true);
      return;
    }

    const fileSizeFormatted =
      file.size < 1024 * 1024
        ? `${Math.round(file.size / 1024)} ك.ب`
        : `${(file.size / (1024 * 1024)).toFixed(1)} م.ب`;

    showToast(`⏳ جارٍ معالجة وحفظ الملف الصوتي (${file.name} • ${fileSizeFormatted})...`);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      sound.saveCustomAudio(key, dataUrl, file.name, file.size);
      setAudioMap(sound.getAllCustomAudio());
      sound.playCorrect();
      showToast(`✅ تم حفظ الملف بنجاح (${file.name} • ${fileSizeFormatted})`);
    };
    reader.onerror = () => {
      showToast("❌ تعذر قراءة الملف الصوتي، يرجى المحاولة بصيغة أخرى مثل MP3 أو WAV.", true);
    };
    reader.readAsDataURL(file);
  };

  // Start Mic Recording
  const startRecording = async (key: string) => {
    try {
      sound.playClick();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      mediaStreamRef.current = stream;

      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioContextClass({ sampleRate: 16000 });
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;
      audioSamplesRef.current = [];

      processor.onaudioprocess = (e) => {
        const input = e.inputBuffer.getChannelData(0);
        audioSamplesRef.current.push(new Float32Array(input));
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);

      setRecordingKey(key);
      setRecordSeconds(0);

      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);
    } catch {
      alert("تعذر الوصول إلى الميكروفون. يرجى السماح للمتصفح باستخدام الميكروفون.");
    }
  };

  // Stop Mic Recording
  const stopRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }

    const currentKey = recordingKey;
    setRecordingKey(null);

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    if (!currentKey || audioSamplesRef.current.length === 0) return;

    const totalLength = audioSamplesRef.current.reduce((acc, curr) => acc + curr.length, 0);
    const merged = new Float32Array(totalLength);
    let offset = 0;
    audioSamplesRef.current.forEach((chunk) => {
      merged.set(chunk, offset);
      offset += chunk.length;
    });

    const wavBlob = encodeMonoWAV(merged, 16000);
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result as string;
      const fileName = `تسجيل_${currentKey}_${new Date().toLocaleTimeString("ar-SA")}.wav`;
      sound.saveCustomAudio(currentKey, dataUrl, fileName, wavBlob.size);
      setAudioMap(sound.getAllCustomAudio());
      sound.playCorrect();
      showToast(`✅ تم حفظ التسجيل الصوتي بنجاح (WAV • ${Math.round(wavBlob.size / 1024)} ك.ب)`);
    };
    reader.readAsDataURL(wavBlob);
  };

  // Playback preview
  const handlePlayPreview = (item: AudioItemConfig) => {
    if (playingKey === item.key) {
      sound.stopAll();
      setPlayingKey(null);
      return;
    }
    sound.stopAll();
    setPlayingKey(item.key);
    sound.playCustomOrSpeak(item.key, item.defaultText, () => {
      setPlayingKey((curr) => (curr === item.key ? null : curr));
    });
  };

  // Delete Custom Audio
  const handleDeleteAudio = (key: string) => {
    if (confirm("هل تريد بالتأكيد حذف هذا الصوت المخصص والعودة للصوت الافتراضي؟")) {
      sound.playClick();
      sound.deleteCustomAudio(key);
      setAudioMap(sound.getAllCustomAudio());
      showToast("تمت استعادة الصوت الافتراضي بنجاح.");
    }
  };

  // Cloud Publish
  const handlePublishToCloud = async () => {
    const customCount = Object.keys(audioMap).length;
    if (customCount === 0) {
      showToast("⚠️ لا توجد أصوات مخصصة مرفوعة بعد لنشرها. ارفع أو سجّل بعض الأصوات أولاً.", true);
      return;
    }

    sound.playClick();
    setPublishing(true);
    showToast(`⏳ جارٍ نشر ومزامنة ${customCount} صوتاً وتلاوة سحابياً برمز (${teacherPin})...`);

    const result = await publishAudiosToCloud(
      teacherPin,
      audioMap as Record<string, StoredAudioMeta>,
      teacherName,
      schoolName
    );

    setPublishing(false);

    if (result.ok) {
      sound.playComplete();
      showToast(
        `🎉 تم نشر ومزامنة ${result.count} صوتاً وتلاوة بنجاح! يمكن لجميع أجهزة الطلاب استلامها فوراً بالرمز (${teacherPin}) من زر «أصوات المعلم».`
      );
    } else {
      sound.playWrong();
      showToast(`⚠️ ${result.error || "تعذر نشر الأصوات سحابياً."}`, true);
    }
  };

  // Export Audio Pack
  const handleExportPack = () => {
    const customCount = Object.keys(audioMap).length;
    if (customCount === 0) {
      showToast("⚠️ لا توجد أصوات مخصصة بعد لتصديرها.", true);
      return;
    }
    sound.playClick();
    exportAudioPackage(audioMap as Record<string, StoredAudioMeta>, teacherName, schoolName, teacherPin);
    showToast("✅ تم تصدير حزمة أصوات وتلاوات المعلم كملف بنجاح.");
  };

  // Import Audio Pack
  const handleImportPack = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        if (parsed.sounds && typeof parsed.sounds === "object") {
          const count = await sound.importAudioPackage(parsed.sounds);
          setAudioMap(sound.getAllCustomAudio());
          sound.playCorrect();
          showToast(`✅ تم استيراد وتثبيت ${count} صوتاً وتلاوة بنجاح!`);
        } else {
          showToast("⚠️ ملف الحزمة غير صالح.", true);
        }
      } catch {
        showToast("❌ تعذر قراءة ملف حزمة الأصوات.", true);
      }
    };
    reader.readAsText(file);
  };

  const filteredItems = AUDIO_ITEMS.filter((item) => {
    const matchesTab = activeTab === "all" || item.category === activeTab;
    const matchesSearch =
      !search.trim() ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const customCount = Object.keys(audioMap).length;

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {message && (
        <div
          className={`rounded-2xl border-2 p-3.5 text-center text-xs sm:text-sm font-bold shadow-md animate-pop flex items-center justify-center gap-2 ${
            message.isError
              ? "bg-rose-50 border-rose-300 text-rose-900"
              : "bg-emerald-50 border-emerald-400 text-emerald-950 font-black"
          }`}
        >
          {message.isError ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Cross-Device Sync & Sharing Control Banner */}
      <div className="rounded-3xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 via-teal-50 to-[#e6f6f3] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Share2 className="h-5 w-5 text-[#0f766e]" />
              <h4 className="text-sm sm:text-base font-black text-[#0b4f3f]">
                مزامنة ونقل الأصوات إلى أجهزة الطلاب (هواتف / آيباد / حواسيب)
              </h4>
            </div>
            <p className="text-xs font-bold text-slate-600 mt-1">
              الأصوات المرفوعة هنا تُحفظ في متصفحك. انقر «نشر ومزامنة سحابية» لتعمل مباشرة على أجهزة الطلاب بالرمز:{" "}
              <span className="font-black text-[#0f766e] bg-white px-2 py-0.5 rounded-md border border-emerald-200">
                {teacherPin}
              </span>
            </p>
          </div>

          <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-black text-[#0b4f3f] border border-emerald-200 shadow-xs shrink-0">
            ⭐ {customCount} صوتاً وتلاوة مخصصة
          </span>
        </div>

        {/* Action Buttons for Cross-Device Sync */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublishToCloud}
            className="btn-primary text-xs sm:text-sm py-2 px-4 shadow-sm cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
            title="نشر الأصوات سحابياً لتستلمها أجهزة الطلاب فوراً"
          >
            <CloudUpload className="h-4 w-4" />
            <span>{publishing ? "⏳ جارٍ النشر..." : "🌐 نشر ومزامنة الأصوات سحابياً مع الطلاب"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPack}
            className="btn-gold text-xs sm:text-sm py-2 px-3.5 shadow-sm cursor-pointer flex items-center gap-1.5"
            title="تنزيل حزمة الأصوات كملف واحد لمشاركته عبر الواتساب أو التيمز"
          >
            <Download className="h-4 w-4" />
            <span>📦 تصدير حزمة أصوات المعلم (.json)</span>
          </button>

          <label className="btn-ghost text-xs sm:text-sm py-2 px-3.5 shadow-xs cursor-pointer flex items-center gap-1.5">
            <Upload className="h-4 w-4" />
            <span>📥 استيراد حزمة أصوات</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportPack(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
              activeTab === "all"
                ? "bg-[#064e3b] text-white shadow-xs"
                : "bg-white text-slate-700 border border-emerald-200 hover:bg-[#e6f6f3]"
            }`}
          >
            الكل ({AUDIO_ITEMS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("stations")}
            className={`rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
              activeTab === "stations"
                ? "bg-[#064e3b] text-white shadow-xs"
                : "bg-white text-slate-700 border border-emerald-200 hover:bg-[#e6f6f3]"
            }`}
          >
            المحطات الـ 12 وسيرة الملوك
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("questions")}
            className={`rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
              activeTab === "questions"
                ? "bg-[#064e3b] text-white shadow-xs"
                : "bg-white text-slate-700 border border-emerald-200 hover:bg-[#e6f6f3]"
            }`}
          >
            الأسئلة والأنشطة
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("effects")}
            className={`rounded-xl px-3 py-1.5 text-xs font-black transition cursor-pointer ${
              activeTab === "effects"
                ? "bg-[#064e3b] text-white shadow-xs"
                : "bg-white text-slate-700 border border-emerald-200 hover:bg-[#e6f6f3]"
            }`}
          >
            المؤثرات التشجيعية
          </button>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍 بحث في المحطات والأسئلة..."
          className="rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold outline-none focus:border-[#064e3b]"
        />
      </div>

      {/* Grid of Audio Items */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => {
          const customMeta = audioMap[item.key];
          const isRecordingThis = recordingKey === item.key;
          const isPlayingThis = playingKey === item.key;

          return (
            <div
              key={item.key}
              className={`rounded-2xl border-2 p-3.5 transition flex flex-col justify-between ${
                customMeta
                  ? "border-emerald-300 bg-emerald-50/50 shadow-xs"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-black text-[#0b4f3f] line-clamp-1">{item.title}</h4>
                    <p className="text-xs font-bold text-slate-500 mt-0.5 line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-black ${
                      customMeta
                        ? "bg-emerald-200 text-emerald-900"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {customMeta ? "مخصص ✅" : "نظام 🔊"}
                  </span>
                </div>

                {customMeta && (
                  <div className="mt-2 text-[11px] font-extrabold text-emerald-800 bg-white p-1.5 rounded-lg border border-emerald-200 truncate flex items-center gap-1">
                    <Music className="h-3 w-3 shrink-0" />
                    <span className="truncate">{customMeta.name}</span>
                    <span className="text-slate-400 text-[10px] shrink-0">
                      ({Math.round(customMeta.size / 1024)} ك.ب)
                    </span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-3 pt-2 border-t border-emerald-100 flex flex-wrap items-center justify-between gap-1.5">
                {/* Play Preview */}
                <button
                  type="button"
                  onClick={() => handlePlayPreview(item)}
                  className={`rounded-xl px-2.5 py-1.5 text-xs font-black transition cursor-pointer flex items-center gap-1 ${
                    isPlayingThis
                      ? "bg-rose-500 text-white animate-pulse"
                      : "bg-[#e6f6f3] text-[#0f766e] hover:bg-emerald-200"
                  }`}
                  title="استماع وتجربة"
                >
                  {isPlayingThis ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                  <span>{isPlayingThis ? "إيقاف" : "استماع"}</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {/* File Upload (up to 35MB) */}
                  <label
                    className="rounded-xl border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 transition cursor-pointer flex items-center gap-1 shadow-xs"
                    title="رفع ملف صوتي (MP3, WAV, M4A, OGG, WebM, AAC... حتى 35 م.ب)"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{customMeta ? "استبدال" : "رفع ملف"}</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm,.aac,.flac,.wma,.opus"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(item.key, file);
                        e.target.value = "";
                      }}
                    />
                  </label>

                  {/* Mic Recording */}
                  {isRecordingThis ? (
                    <button
                      type="button"
                      onClick={stopRecording}
                      className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-black text-white animate-pulse flex items-center gap-1 cursor-pointer shadow-md"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      <span>إيقاف ({recordSeconds} ث)</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startRecording(item.key)}
                      disabled={!!recordingKey}
                      className="rounded-xl border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer flex items-center gap-1 disabled:opacity-50"
                      title="تسجيل صوتي مباشر بصيغة WAV متوافقة 100% مع أجهزة آبل وأندرويد"
                    >
                      <Mic className="h-3.5 w-3.5 text-amber-700" />
                      <span>تسجيل</span>
                    </button>
                  )}

                  {/* Delete / Revert */}
                  {customMeta && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAudio(item.key)}
                      className="rounded-xl p-1.5 text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                      title="حذف الصوت المخصص واستعادة الافتراضي"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
