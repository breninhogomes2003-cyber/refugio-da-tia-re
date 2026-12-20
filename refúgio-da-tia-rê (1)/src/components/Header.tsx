import { ORG_INFO } from '../data/refugioData';

interface HeaderProps {
  onDonateClick: () => void;
}

export function Header({ onDonateClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6DAC0] bg-[#FFFEFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-6 px-5 sm:px-8">
        {/* Left: Official sanctuary logo illustration + chestnut serif wordmark */}
        <a
          href="#inicio"
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEFA]"
        >
          <img
            src="/assets/aistudio/image_ca7bb6cb.png"
            alt="Logo Refúgio da Tia Rê"
            referrerPolicy="no-referrer"
            className="h-11 w-11 shrink-0 object-contain"
          />
          <span className="font-display text-lg font-bold tracking-tight text-[#8B5220] sm:text-[1.2rem]">
            {ORG_INFO.name}
          </span>
        </a>

        {/* Right: Quiet location text + emerald green DOAR AGORA button */}
        <div className="flex items-center gap-5 shrink-0">
          <span className="hidden text-sm text-[#5C5044] whitespace-nowrap sm:inline">
            Suzano · SP · desde 2011
          </span>
          <button
            type="button"
            onClick={onDonateClick}
            className="min-h-[42px] cursor-pointer rounded-md bg-[#159947] px-6 py-2 text-xs font-bold tracking-wide text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#107C39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEFA]"
          >
            DOAR AGORA
          </button>
        </div>
      </div>
    </header>
  );
}
