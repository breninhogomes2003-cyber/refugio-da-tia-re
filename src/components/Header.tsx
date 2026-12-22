import { LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { ORG_INFO } from '../data/refugioData';
import type { AuthUser } from '../types/auth';

interface HeaderProps {
  onDonateClick: () => void;
  authUser: AuthUser | null;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export function Header({
  onDonateClick,
  authUser,
  onOpenAuth,
  onOpenAdmin,
  onLogout,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E6DAC0] bg-[#FFFEFA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-3 px-4 sm:gap-5 sm:px-8">
        {/* Left: Official sanctuary logo illustration + chestnut serif wordmark */}
        <a
          href="#inicio"
          className="inline-flex min-w-0 items-center gap-2 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEFA] sm:gap-2.5"
        >
          <img
            src="/assets/aistudio/image_ca7bb6cb.png"
            alt="Logo Refúgio da Tia Rê"
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11"
          />
          <span className="font-display text-base font-bold tracking-tight text-[#8B5220] sm:text-[1.2rem]">
            {ORG_INFO.name}
          </span>
        </a>

        {/* Right: Quiet location text + auth controls + emerald green DOAR AGORA button */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          <span className="hidden text-xs text-[#5C5044] whitespace-nowrap lg:inline">
            Suzano · SP · desde 2011
          </span>

          {authUser ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {authUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#8B5220] bg-[#FAF1DC] px-2.5 py-1.5 text-xs font-bold text-[#8B5220] whitespace-nowrap shrink-0 transition-colors hover:bg-[#8B5220] hover:text-white sm:px-3"
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">Painel Admin</span>
                  <span className="sm:hidden">Admin</span>
                </button>
              )}

              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-[#5C5044] md:inline">
                @{authUser.username}
              </span>

              <button
                type="button"
                onClick={onLogout}
                title="Sair da conta"
                aria-label="Sair da conta"
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-md border border-[#DFD2B6] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#5C5044] whitespace-nowrap shrink-0 transition-colors hover:border-[#8B5220] hover:text-[#1C1814]"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D8C5A0] bg-white px-3 py-1.5 text-xs font-bold text-[#5C5044] whitespace-nowrap shrink-0 transition-colors hover:border-[#8B5220] hover:text-[#1C1814] sm:px-3.5"
            >
              <LogIn className="h-3.5 w-3.5 shrink-0" />
              <span>Entrar</span>
            </button>
          )}

          <button
            type="button"
            onClick={onDonateClick}
            className="min-h-[38px] cursor-pointer rounded-md bg-[#159947] px-3.5 py-2 text-xs font-bold tracking-wide text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#107C39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFEFA] sm:min-h-[42px] sm:px-5"
          >
            DOAR AGORA
          </button>
        </div>
      </div>
    </header>
  );
}
