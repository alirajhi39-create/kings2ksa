import KingsArt from "./KingsArt";
import { Photo } from "./Photo";
import { IMG as KINGS_IMG } from "../lessons/kingsImages";

const KINGS = [
  { img: KINGS_IMG.khalid, name: "الملك خالد", years: "١٣٩٥–١٤٠٢هـ" },
  { img: KINGS_IMG.fahd, name: "الملك فهد", years: "١٤٠٢–١٤٢٦هـ" },
  { img: KINGS_IMG.abdullah, name: "الملك عبدالله", years: "١٤٢٦–١٤٣٦هـ" },
];

/** Home hero for the Kings lesson: real portraits in gold frames over the illustrated background. */
export default function KingsHero({ className = "" }: { className?: string }) {
  return (
    <div className={`relative aspect-[800/560] overflow-hidden ${className}`}>
      <KingsArt bare className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-x-[6%] top-[25%] flex items-start justify-between">
        {KINGS.map((k, i) => (
          <div key={k.name} className={`flex w-[29%] flex-col items-center ${i === 1 ? "-mt-[3%]" : "mt-[2%]"}`}>
            <div className="relative w-full">
              <div className="absolute -inset-[5%] rounded-full bg-gradient-to-br from-amber-200 via-r-gold to-r-gold-dark shadow-lg" />
              <Photo img={k.img} round zoom={false} className="relative aspect-square w-full border-[3px] border-white" />
              <span className="absolute -top-[22%] left-1/2 -translate-x-1/2 text-[clamp(1rem,4vw,2rem)] drop-shadow">👑</span>
            </div>
            <span className="mt-[8%] whitespace-nowrap rounded-full bg-gradient-to-l from-r-green to-r-deep px-[8%] py-[2%] text-[clamp(0.6rem,1.9vw,0.95rem)] font-black text-white shadow">{k.name}</span>
            <span className="mt-1 text-[clamp(0.5rem,1.5vw,0.75rem)] font-black text-r-gold-dark">{k.years}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
