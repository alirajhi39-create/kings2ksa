import React, { useState } from "react";
import { X, BookOpen } from "lucide-react";
import { sound } from "../../utils/soundService";

interface TextbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  lessonId?: string;
}

export const TextbookModal: React.FC<TextbookModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [activePage, setActivePage] = useState<number>(96);

  if (!isOpen) return null;

  const socialPages = [96, 97, 98, 99, 100, 101] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-pop">
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl border-2 border-emerald-200 overflow-hidden">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-emerald-100 bg-[#064e3b] px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-emerald-300" />
            <div>
              <h3 className="text-lg font-black sm:text-xl">
                📘 المحتوى المدرسي المعتمد — الوحدة الرابعة: الدرس الثالث عشر
              </h3>
              <p className="text-xs text-emerald-200 font-bold">
                ملوك المملكة العربية السعودية (ص ٩٦ – ١٠١) • الدراسات الاجتماعية • الصف السادس الابتدائي
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Page Switcher Tabs */}
        <div className="flex border-b border-emerald-100 bg-[#fdfbf7] px-4 sm:px-6 py-3 gap-2 overflow-x-auto">
          {socialPages.map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => {
                sound.playClick();
                setActivePage(pageNum);
              }}
              className={`rounded-xl px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-black transition cursor-pointer shrink-0 ${
                activePage === pageNum
                  ? "bg-[#064e3b] text-white shadow-md"
                  : "bg-white text-slate-700 border border-emerald-200 hover:bg-[#e6f6f3]"
              }`}
            >
              📄 صفحة {pageNum}
            </button>
          ))}
        </div>

        {/* Modal Body Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-5 text-slate-800 leading-relaxed max-h-[calc(92vh-140px)]">
          {activePage === 96 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5">
                <span className="text-xs font-black text-white bg-[#064e3b] px-3 py-1 rounded-full inline-block mb-2">
                  الدرس الثالث عشر • ص ٩٦
                </span>
                <h4 className="text-xl sm:text-2xl font-black text-[#064e3b]">
                  ملوك المملكة العربية السعودية (الملك خالد - الملك فهد - الملك عبدالله)
                </h4>
                <p className="mt-2 text-sm sm:text-base font-bold text-slate-700 leading-relaxed">
                  تتميز المملكة العربية السعودية بأن فيها الأسرة المالكة (آل سعود)، التي تحكم بالشريعة الإسلامية، وتعمل لتنمية البلاد ورُقِيّها، وخدمة الإسلام والمسلمين والحرمين الشريفين.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-amber-300 bg-white p-5 shadow-xs space-y-3">
                <h4 className="text-lg sm:text-xl font-black text-[#0b4f3f] flex items-center gap-2">
                  <span>👑</span>
                  <span>الملك خالد بن عبدالعزيز (مولده ونشأته):</span>
                </h4>
                <p className="text-sm sm:text-base font-bold text-slate-700 leading-relaxed">
                  وُلد الملك خالد بن عبدالعزيز في الرياض عام 1331هـ، ونشأ في رعاية والده، وتعلم القراءة والكتابة، وخَتَمَ القرآن الكريم في طفولته، ودَرَسَ العلوم الشرعية على أيدي عدد من العلماء.
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-5 space-y-2.5">
                <h4 className="text-base sm:text-lg font-black text-[#064e3b]">أبرز إنجازات الملك خالد:</h4>
                <ul className="space-y-2 text-sm sm:text-base font-bold text-slate-700 list-disc list-inside">
                  <li>إنشاء عدد من الوزارات، حيث وصلت الوزارات في عهده إلى عشرين وزارة.</li>
                  <li>افتتاح جامعة أم القرى في مكة المكرمة، وجامعة الملك فيصل في الأحساء.</li>
                  <li>تطوير شبكات الطرق والجسور والأنفاق، وشبكة الاتصالات الحديثة.</li>
                </ul>
              </div>

              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/70 p-4">
                <span className="text-xs font-black text-amber-900 bg-amber-200 px-3 py-0.5 rounded-full inline-block mb-1.5">
                  💡 للاطلاع: بعض المهام التي تولاها قبل الحكم:
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-700 leading-relaxed">
                  شارك في بعض حملات توحيد المملكة في عهد والده • شارك أخاه الملك فيصلاً في رحلات خارج البلاد • عمل مستشاراً لأخيه الملك فيصل بالحجاز • رأس الوفد السعودي المفاوض بالطائف 1353هـ • عُين ولياً للعهد بعد مبايعة الملك فيصل.
                </p>
              </div>
            </div>
          )}

          {activePage === 97 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-200 bg-white p-5 shadow-xs space-y-3">
                <span className="text-xs font-black text-white bg-[#064e3b] px-3 py-1 rounded-full inline-block mb-1">
                  تابع إنجازات الملك خالد • ص ٩٧
                </span>
                <ul className="space-y-2 text-sm sm:text-base font-bold text-slate-800 list-disc list-inside">
                  <li>تأسيس الهيئة الملكية لمدينتي الجبيل وينبع الصناعيتين.</li>
                  <li>مساندة القضية الفلسطينية خاصةً، والقضايا الإسلامية عامةً.</li>
                </ul>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-[#064e3b] border border-emerald-200">
                  🏛️ صورة بالكتاب: جامعة الملك فيصل بالأحساء.
                </div>
              </div>

              <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50/50 p-5 space-y-3">
                <span className="text-xs font-black text-white bg-rose-600 px-3 py-0.5 rounded-full">
                  نشاط ١
                </span>
                <h4 className="text-base font-black text-[#064e3b]">
                  أ- ما أبرز مهام الهيئة الملكية للجبيل وينبع بالاستعانة بموقعها (rcjy.gov.sa)؟
                </h4>
                <p className="text-xs sm:text-sm font-bold text-slate-700 bg-white p-3 rounded-xl border border-emerald-200 leading-relaxed">
                  ١- تخطيط وتشجيع الاستثمار وتطوير مدينتي الجبيل وينبع الصناعيتين.<br/>
                  ٢- توفير وإدارة البنية التحتية والخدمات والمرافق المتطورة للمجمعات الصناعية.<br/>
                  ٣- توطين الصناعات البتروكيماوية والتعدينية وتوفير فرص العمل للمواطنين.
                </p>

                <h4 className="text-base font-black text-[#064e3b] pt-2">
                  ب- يصف الطلبة شخصية الملك خالد بن عبدالعزيز بما يتوافق مع إنجازاته؟
                </h4>
                <p className="text-xs sm:text-sm font-bold text-slate-700 bg-white p-3 rounded-xl border border-emerald-200 leading-relaxed">
                  شخصية حكيمة، متواضعة، قريبة من المواطنين، محبة للخير والإصلاح؛ حرصت على رفاهية الشعب ونماء الوطن، وساندت قضايا الأمة الإسلامية.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="text-sm font-black text-[#064e3b]">وفاته:</h4>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
                  توفي الملك خالد رحمه الله في الطائف عام 1402هـ، ونُقل جثمانه إلى مدينة الرياض ودُفن في مقبرة العود. وتولى الحكم من بعده ولي عهده الأمير فهد بن عبدالعزيز.
                </p>
              </div>
            </div>
          )}

          {activePage === 98 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                <span className="text-xs font-black text-white bg-[#064e3b] px-3 py-1 rounded-full inline-block mb-1">
                  الملك فهد بن عبدالعزيز • ص ٩٨
                </span>
                <h4 className="text-xl font-black text-[#064e3b]">مولده ونشأته:</h4>
                <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                  وُلد الملك فهد بن عبدالعزيز في الرياض عام 1340هـ، واعتنى والده بتربيته، فحرص على تعليمه العلوم الشرعية والاجتماعية، ودَرَسَ في المعهد العلمي السعودي بمكة المكرمة.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-amber-300 bg-white p-5 shadow-xs space-y-2.5">
                <h4 className="text-lg font-black text-[#064e3b]">أبرز إنجازات الملك فهد:</h4>
                <ul className="space-y-2 text-sm sm:text-base font-bold text-slate-700 list-disc list-inside leading-relaxed">
                  <li><b>تطوير التعليم:</b> في جميع المراحل (للبنين والبنات)، ويُعدُّ <b>رائدَ النهضة التعليمية الحديثة</b>؛ فقد افتتح في عهده عدد كبير من المدارس والكليات والجامعات.</li>
                  <li><b>تطوير الزراعة:</b> إذ وصلت المملكة في عهده إلى الاكتفاء الذاتي في كثير من المنتجات الزراعية.</li>
                  <li><b>إصدار عدد من الأنظمة الإدارية</b> الكبرى.</li>
                  <li><b>توسعة الحرمين الشريفين:</b> وعمارتهما وتطويرهما، إذ شهدا في عهده أكبر توسعة تاريخية لهما.</li>
                  <li><b>إنشاء مجمع الملك فهد لطباعة المصحف الشريف</b> بالمدينة المنورة.</li>
                  <li><b>اتخذ لقب (خادم الحرمين الشريفين)</b> بدلاً من لقب صاحب الجلالة في 1407/2/27هـ.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-4 text-xs font-bold text-slate-600">
                💡 <b>للاطلاع:</b> عُيّن الملك فهد أول وزير للمعارف سنة 1373هـ في عهد الملك سعود، ثم وزيراً للداخلية، ثم نائباً لرئيس مجلس الوزراء وولياً للعهد في عهد الملك خالد.
              </div>
            </div>
          )}

          {activePage === 99 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-300 bg-white p-5 shadow-xs space-y-3">
                <span className="text-xs font-black text-white bg-[#064e3b] px-3 py-1 rounded-full">
                  الأنظمة والنشاط • ص ٩٩
                </span>
                <h4 className="text-lg font-black text-[#064e3b]">
                  الأنظمة الإدارية التي صدرت في عهد الملك فهد بن عبدالعزيز:
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs sm:text-sm font-black">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-[#064e3b]">النظام الأساسي للحكم</div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-[#064e3b]">نظام مجلس الوزراء</div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-[#064e3b]">نظام مجلس الشورى</div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-2.5 text-[#064e3b]">نظام المناطق</div>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/50 p-5 space-y-3">
                <span className="text-xs font-black text-white bg-rose-600 px-3 py-0.5 rounded-full">
                  نشاط ٢: تصنيف إنجازات الملك فهد
                </span>
                <div className="grid sm:grid-cols-3 gap-3 text-xs sm:text-sm">
                  <div className="bg-white p-3 rounded-2xl border border-emerald-200">
                    <span className="font-black text-[#064e3b] block mb-1">📚 التعليم:</span>
                    <p className="font-bold text-slate-700">• افتتاح مدارس محو الأمية<br/>• افتتاح معاهد التدريب المهني</p>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-emerald-200">
                    <span className="font-black text-[#064e3b] block mb-1">🏥 الصحة:</span>
                    <p className="font-bold text-slate-700">• افتتاح مدينة الملك فهد الطبية<br/>• افتتاح مستشفى الملك خالد التخصصي للعيون</p>
                  </div>
                  <div className="bg-white p-3 rounded-2xl border border-emerald-200">
                    <span className="font-black text-[#064e3b] block mb-1">🚆 المواصلات:</span>
                    <p className="font-bold text-slate-700">• تجديد محطات سكة الحديد<br/>• إنشاء المطارات الحديثة</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="text-sm font-black text-[#064e3b]">وفاته:</h4>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
                  توفي خادم الحرمين الشريفين الملك فهد بن عبدالعزيز رحمه الله بالرياض سنة 1426هـ، ودُفن في مقبرة العود. وتولى الحكم من بعده ولي عهده الأمير عبدالله بن عبدالعزيز.
                </p>
              </div>
            </div>
          )}

          {activePage === 100 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
                <span className="text-xs font-black text-white bg-[#064e3b] px-3 py-1 rounded-full inline-block mb-1">
                  الملك عبدالله بن عبدالعزيز • ص ١٠٠
                </span>
                <h4 className="text-xl font-black text-[#064e3b]">مولده ونشأته:</h4>
                <p className="text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                  وُلد الملك عبدالله بن عبدالعزيز في الرياض عام 1343هـ، ونشأ تحت رعاية والده الذي اعتنى بتربيته؛ وقد استفاد من مدرسة والده وتجاربه، كما تلقى تعليمه على أيدي بعض العلماء.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-amber-300 bg-white p-5 shadow-xs space-y-2.5">
                <h4 className="text-lg font-black text-[#064e3b]">أبرز إنجازات الملك عبدالله:</h4>
                <ul className="space-y-2 text-sm sm:text-base font-bold text-slate-700 list-disc list-inside leading-relaxed">
                  <li>الشروع في إنشاء عدد من المشروعات الكبيرة لتطوير التعليم.</li>
                  <li>التوسع في إنشاء الجامعات، ومن أبرزها جامعة الأميرة نورة بنت عبدالرحمن للبنات.</li>
                  <li>توسعة الحرمين الشريفين، وتطوير المشاعر المقدسة، مثل: مُنشأة الجَمَرات، وقطار المشاعر.</li>
                  <li>الشروع في إنشاء سِكَك حديدية جديدة؛ لربط شمال المملكة العربية السعودية بجنوبها.</li>
                </ul>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-[#fdfbf7] p-4 text-xs font-bold text-slate-600">
                💡 <b>للاطلاع:</b> رئاسة الحرس الوطني ابتداءً من عهد الملك فيصل • تعيينه نائباً ثانياً في عهد الملك خالد • اختياره ولياً للعهد ونائباً أول لرئيس مجلس الوزراء في عهد الملك فهد • رئاسة مؤسسة الملك عبدالله لوالديه للإسكان التنموي.
              </div>
            </div>
          )}

          {activePage === 101 && (
            <div className="space-y-5 animate-pop">
              <div className="rounded-2xl border-2 border-emerald-300 bg-white p-5 shadow-xs space-y-3">
                <span className="text-xs font-black text-white bg-rose-600 px-3 py-0.5 rounded-full">
                  نشاط ٣: خطاب تولي الحكم • ص ١٠١
                </span>
                <blockquote className="rounded-2xl bg-amber-50 p-4 border border-amber-300 text-slate-800 font-bold text-xs sm:text-sm leading-relaxed italic">
                  «أُعاهِدُ الله ثم أعاهدكم أن أتَّخِذَ القرآن دستوري، والإسلامَ منهجي، وأن يكون شغلي الشاغل إحقاقَ الحق، وإرساءَ العدل، وخدمةَ المواطنين كافة بلا تفرقة، ثم أتوجه إليكم طالباً منكم أن تشدُّوا أزري، وأن تعينوني على حمل الأمانة، وألّا تبخلوا عليَّ بالنصح والدعاء».
                </blockquote>

                <h4 className="text-sm font-black text-[#064e3b]">أ- يكتب الطلبة عنواناً مناسباً للنص السابق:</h4>
                <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                  عهد الأمانة والعدل (أو: منهاج الحكم وخدمة المواطنين / ميثاق خدمة الشعب).
                </p>

                <h4 className="text-sm font-black text-[#064e3b] pt-1">ب- يوضح الطلبة بعض حقوق الراعي (الملك) على رعيته:</h4>
                <p className="text-xs sm:text-sm font-bold text-emerald-900 bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                  ١- السمع والطاعة في غير معصية الله.<br/>
                  ٢- الدعاء له بالتوفيق والسداد وصلاح البلاد والعباد.<br/>
                  ٣- بذل النصح الصادق، والمعاونة على حمل الأمانة، والالتفاف حول القيادة.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h4 className="text-sm font-black text-[#064e3b]">وفاته:</h4>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
                  توفي خادم الحرمين الشريفين الملك عبدالله بن عبدالعزيز رحمه الله سنة 1436هـ في الرياض، ودُفن في مقبرة العود، وتولى الحكم من بعده ولي عهده الأمير سلمان بن عبدالعزيز آل سعود حفظه الله.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Close */}
        <div className="border-t border-emerald-100 bg-[#fdfbf7] p-4 text-left">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="btn-primary text-sm py-2 px-6 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
