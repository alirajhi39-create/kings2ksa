import type { Img } from "./types";

/** Photos (Wikimedia Commons, free licenses). Local copy first, remote fallback. */
export const IMG = {
  khalid: { srcs: ["/images/kings/khalid.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/King_Khalid_bin_Abdulaziz_%28cropped%29.jpg?width=800"], caption: "الملك خالد بن عبدالعزيز", credit: "Unknown author — Public domain — Wikimedia Commons", fallback: "👑" },
  fahd: { srcs: ["/images/kings/fahd.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Fahd_of_Saudi_Arabia_Portrait_%28cropped%29.jpg?width=800"], caption: "الملك فهد بن عبدالعزيز", credit: "Unknown Author — Public domain — Wikimedia Commons", fallback: "👑" },
  abdullah: { srcs: ["/images/kings/abdullah.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/King_Abdullah_bin_Abdul_al-Saud_January_2007.jpg?width=800"], caption: "الملك عبدالله بن عبدالعزيز", credit: "Cherie A. Thurlby — Public domain — Wikimedia Commons", fallback: "👑" },
  jamarat: { srcs: ["/images/kings/jamarat.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Jamarat_Bridge_1.JPG?width=800"], caption: "منشأة الجمرات في منى", credit: "Aiman titi — CC BY-SA 3.0 — Wikimedia Commons", fallback: "🕋" },
  haram: { srcs: ["/images/kings/haram.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Masjidul-HaramAerialView_%28cropped%29.jpg?width=800"], caption: "توسعة المسجد الحرام", credit: "Wurzelgnohm — CC0 — Wikimedia Commons", fallback: "🕋" },
  nabawi: { srcs: ["/images/kings/nabawi.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Masjid_Nabawi_The_Prophet%27s_Mosque%2C_Madina.jpg?width=800"], caption: "توسعة المسجد النبوي", credit: "Muhammad Mahdi Karim — GFDL 1.2 — Wikimedia Commons", fallback: "🕌" },
  quran: { srcs: ["/images/kings/quran.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/King_Fahd_Complex_for_the_Printing_of_the_Holy_Quran_01.jpg?width=800"], caption: "مجمع الملك فهد لطباعة المصحف الشريف", credit: "علاء — CC BY-SA 3.0 — Wikimedia Commons", fallback: "📖" },
  pnu: { srcs: ["/images/kings/pnu.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Princess_Nora_bint_Abdul_Rahman_University%2C_Riyadh.jpg?width=800"], caption: "جامعة الأميرة نورة بنت عبدالرحمن", credit: "Wasabi Noob — CC BY-SA 4.0 — Wikimedia Commons", fallback: "🎓" },
  metro: { srcs: ["/images/kings/metro.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/CRRC_Changchun_Type_A.jpg?width=800"], caption: "قطار المشاعر المقدسة", credit: "Empatpuluh — CC BY-SA 4.0 — Wikimedia Commons", fallback: "🚆" },
  kfmc: { srcs: ["/images/kings/kfmc.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/KFMC_Main_Hospital.jpg?width=800"], caption: "مدينة الملك فهد الطبية", credit: "haitham alfalah — CC BY 3.0 — Wikimedia Commons", fallback: "🏥" },
  train: { srcs: ["/images/kings/train.jpg", "https://commons.wikimedia.org/wiki/Special:FilePath/Riyadh_train_station%2C_Saudi_Arabia.jpg?width=800"], caption: "محطة سكة الحديد بالرياض", credit: "Synaps commons — CC BY-SA 4.0 — Wikimedia Commons", fallback: "🚉" },
} satisfies Record<string, Img>;
