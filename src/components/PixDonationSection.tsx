import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Copy,
  ArrowLeft,
  AlertCircle,
  Mail,
} from 'lucide-react';
import { DONATION_TIERS, ORG_INFO } from '../data/refugioData';
import type { AuthUser } from '../types/auth';
import {
  describeCustomAmount,
  formatBRL,
  formatCpf,
  generatePixPayload,
  isValidCpf,
  isValidEmail,
  parseCustomAmount,
} from '../utils/pix';

interface PixDonationSectionProps {
  selectedAmount: number | null;
  customAmountText: string;
  onSelectTier: (amount: number) => void;
  onCustomAmountChange: (raw: string) => void;
  shouldAutoFocusDonor?: number;
  shouldAutoFocusGuest?: number;
  onOpenReceipts?: () => void;
  authUser: AuthUser | null;
  authToken: string | null;
  onRequireAuth: (reason?: string) => void;
  onSessionExpired: () => void;
}

interface GeneratedPixState {
  amount: number;
  payload: string;
  qrDataUrl: string;
  donorName: string;
  donorEmail: string;
  donorCpf: string;
  txId: string;
  guestConfirmToken?: string;
}

type CheckoutStep = 'amount' | 'donor' | 'qr' | 'thanks';

export function PixDonationSection({
  selectedAmount,
  customAmountText,
  onSelectTier,
  onCustomAmountChange,
  shouldAutoFocusDonor = 0,
  shouldAutoFocusGuest = 0,
  onOpenReceipts,
  authUser,
  authToken,
  onRequireAuth,
  onSessionExpired,
}: PixDonationSectionProps) {
  const [step, setStep] = useState<CheckoutStep>('amount');
  const [isGuestFlow, setIsGuestFlow] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorCpf, setDonorCpf] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [amountError, setAmountError] = useState<string | null>(null);
  const [generatedPix, setGeneratedPix] = useState<GeneratedPixState | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCnpj, setCopiedCnpj] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const customNumeric = parseCustomAmount(customAmountText);
  const activeAmount = customAmountText.trim()
    ? customNumeric
    : (selectedAmount ?? 0);

  const activeTier = DONATION_TIERS.find(
    (t) => t.amount === activeAmount && !customAmountText.trim()
  );

  const helperLine =
    activeAmount > 0
      ? activeTier
        ? activeTier.impact
        : describeCustomAmount(activeAmount)
      : 'Escolha um valor acima ou digite o seu.';

  useEffect(() => {
    if (authUser) {
      setIsGuestFlow(false);
      setDonorName((prev) => (prev.trim() ? prev : authUser.name));
      setDonorEmail((prev) => (prev.trim() ? prev : authUser.email));
    } else if (!isGuestFlow) {
      setGeneratedPix(null);
      setStep('amount');
    }
  }, [authUser, isGuestFlow]);

  useEffect(() => {
    if (shouldAutoFocusDonor > 0) {
      if (!authUser) {
        setStep('amount');
        onRequireAuth(
          'Entre ou crie sua conta para salvar seu histórico — ou escolha doar sem cadastro abaixo.'
        );
        return;
      }
      setIsGuestFlow(false);
      setGeneratedPix(null);
      setStep(activeAmount >= 10 ? 'donor' : 'amount');
      window.setTimeout(() => {
        const input = document.getElementById('donor-name-input');
        if (input) input.focus({ preventScroll: true });
      }, 150);
    }
  }, [shouldAutoFocusDonor, activeAmount, authUser, onRequireAuth]);

  useEffect(() => {
    if (shouldAutoFocusGuest > 0) {
      setIsGuestFlow(true);
      setFormError(null);
      setAmountError(null);
      setGeneratedPix(null);
      setStep(activeAmount >= 10 ? 'donor' : 'amount');
      if (activeAmount < 10) {
        setAmountError('Escolha um valor ou digite pelo menos R$ 10 para continuar.');
      } else {
        window.setTimeout(() => {
          const input = document.getElementById('donor-name-input');
          if (input) input.focus({ preventScroll: true });
        }, 150);
      }
    }
  }, [shouldAutoFocusGuest, activeAmount]);

  const handleCopy = async (text: string, type: 'code' | 'cnpj') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2600);
    } else {
      setCopiedCnpj(true);
      setTimeout(() => setCopiedCnpj(false), 2600);
    }
  };

  const handleProceedToDonor = () => {
    setAmountError(null);
    if (activeAmount < 10) {
      setAmountError('Escolha um valor ou digite pelo menos R$ 10 para continuar.');
      return;
    }
    if (!authUser || !authToken) {
      onRequireAuth(
        'Entre ou crie sua conta para salvar seu histórico — ou escolha doar sem cadastro abaixo.'
      );
      return;
    }
    setIsGuestFlow(false);
    setFormError(null);
    setDonorName((prev) => (prev.trim() ? prev : authUser.name));
    setDonorEmail((prev) => (prev.trim() ? prev : authUser.email));
    setStep('donor');
    window.setTimeout(() => {
      const input = document.getElementById('donor-name-input');
      if (input) input.focus({ preventScroll: true });
    }, 50);
  };

  const handleProceedAsGuest = () => {
    setAmountError(null);
    if (activeAmount < 10) {
      setAmountError('Escolha um valor ou digite pelo menos R$ 10 para continuar.');
      return;
    }
    setIsGuestFlow(true);
    setFormError(null);
    setStep('donor');
    window.setTimeout(() => {
      const input = document.getElementById('donor-name-input');
      if (input) input.focus({ preventScroll: true });
    }, 50);
  };

  const handleGeneratePix = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const usingAuth = Boolean(authUser && authToken);
    if (!usingAuth && !isGuestFlow) {
      onRequireAuth(
        'Entre na sua conta ou clique em “Doar sem criar cadastro ou login” para continuar.'
      );
      return;
    }

    if (activeAmount < 10) {
      setFormError('Valor mínimo de R$ 10.');
      return;
    }
    if (donorName.trim().length < 3) {
      setFormError('Informe seu nome completo.');
      return;
    }
    if (!isValidEmail(donorEmail)) {
      setFormError('Informe um e-mail válido.');
      return;
    }

    const hasSavedCpf = Boolean(usingAuth && authUser?.cpfMasked);
    const trimmedCpf = donorCpf.trim();
    if ((!hasSavedCpf && !isValidCpf(trimmedCpf)) || (trimmedCpf && !isValidCpf(trimmedCpf))) {
      setFormError('Informe um CPF válido (11 dígitos).');
      return;
    }

    setIsGenerating(true);
    try {
      const txId = `TIARE${Date.now().toString().slice(-8)}`;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (usingAuth && authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/donations', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          amount: activeAmount,
          txId,
          donorName: donorName.trim(),
          donorEmail: donorEmail.trim(),
          donorCpf: trimmedCpf,
        }),
      });

      if (res.status === 401 && usingAuth) {
        onSessionExpired();
        return;
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error || 'Não foi possível registrar o Pix. Tente novamente.');
        return;
      }

      const payload = generatePixPayload({ amount: activeAmount, txId });
      const qrDataUrl = await QRCode.toDataURL(payload, {
        width: 280,
        margin: 2,
        color: {
          dark: '#1C1814',
          light: '#FFFFFF',
        },
        errorCorrectionLevel: 'M',
      });

      setGeneratedPix({
        amount: activeAmount,
        payload,
        qrDataUrl,
        donorName: donorName.trim(),
        donorEmail: donorEmail.trim(),
        donorCpf: trimmedCpf || authUser?.cpfMasked || '',
        txId,
        guestConfirmToken:
          typeof data?.confirmToken === 'string' ? data.confirmToken : undefined,
      });
      setStep('qr');
    } catch {
      setFormError('Não foi possível gerar o QR Code agora. Tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmDonation = async () => {
    if (!generatedPix) {
      setStep('thanks');
      return;
    }
    const headers: Record<string, string> = {};
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    } else if (generatedPix.guestConfirmToken) {
      headers['X-Donation-Token'] = generatedPix.guestConfirmToken;
    } else {
      setStep('thanks');
      return;
    }

    setIsConfirming(true);
    try {
      const res = await fetch(
        `/api/donations/${encodeURIComponent(generatedPix.txId)}/confirm`,
        {
          method: 'PATCH',
          headers,
        }
      );
      if (res.status === 401 && authToken) {
        onSessionExpired();
        return;
      }
    } catch {
      // Proceed to thank-you screen even if confirmation ping fails temporarily
    } finally {
      setIsConfirming(false);
    }
    setStep('thanks');
  };

  return (
    <section
      id="doar"
      className="scroll-mt-16 bg-[#265833] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Centered Header over Deep Forest Green */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#F0B446]">
            <span className="h-px w-8 bg-[#F0B446]/60" aria-hidden="true" />
            <span>Pix na hora</span>
            <span className="h-px w-8 bg-[#F0B446]/60" aria-hidden="true" />
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem] text-balance">
            Doe agora, direto do app do seu banco
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
            Escolha o valor, gere o seu Pix e pague com o QR Code ou o “copia e cola”.
          </p>
        </div>

        {/* Single Centered Cream Checkout Card */}
        <div className="mx-auto mt-10 max-w-[500px] rounded-xl bg-[#FAF1DC] p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.4)] sm:p-8">
          {step === 'amount' && (
            <>
              <p className="text-center text-[11px] font-bold tracking-[0.12em] uppercase text-[#5C5044]">
                Escolha um valor
              </p>

              {/* 2-column × 5-row grid matching reference screenshot */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                {DONATION_TIERS.map((tier) => {
                  const isSelected =
                    !customAmountText.trim() && selectedAmount === tier.amount;
                  return (
                    <button
                      key={tier.amount}
                      type="button"
                      onClick={() => {
                        onSelectTier(tier.amount);
                        setAmountError(null);
                      }}
                      className={`relative flex min-h-[88px] cursor-pointer flex-col items-start justify-start rounded-lg border-t-[3px] px-3.5 py-3 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] ${
                        isSelected
                          ? 'border border-t-[3px] border-[#159947] border-t-[#E89B2D] bg-[#FFFDF7] ring-1 ring-[#159947]'
                          : 'border border-t-[3px] border-[#E6DAC0] border-t-[#E89B2D] bg-white hover:border-[#C99B58]'
                      }`}
                    >
                      {tier.popular && (
                        <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm bg-[#F0A82E] px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase text-[#1C1814] shadow-sm">
                          Mais escolhido
                        </span>
                      )}
                      <span className="font-display text-lg font-bold tabular-nums text-[#8B5220] sm:text-[1.2rem]">
                        {tier.label}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-[#5C5044] sm:text-xs">
                        {tier.impact}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Custom amount input */}
              <div className="mt-5">
                <label
                  htmlFor="custom-amount-pix"
                  className="block text-xs font-medium text-[#5C5044]"
                >
                  <strong className="font-semibold text-[#1C1814]">Outro valor</strong>{' '}
                  (mínimo R$ 10)
                </label>
                <div className="mt-1.5 flex items-center rounded-md border border-[#DFD2B6] bg-white transition-colors focus-within:border-[#159947] focus-within:ring-1 focus-within:ring-[#159947]">
                  <span className="border-r border-[#EAE0C8] px-3 py-2.5 text-sm font-semibold text-[#5C5044]">
                    R$
                  </span>
                  <input
                    id="custom-amount-pix"
                    type="text"
                    inputMode="decimal"
                    placeholder="Digite o valor"
                    value={customAmountText}
                    onChange={(e) => {
                      onCustomAmountChange(e.target.value);
                      setAmountError(null);
                    }}
                    className="h-11 w-full bg-transparent px-3 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              {/* Dynamic impact summary centered */}
              <p
                className={`mt-3.5 text-center text-xs leading-relaxed ${
                  amountError || (activeAmount > 0 && activeAmount < 10)
                    ? 'font-medium text-[#9A3412]'
                    : 'text-[#5C5044]'
                }`}
              >
                {amountError || helperLine}
              </p>

              {/* Full-width vibrant emerald button */}
              <button
                type="button"
                onClick={handleProceedToDonor}
                className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#169C49] px-6 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.6)] transition-colors duration-150 hover:bg-[#117F3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169C49] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF1DC]"
              >
                {authUser ? 'Gerar meu Pix' : 'Entrar ou cadastrar para doar'}
              </button>

              {!authUser && (
                <>
                  <button
                    type="button"
                    onClick={handleProceedAsGuest}
                    className="mt-2.5 flex h-11 w-full cursor-pointer items-center justify-center rounded-md border border-[#8B5220] bg-white px-5 text-xs font-bold text-[#8B5220] transition-colors hover:bg-[#8B5220] hover:text-white"
                  >
                    Doar sem cadastro
                  </button>
                  <p className="mt-2 text-center text-[11px] leading-relaxed text-[#5C5044]">
                    Você pode criar uma conta ou doar direto sem cadastro nem login.
                  </p>
                </>
              )}
            </>
          )}

          {step === 'donor' && (
            <form onSubmit={handleGeneratePix} noValidate className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E6DAC0] pb-3.5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5044]">
                    Valor da doação
                  </p>
                  <p className="font-display text-2xl font-bold tabular-nums text-[#8B5220]">
                    {formatBRL(activeAmount, true)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('amount')}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#5C5044] hover:text-[#1C1814]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Trocar valor
                </button>
              </div>

              {!authUser && isGuestFlow && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E2D6BC] bg-[#FFFDF7] px-3 py-2 text-[11px] text-[#5C5044]">
                  <span>Doando sem cadastro</span>
                  <button
                    type="button"
                    onClick={() =>
                      onRequireAuth(
                        'Entre ou crie sua conta para vincular esta doação ao seu usuário.'
                      )
                    }
                    className="cursor-pointer font-bold text-[#8B5220] underline underline-offset-2 hover:text-[#6E3F16]"
                  >
                    Entrar na minha conta
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="donor-name-input"
                  className="block text-xs font-semibold text-[#1C1814]"
                >
                  Nome completo
                </label>
                <input
                  id="donor-name-input"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Ex.: Maria Oliveira"
                  value={donorName}
                  onChange={(e) => {
                    setDonorName(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
                />
              </div>

              <div>
                <label
                  htmlFor="donor-email-input"
                  className="block text-xs font-semibold text-[#1C1814]"
                >
                  E-mail
                </label>
                <input
                  id="donor-email-input"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="voce@exemplo.com.br"
                  value={donorEmail}
                  onChange={(e) => {
                    setDonorEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
                />
              </div>

              <div>
                <label
                  htmlFor="donor-cpf-input"
                  className="block text-xs font-semibold text-[#1C1814]"
                >
                  {authUser?.cpfMasked
                    ? `CPF (cadastrado: ${authUser.cpfMasked})`
                    : 'CPF'}
                </label>
                <input
                  id="donor-cpf-input"
                  type="text"
                  inputMode="numeric"
                  required={!authUser?.cpfMasked}
                  placeholder={
                    authUser?.cpfMasked
                      ? 'Opcional — já salvo no cadastro'
                      : '000.000.000-00'
                  }
                  value={donorCpf}
                  onChange={(e) => {
                    setDonorCpf(formatCpf(e.target.value));
                    if (formError) setFormError(null);
                  }}
                  className="mt-1 h-11 w-full rounded-md border border-[#DFD2B6] bg-white px-3.5 font-mono text-sm tabular-nums text-[#1C1814] placeholder:font-sans placeholder:text-[#8A7B6A] focus:border-[#159947] focus:outline-none focus:ring-1 focus:ring-[#159947]"
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-[#9A3412]/30 bg-[#9A3412]/[0.08] px-3 py-2.5 text-xs leading-relaxed text-[#7C2D12]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isGenerating}
                className="flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#169C49] px-6 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.6)] transition-colors hover:bg-[#117F3B] disabled:opacity-60"
              >
                {isGenerating ? 'Gerando QR Code...' : 'Confirmar e gerar QR Code Pix'}
              </button>
            </form>
          )}

          {step === 'qr' && generatedPix && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#E6DAC0] pb-3">
                <div>
                  <p className="text-xs font-semibold text-[#159947]">
                    Pix gerado na hora
                  </p>
                  <p className="font-display text-2xl font-bold tabular-nums text-[#8B5220]">
                    {formatBRL(generatedPix.amount, true)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setGeneratedPix(null);
                    setStep('amount');
                  }}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#5C5044] hover:text-[#1C1814]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Novo valor
                </button>
              </div>

              <div className="flex flex-col items-center rounded-lg border border-[#E6DAC0] bg-white p-4">
                <img
                  src={generatedPix.qrDataUrl}
                  alt={`QR Code Pix no valor de ${formatBRL(generatedPix.amount, true)} para Refúgio da Tia Rê`}
                  className="h-52 w-52 object-contain"
                />
                <p className="mt-2 text-center text-xs text-[#5C5044]">
                  Escaneie no app do seu banco · {generatedPix.donorName}
                </p>
              </div>

              <div>
                <label
                  htmlFor="pix-copia-cola"
                  className="block text-xs font-semibold text-[#1C1814]"
                >
                  Pix Copia e Cola
                </label>
                <div className="mt-1.5 flex items-stretch gap-2">
                  <input
                    id="pix-copia-cola"
                    type="text"
                    readOnly
                    value={generatedPix.payload}
                    onFocus={(e) => e.currentTarget.select()}
                    className="h-11 min-w-0 flex-1 rounded-md border border-[#DFD2B6] bg-white px-3 font-mono text-xs text-[#1C1814]"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(generatedPix.payload, 'code')}
                    className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-md bg-[#169C49] px-4 text-xs font-bold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#117F3B]"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="h-4 w-4" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Enviar comprovante button opening email client to contato@tiarebrasil.com.br */}
              <a
                href={`mailto:${ORG_INFO.email}?subject=${encodeURIComponent(
                  `Comprovante de doação Pix — ${formatBRL(generatedPix.amount, true)}`
                )}&body=${encodeURIComponent(
                  `Olá!\n\nSegue em anexo o comprovante da minha doação via Pix para o Refúgio da Tia Rê.\n\nDoador(a): ${generatedPix.donorName}\nValor: ${formatBRL(generatedPix.amount, true)}\nID do Pix: ${generatedPix.txId}\n\nObrigado(a)!`
                )}`}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#8B5220] bg-white px-4 text-xs font-bold text-[#8B5220] transition-colors duration-150 hover:bg-[#8B5220] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5220]"
              >
                <Mail className="h-4 w-4 shrink-0" />
                <span>Enviar comprovante</span>
              </a>

              {/* Self-confirmation prompt since there is no live bank webhook */}
              <div className="rounded-lg border border-[#D8C5A0] bg-[#FFFDF7] p-4 text-center">
                <p className="text-xs font-medium text-[#5C5044]">
                  Já concluiu o pagamento no app do seu banco?
                </p>
                <button
                  type="button"
                  disabled={isConfirming}
                  onClick={() => void handleConfirmDonation()}
                  className="mt-2.5 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#169C49] px-4 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.55)] transition-colors duration-150 hover:bg-[#117F3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169C49] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF7] disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{isConfirming ? 'Registrando...' : 'Já fiz a doação'}</span>
                </button>
              </div>
            </div>
          )}

          {step === 'thanks' && generatedPix && (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#169C49]/15 text-[#159947]">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>

              <div>
                <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-[#159947]">
                  Obrigado por ajudar
                </p>
                <h3 className="mt-1.5 font-display text-2xl font-bold leading-snug text-[#1C1814] sm:text-[1.7rem] text-balance">
                  Muito obrigado, {generatedPix.donorName.split(' ')[0]}!
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5C5044]">
                  Você acabou de apoiar uma causa muito importante. Cada gesto ajuda a alimentar, tratar e proteger os 160 animais resgatados do Refúgio da Tia Rê.
                </p>
              </div>

              <div className="rounded-lg border border-[#E2D6BC] bg-white px-4 py-3.5 text-left">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs text-[#5C5044]">Valor informado</span>
                  <span className="font-display text-lg font-bold tabular-nums text-[#8B5220]">
                    {formatBRL(generatedPix.amount, true)}
                  </span>
                </div>
                <p className="mt-1.5 border-t border-[#EEE4CF] pt-2 text-xs leading-relaxed text-[#5C5044]">
                  {DONATION_TIERS.find((t) => t.amount === generatedPix.amount)?.impact ??
                    describeCustomAmount(generatedPix.amount)}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`mailto:${ORG_INFO.email}?subject=${encodeURIComponent(
                    `Comprovante de doação Pix — ${formatBRL(generatedPix.amount, true)}`
                  )}&body=${encodeURIComponent(
                    `Olá!\n\nSegue em anexo o comprovante da minha doação via Pix para o Refúgio da Tia Rê.\n\nDoador(a): ${generatedPix.donorName}\nValor: ${formatBRL(generatedPix.amount, true)}\nID do Pix: ${generatedPix.txId}\n\nObrigado(a)!`
                  )}`}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#169C49] px-4 text-xs font-bold text-white transition-colors duration-150 hover:bg-[#117F3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169C49]"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Enviar comprovante</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setGeneratedPix(null);
                    setStep('amount');
                  }}
                  className="flex h-10 w-full cursor-pointer items-center justify-center rounded-md border border-[#D8C5A0] bg-white px-4 text-xs font-semibold text-[#5C5044] transition-colors hover:border-[#8B5220] hover:text-[#1C1814]"
                >
                  Fazer outra doação
                </button>
              </div>

              <p className="text-[11px] leading-relaxed text-[#5C5044]">
                A conferência bancária é feita manualmente pelo comprovante enviado por e-mail ou pelo extrato do recebedor.
              </p>
            </div>
          )}

          {/* Receiver Verification Box matching reference screenshot */}
          <div className="mt-5 overflow-hidden rounded-md border border-[#E2D6BC] bg-[#F4EAD2]/70">
            <div className="flex items-center justify-between gap-4 border-b border-[#E2D6BC] px-3.5 py-2.5 text-xs">
              <span className="shrink-0 text-[#5C5044]">Recebedor</span>
              <span className="font-bold text-[#1C1814]">
                {ORG_INFO.receiverName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <span className="shrink-0 text-[#5C5044]">Chave aleatória</span>
              <span className="inline-flex min-w-0 items-center gap-2">
                <span className="truncate font-mono text-[11px] font-bold text-[#1C1814]" title={ORG_INFO.pixKey}>
                  {ORG_INFO.pixKey}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(ORG_INFO.pixKey, 'cnpj')}
                  aria-label="Copiar chave aleatória Pix"
                  className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded border border-[#D8C5A0] bg-white text-[#5C5044] hover:border-[#159947] hover:text-[#159947]"
                >
                  {copiedCnpj ? (
                    <Check className="h-3 w-3 text-[#159947]" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </button>
              </span>
            </div>
          </div>

          {/* Supporter maintenance & transfer notice */}
          <p className="mt-4 rounded-md border border-[#E2D6BC] bg-white/80 px-3.5 py-2.5 text-center text-[11px] leading-relaxed text-[#5C5044]">
            Site mantido por apoiadores. Pix recebido por{' '}
            <strong className="font-semibold text-[#1C1814]">
              {ORG_INFO.receiverName} (CPF)
            </strong>
            , repassado integralmente ao refúgio todo dia 05 —{' '}
            {onOpenReceipts ? (
              <button
                type="button"
                onClick={onOpenReceipts}
                className="cursor-pointer font-semibold text-[#8B5220] underline underline-offset-2 transition-colors hover:text-[#6E3F16]"
              >
                comprovantes publicados aqui
              </button>
            ) : (
              <a
                href="#transparencia"
                className="font-semibold text-[#8B5220] underline underline-offset-2 transition-colors hover:text-[#6E3F16]"
              >
                comprovantes publicados aqui
              </a>
            )}
            .
          </p>

          {/* Numbered Steps with amber square badges matching reference screenshot */}
          <ol className="mt-5 space-y-2.5 text-xs leading-relaxed text-[#5C5044]">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#F0A82E] text-[11px] font-bold text-[#1C1814]">
                1
              </span>
              <span>Escolha o valor e informe nome, e-mail e CPF.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] bg-[#F0A82E] text-[11px] font-bold text-[#1C1814]">
                2
              </span>
              <span>
                Pague o QR Code ou o “copia e cola” no app do seu banco.{' '}
                <strong className="font-bold text-[#1C1814]">
                  Confira o recebedor.
                </strong>
              </span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
