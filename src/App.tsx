import { useCallback, useRef, useState } from 'react';
import { ArrowDown, Mail, Play } from 'lucide-react';
import { Header } from './components/Header';
import { BeforeAfterSlider } from './components/BeforeAfterSlider';
import { PixDonationSection } from './components/PixDonationSection';
import { TransparencySection } from './components/TransparencySection';
import { HistoryAndAdopters } from './components/HistoryAndAdopters';
import { ImpactSelectorSection } from './components/ImpactSelectorSection';
import { FaqAndSocial } from './components/FaqAndSocial';
import { InfoModal } from './components/InfoModal';
import { AuthModal } from './components/AuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import type { AuthUser } from './types/auth';
import {
  ORG_INFO,
  RESCUE_TRANSFORMATIONS,
  type InfoModalType,
} from './data/refugioData';

const HERO_VIDEO_URL = '/assets/aistudio/refugio-tia-re_d5c1004a.mp4';

export default function App() {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(50);
  const [customAmountText, setCustomAmountText] = useState('');
  const [autoFocusCounter, setAutoFocusCounter] = useState(0);
  const [autoFocusGuestCounter, setAutoFocusGuestCounter] = useState(0);
  const [heroStarted, setHeroStarted] = useState(false);
  const [activeModal, setActiveModal] = useState<InfoModalType>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);
  const [pendingDonationAfterAuth, setPendingDonationAfterAuth] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAuth = useCallback((reason?: string, resumeDonation = false) => {
    setAuthReason(reason ?? null);
    setPendingDonationAfterAuth(resumeDonation);
    setAuthModalOpen(true);
  }, []);

  const handleAuthenticated = useCallback(
    (token: string, user: AuthUser) => {
      setAuthToken(token);
      setAuthUser(user);
      setAuthModalOpen(false);
      setAuthReason(null);

      if (user.role === 'admin' && !pendingDonationAfterAuth) {
        setAdminPanelOpen(true);
      } else if (pendingDonationAfterAuth) {
        setPendingDonationAfterAuth(false);
        setAutoFocusCounter((c) => c + 1);
        const el = document.getElementById('doar');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [pendingDonationAfterAuth]
  );

  const handleLogout = useCallback(async () => {
    const currentToken = authToken;
    setAuthToken(null);
    setAuthUser(null);
    setAdminPanelOpen(false);
    setPendingDonationAfterAuth(false);
    if (currentToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${currentToken}` },
        });
      } catch {
        // Session cleared locally regardless of network failure
      }
    }
  }, [authToken]);

  const handleSessionExpired = useCallback(() => {
    setAuthToken(null);
    setAuthUser(null);
    setAdminPanelOpen(false);
    handleOpenAuth('Sua sessão expirou. Entre novamente para continuar.', true);
  }, [handleOpenAuth]);

  const handlePlayHeroVideo = () => {
    setHeroStarted(true);
    const video = heroVideoRef.current;
    if (video) {
      video.scrollIntoView({ behavior: 'smooth', block: 'center' });
      void video.play().catch(() => {
        // Fallback silently if browser blocks autoplay until user clicks native play
      });
    }
  };

  const handleSelectTier = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmountText('');
  };

  const handleCustomAmountChange = (raw: string) => {
    setCustomAmountText(raw);
    if (raw.trim()) {
      setSelectedAmount(null);
    }
  };

  const handleProceedFromImpact = () => {
    if (!authUser) {
      handleOpenAuth(
        'Entre ou crie sua conta para salvar seu histórico — ou escolha doar sem cadastro abaixo.',
        true
      );
      return;
    }
    setAutoFocusCounter((c) => c + 1);
    scrollToSection('doar');
  };

  const handleProceedAsGuest = useCallback(() => {
    setAuthModalOpen(false);
    setAuthReason(null);
    setPendingDonationAfterAuth(false);
    setAutoFocusGuestCounter((c) => c + 1);
    const el = document.getElementById('doar');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#FBF2DA] text-[#1C1814]">
      <Header
        onDonateClick={() => scrollToSection('doar')}
        authUser={authUser}
        onOpenAuth={() => handleOpenAuth()}
        onOpenAdmin={() => setAdminPanelOpen(true)}
        onLogout={() => void handleLogout()}
      />

      <main id="inicio">
        {/* Centered Editorial Hero matching reference screenshot */}
        <section className="mx-auto max-w-[1160px] px-5 pt-12 pb-16 sm:px-8 lg:pt-14 lg:pb-20">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-display text-[clamp(2.45rem,5.2vw,4.35rem)] font-bold leading-[1.12] tracking-tight text-[#1C1814]">
              <span className="block">
                <span className="text-[#8B5220] tabular-nums">15</span> anos.{' '}
                <span className="text-[#8B5220] tabular-nums">800</span> resgates.
              </span>
              <span className="mt-1 inline-block">
                <span className="hero-highlight">
                  <span className="text-[#8B5220] tabular-nums">160</span> animais hoje.
                </span>
              </span>
            </h1>
          </div>

          {/* Centered Focal Real Video Player */}
          <figure className="mx-auto mt-8 max-w-[820px] lg:mt-10">
            <div className="group relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-[#DFCFAE] bg-[#1C1814] shadow-[0_14px_38px_-18px_rgba(43,29,19,0.32)]">
              <video
                ref={heroVideoRef}
                src={`${HERO_VIDEO_URL}#t=0.1`}
                controls={heroStarted}
                playsInline
                preload="metadata"
                onPlay={() => setHeroStarted(true)}
                className="h-full w-full object-cover"
              >
                Seu navegador não suporta a reprodução de vídeo.
              </video>

              {!heroStarted && (
                <>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1814]/55 via-[#1C1814]/15 to-transparent" />
                  <button
                    type="button"
                    onClick={handlePlayHeroVideo}
                    aria-label="Reproduzir vídeo de 1 minuto — Refúgio da Tia Rê"
                    className="absolute inset-0 flex cursor-pointer items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#F5B03B]"
                  >
                    <span className="inline-flex min-h-[56px] items-center gap-3 rounded-full bg-[#FFFEFA]/95 px-6 py-3 text-sm font-semibold text-[#1C1814] shadow-xl transition-transform duration-150 group-hover:scale-105">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#159947] text-white">
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                      <span>Assista (1 min)</span>
                    </span>
                  </button>
                </>
              )}
            </div>
            <figcaption className="mt-2.5 text-center text-xs italic text-[#5C5044]">
              Tia Rê (Regina Fava) no abrigo com os cães e gatos resgatados em Suzano, SP
            </figcaption>
          </figure>

          {/* Centered CTA Stack */}
          <div className="mt-8 flex flex-col items-center gap-4">
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => scrollToSection('doar')}
                className="min-h-[52px] cursor-pointer rounded-md bg-[#159947] px-9 py-3 text-sm font-bold tracking-wide text-white whitespace-nowrap shrink-0 shadow-[0_8px_20px_-8px_rgba(21,153,71,0.55)] transition-colors duration-150 hover:bg-[#107C39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF2DA]"
              >
                QUERO AJUDAR AGORA
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('historia')}
                className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-md border border-[#D8C5A0] bg-[#FFFEFA] px-5 py-2.5 text-sm font-semibold text-[#5C5044] whitespace-nowrap shrink-0 transition-colors hover:border-[#8B5220] hover:text-[#1C1814]"
              >
                <span>Conheça a história</span>
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Photo right after the video and below the donation button */}
          <figure className="mx-auto mt-10 max-w-[780px] lg:mt-12">
            <div className="overflow-hidden rounded-xl border border-[#DFCFAE] bg-[#EFE3C6] shadow-[0_14px_38px_-18px_rgba(43,29,19,0.28)]">
              <img
                src="/assets/aistudio/image_811d83d6.png"
                alt="Tia Rê no abrigo com os cães resgatados segurando placa Dependemos da sua ajuda"
                referrerPolicy="no-referrer"
                className="block h-auto w-full object-cover"
              />
            </div>
          </figure>
        </section>

        {/* Pix na hora — Deep Forest Green Band matching reference screenshot */}
        <PixDonationSection
          selectedAmount={selectedAmount}
          customAmountText={customAmountText}
          onSelectTier={handleSelectTier}
          onCustomAmountChange={handleCustomAmountChange}
          shouldAutoFocusDonor={autoFocusCounter}
          shouldAutoFocusGuest={autoFocusGuestCounter}
          onOpenReceipts={() => setActiveModal('documentacao')}
          authUser={authUser}
          authToken={authToken}
          onRequireAuth={(reason) => handleOpenAuth(reason, true)}
          onSessionExpired={handleSessionExpired}
        />

        {/* Resgates reais — Before / After sliders */}
        <section
          id="resgates"
          className="scroll-mt-20 border-t border-[#E6DAC0] bg-[#FBF2DA] py-20 lg:py-24"
        >
          <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#8B5220]">
                Resgates reais
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl text-balance">
                Arraste e veja a transformação
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5C5044]">
                Cada par de fotos é um animal que passou pelo refúgio. O antes é como encontramos. O depois é o que a sua doação constrói.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2">
              {RESCUE_TRANSFORMATIONS.map((rescue) => (
                <BeforeAfterSlider key={rescue.id} rescue={rescue} />
              ))}
            </div>
          </div>
        </section>

        {/* Transparência */}
        <TransparencySection />

        {/* 15 anos de história & Adotantes */}
        <HistoryAndAdopters />

        {/* O que sua doação faz */}
        <ImpactSelectorSection
          selectedAmount={selectedAmount}
          customAmountText={customAmountText}
          onSelectTier={handleSelectTier}
          onCustomAmountChange={handleCustomAmountChange}
          onProceedToPix={handleProceedFromImpact}
          onProceedAsGuest={handleProceedAsGuest}
          onOpenReceipts={() => setActiveModal('documentacao')}
          isAuthenticated={Boolean(authUser)}
        />

        {/* Redes sociais & Perguntas frequentes */}
        <FaqAndSocial />

        {/* Closing warm espresso call-to-action band */}
        <section className="bg-[#2B1D13] py-20 text-[#FBF2DA] lg:py-24">
          <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem] text-balance">
              Hoje, <span className="text-[#F5B03B] tabular-nums">160 animais</span> dormem em segurança porque alguém decidiu ajudar. Amanhã, isso depende de você.
            </h2>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => scrollToSection('doar')}
                className="min-h-[50px] cursor-pointer rounded-md bg-[#159947] px-8 py-3 text-sm font-bold text-white transition-colors duration-150 hover:bg-[#107C39] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B03B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B1D13]"
              >
                Escolher um valor
              </button>
            </div>

            <p className="mt-6 text-xs text-[#E8DBC0]/80 tabular-nums break-all sm:break-normal">
              Doação segura · Pix na hora · Chave aleatória {ORG_INFO.pixKey}
            </p>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E6DAC0] bg-[#FFFEFA] py-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            {/* Brand column */}
            <div className="md:col-span-4">
              <div className="inline-flex items-center gap-2.5">
                <img
                  src="/assets/aistudio/image_ca7bb6cb.png"
                  alt="Logo Refúgio da Tia Rê"
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 shrink-0 object-contain"
                />
                <p className="font-display text-2xl font-bold text-[#8B5220]">
                  {ORG_INFO.name}
                </p>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#5C5044]">
                Resgatando, tratando e encontrando famílias desde 2011. Suzano, SP.
              </p>
              <p className="mt-4 font-mono text-xs tabular-nums text-[#5C5044]">
                CNPJ {ORG_INFO.cnpjFormatted}
              </p>
            </div>

            {/* Como ajudar */}
            <div className="md:col-span-2">
              <h3 className="text-xs font-bold tracking-wide text-[#1C1814]">
                Como ajudar
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5C5044]">
                <li>
                  <a href="#doar" className="hover:text-[#159947]">
                    Doar agora
                  </a>
                </li>
                <li>
                  <a href="#doar" className="hover:text-[#159947]">
                    Pix na hora
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('adocao')}
                    className="cursor-pointer hover:text-[#159947]"
                  >
                    Adoção responsável
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('voluntariado')}
                    className="cursor-pointer hover:text-[#159947]"
                  >
                    Voluntariado
                  </button>
                </li>
              </ul>
            </div>

            {/* Transparência */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-wide text-[#1C1814]">
                Transparência
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#5C5044]">
                <li>
                  <a href="#transparencia" className="hover:text-[#159947]">
                    Custos mensais
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('documentacao')}
                    className="cursor-pointer hover:text-[#159947]"
                  >
                    Documentação
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('privacidade')}
                    className="cursor-pointer hover:text-[#159947]"
                  >
                    Política de Privacidade
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveModal('termos')}
                    className="cursor-pointer hover:text-[#159947]"
                  >
                    Termos de Uso
                  </button>
                </li>
              </ul>
            </div>

            {/* Contato */}
            <div className="md:col-span-3">
              <h3 className="text-xs font-bold tracking-wide text-[#1C1814]">
                Contato
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#5C5044]">
                <li>
                  <a
                    href={`mailto:${ORG_INFO.email}`}
                    className="inline-flex items-center gap-2 hover:text-[#159947]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#159947]" />
                    <span>{ORG_INFO.email}</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-[#E6DAC0] pt-6 text-xs text-[#5C5044]">
            <p>© {new Date().getFullYear()} {ORG_INFO.name}. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>

      <InfoModal
        modalType={activeModal}
        onClose={() => setActiveModal(null)}
        onDonateClick={() => scrollToSection('doar')}
      />

      <AuthModal
        open={authModalOpen}
        reasonMessage={authReason}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingDonationAfterAuth(false);
        }}
        onAuthenticated={handleAuthenticated}
        onContinueAsGuest={pendingDonationAfterAuth ? handleProceedAsGuest : undefined}
      />

      <AdminPanelModal
        open={adminPanelOpen && authUser?.role === 'admin'}
        token={authToken}
        adminUsername={authUser?.username ?? ''}
        onClose={() => setAdminPanelOpen(false)}
        onLogout={() => void handleLogout()}
      />
    </div>
  );
}
