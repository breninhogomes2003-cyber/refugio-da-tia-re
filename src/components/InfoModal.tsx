import { useEffect } from 'react';
import { X, Mail } from 'lucide-react';
import {
  ORG_INFO,
  type InfoModalType,
} from '../data/refugioData';

interface InfoModalProps {
  modalType: InfoModalType;
  onClose: () => void;
  onDonateClick: () => void;
}

const HERO_VIDEO_URL = '/assets/aistudio/refugio-tia-re_d5c1004a.mp4';

export function InfoModal({ modalType, onClose, onDonateClick }: InfoModalProps) {
  useEffect(() => {
    if (!modalType) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalType, onClose]);

  if (!modalType) return null;

  const isVideo = modalType === 'video';

  const MODAL_COPY: Record<
    Exclude<InfoModalType, null | 'video'>,
    { title: string; subtitle: string; body: string[]; ctaLabel?: string; ctaHref?: string }
  > = {
    adocao: {
      title: 'Adoção responsável',
      subtitle: 'Encontre um companheiro castrado, vacinado e pronto para uma família.',
      body: [
        'Todos os animais do Refúgio da Tia Rê passam por avaliação veterinária, vermifugação, vacinação e castração antes de serem encaminhados para adoção.',
        'Nosso processo inclui uma conversa inicial por e-mail, avaliação de segurança da residência e acompanhamento nos primeiros dias de adaptação.',
      ],
      ctaLabel: 'Falar sobre adoção por e-mail',
      ctaHref: `mailto:${ORG_INFO.email}?subject=Ado%C3%A7%C3%A3o%20respons%C3%A1vel`,
    },
    voluntariado: {
      title: 'Voluntariado',
      subtitle: 'Ajude com o seu tempo, transporte ou cuidado direto no abrigo.',
      body: [
        'Você pode contribuir em mutirões de limpeza e reforma das baias em Suzano, oferecendo carona solidária para consultas veterinárias ou apoiando na divulgação das adoções.',
        'Envie um e-mail para nossa equipe informando sua disponibilidade e como prefere ajudar.',
      ],
      ctaLabel: 'Quero ser voluntário',
      ctaHref: `mailto:${ORG_INFO.email}?subject=Quero%20ser%20volunt%C3%A1rio`,
    },
    documentacao: {
      title: 'Documentação e prestação de contas',
      subtitle: `Razão social / Instituição: ${ORG_INFO.name}`,
      body: [
        `CNPJ ativo: ${ORG_INFO.cnpjFormatted} — atuação contínua em ${ORG_INFO.city} desde ${ORG_INFO.foundedYear}.`,
        `Mantemos abertos os comprovantes de clínicas veterinárias, notas fiscais de ração, vacinas e obras das baias. Para solicitar documentos ou recibos, escreva para ${ORG_INFO.email}.`,
      ],
      ctaLabel: 'Enviar comprovante',
      ctaHref: `mailto:${ORG_INFO.email}?subject=${encodeURIComponent(
        'Comprovante de doação Pix — Refúgio da Tia Rê'
      )}`,
    },
    privacidade: {
      title: 'Política de Privacidade',
      subtitle: 'Respeito aos seus dados pessoais conforme a LGPD.',
      body: [
        'Os dados informados ao gerar o Pix (nome, e-mail e CPF) são utilizados exclusivamente para identificação do doador e emissão de recibo quando solicitado.',
        `Não vendemos, não alugamos e não compartilhamos suas informações com terceiros. Para solicitar exclusão ou atualização de dados, entre em contato pelo e-mail ${ORG_INFO.email}.`,
      ],
    },
    termos: {
      title: 'Termos de Uso',
      subtitle: 'Condições para doações e navegação no site do Refúgio da Tia Rê.',
      body: [
        `As doações realizadas por Pix são voluntárias e direcionadas integralmente ao cuidado dos animais resgatados, infraestrutura e atendimento veterinário do Refúgio da Tia Rê.`,
        `Antes de confirmar qualquer transferência no aplicativo do seu banco, verifique sempre se o nome do recebedor exibido corresponde a ${ORG_INFO.receiverName}.`,
      ],
    },
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isVideo ? 'Vídeo da história do Refúgio da Tia Rê' : MODAL_COPY[modalType].title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D13]/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`relative w-full overflow-hidden rounded-lg border border-[#E6DAC0] bg-[#FBF2DA] shadow-2xl ${
          isVideo ? 'max-w-3xl' : 'max-w-xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela"
          className="absolute top-3.5 right-3.5 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#1C1814]/80 text-white transition-colors hover:bg-[#1C1814] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X className="h-5 w-5" />
        </button>

        {isVideo ? (
          <div>
            <div className="relative aspect-[16/9] w-full bg-[#1C1814]">
              <video
                src={`${HERO_VIDEO_URL}#t=0.1`}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-cover"
              >
                Seu navegador não suporta a reprodução de vídeo.
              </video>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-[#FFFEFA] px-6 py-4">
              <p className="text-xs font-medium text-[#5C5044]">
                Refúgio da Tia Rê · Regina Fava · Suzano, SP
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onDonateClick();
                }}
                className="min-h-[40px] cursor-pointer rounded-md bg-[#159947] px-5 py-2 text-xs font-bold text-white hover:bg-[#107C39]"
              >
                QUERO AJUDAR AGORA
              </button>
            </div>
          </div>
        ) : (
          <div className="p-7 sm:p-8">
            <h3 className="pr-10 font-display text-2xl font-medium text-[#1C1814]">
              {MODAL_COPY[modalType].title}
            </h3>
            <p className="mt-1.5 text-sm font-medium text-[#8B5220]">
              {MODAL_COPY[modalType].subtitle}
            </p>
            <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#5C5044]">
              {MODAL_COPY[modalType].body.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#E6DAC0] pt-5">
              {MODAL_COPY[modalType].ctaHref && MODAL_COPY[modalType].ctaLabel && (
                <a
                  href={MODAL_COPY[modalType].ctaHref}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#159947] px-5 py-2 text-sm font-semibold text-white hover:bg-[#107C39]"
                >
                  <Mail className="h-4 w-4" />
                  {MODAL_COPY[modalType].ctaLabel}
                </a>
              )}
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] cursor-pointer rounded-md border border-[#D8C5A0] bg-[#FFFEFA] px-5 py-2 text-sm font-medium text-[#1C1814] hover:border-[#8B5220]"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
