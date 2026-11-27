import { useRef } from "react";
import {
  Armchair, Buildings, Bus, Cake, CalendarCheck, Camera, CameraRotate,
  CaretLeft, CaretRight, DotsThree, Envelope, Fire, ForkKnife, Gift,
  Guitar, House, Infinity as InfinityIcon, MagicWand, Martini,
  MicrophoneStage, Monitor, PaintBrush, PuzzlePiece, Scissors, Shield,
  SpeakerHigh, Tray, Tree, UserCircle, VideoCamera,
} from "@phosphor-icons/react";
import buffetIcon from "../../assets/images/category-buffet.svg";
import decorationIcon from "../../assets/images/category-decoration.svg";
import djIcon from "../../assets/images/category-dj.svg";

const categoryIcons = {
  buffet: buffetIcon,
  decoracao: decorationIcon,
  fotografia: Camera,
  filmagem: VideoCamera,
  dj: djIcon,
  banda: Guitar,
  cantor: MicrophoneStage,
  cerimonialista: MicrophoneStage,
  "assessoria-eventos": CalendarCheck,
  "espaco-eventos": Buildings,
  chacara: Tree,
  "salao-festas": House,
  "som-iluminacao": SpeakerHigh,
  "painel-led": Monitor,
  bartender: Martini,
  garcom: Tray,
  "doces-bolos": Cake,
  lembrancinhas: Gift,
  "convites-papelaria": Envelope,
  "locacao-brinquedos": PuzzlePiece,
  "animacao-infantil": MagicWand,
  "locacao-moveis": Armchair,
  "locacao-utensilios": ForkKnife,
  seguranca: Shield,
  recepcionista: UserCircle,
  transporte: Bus,
  fogos: Fire,
  "cabine-fotos": CameraRotate,
  "totem-fotografico": Camera,
  maquiagem: PaintBrush,
  penteado: Scissors,
  outros: DotsThree,
};

export default function CategoryFilter({ categories = [], selectedCategory = "todos", onCategoryChange }) {
  const scroller = useRef(null);

  return (
    <section aria-label="Categorias de serviços" className="flex w-full items-center gap-3">
      <button type="button" aria-label="Categorias anteriores" onClick={() => scroller.current?.scrollBy({ left: -300, behavior: "smooth" })} className="shrink-0 text-[#D4AF37] hover:text-white"><CaretLeft size={28} weight="bold" /></button>
      <div ref={scroller} className="flex min-w-0 flex-1 items-center gap-5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button type="button" onClick={() => onCategoryChange("todos")} aria-pressed={selectedCategory === "todos"} className={`flex min-w-[190px] shrink-0 items-center gap-5 rounded-full border px-5 py-3 text-base font-semibold transition ${selectedCategory === "todos" ? "border-[#D4AF37] bg-black text-white" : "border-transparent bg-[#202020] text-white hover:border-[#D4AF37]"}`}>
          <InfinityIcon size={36} weight="fill" className="shrink-0 text-[#D4AF37]" aria-hidden="true" />Todos
        </button>
        {categories.map((category) => {
          const Icon = categoryIcons[category.value] || DotsThree;

          return (
            <button key={category.value} type="button" onClick={() => onCategoryChange(category.value)} aria-pressed={selectedCategory === category.value} className={`flex min-w-[190px] shrink-0 items-center gap-4 rounded-full border px-5 py-3 text-base font-semibold transition ${selectedCategory === category.value ? "border-[#D4AF37] bg-black" : "border-transparent bg-[#202020] hover:border-[#D4AF37]"}`}>
              {typeof Icon === "string" ? (
                <img src={Icon} alt="" className="h-9 w-9 shrink-0 object-contain" />
              ) : (
                <Icon size={36} weight="fill" className="shrink-0 text-[#D4AF37]" aria-hidden="true" />
              )}
              <span className="truncate">{category.label}</span>
            </button>
          );
        })}
      </div>
      <button type="button" aria-label="Próximas categorias" onClick={() => scroller.current?.scrollBy({ left: 300, behavior: "smooth" })} className="shrink-0 text-[#D4AF37] hover:text-white"><CaretRight size={28} weight="bold" /></button>
    </section>
  );
}
