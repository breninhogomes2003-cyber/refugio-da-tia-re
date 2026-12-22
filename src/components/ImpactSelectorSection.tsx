import { DONATION_TIERS, ORG_INFO } from '../data/refugioData';
import { describeCustomAmount, parseCustomAmount } from '../utils/pix';

interface ImpactSelectorSectionProps {
  selectedAmount: number | null;
  customAmountText: string;
  onSelectTier: (amount: number) => void;
  onCustomAmountChange: (raw: string) => void;
  onProceedToPix: () => void;
  onProceedAsGuest?: () => void;
  onOpenReceipts?: () => void;
  isAuthenticated?: boolean;
}

export function ImpactSelectorSection({
  selectedAmount,
  customAmountText,
  onSelectTier,
  onCustomAmountChange,
  onProceedToPix,
  onProceedAsGuest,
  onOpenReceipts,
  isAuthenticated = false,
}: ImpactSelectorSectionProps) {
  const customNumeric = parseCustomAmount(customAmountText);
  const activeAmount = customAmountText.trim()
    ? customNumeric
    : (selectedAmount ?? 0);

  const activeTier = DONATION_TIERS.find(
    (t) => t.amount === activeAmount && !customAmountText.trim()
  );

  const impactDescription =
    activeAmount > 0
      ? activeTier
        ? activeTier.impact
        : describeCustomAmount(activeAmount)
      : 'Escolha um valor acima ou digite o seu.';

  return (
    <section
      id="impacto"
      className="border-t border-[#E6DAC0] bg-[#FBF2DA] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Centered Header matching reference screenshot */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
            <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            <span>O que sua doação faz</span>
            <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl lg:text-[2.6rem] text-balance">
            Escolha um valor e veja o que ele vira
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5C5044] sm:text-base">
            Toque em um valor ou digite o seu — qualquer quantia a partir de R$ 10 ajuda.
          </p>
        </div>

        {/* 3-column grid (3x3 + R$ 1.000 spanning full row) matching reference screenshot */}
        <div className="mx-auto mt-10 max-w-[700px]">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            {DONATION_TIERS.map((tier) => {
              const isSelected =
                !customAmountText.trim() && selectedAmount === tier.amount;
              const isFullRow = tier.amount === 1000;

              return (
                <button
                  key={tier.amount}
                  type="button"
                  onClick={() => onSelectTier(tier.amount)}
                  className={`relative flex min-h-[100px] cursor-pointer flex-col items-start justify-start rounded-md border-t-[3px] px-4 py-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#159947] ${
                    isFullRow ? 'sm:col-span-3 min-h-[82px]' : ''
                  } ${
                    isSelected
                      ? 'border border-t-[3px] border-[#159947] border-t-[#E89B2D] bg-[#FFFDF7] ring-1 ring-[#159947]'
                      : 'border border-t-[3px] border-[#E5D8BE] border-t-[#E89B2D] bg-[#FFFEFA] hover:border-[#C99B58]'
                  }`}
                >
                  {tier.popular && (
                    <span className="absolute -top-2.5 right-3 whitespace-nowrap rounded-sm bg-[#F0A82E] px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase text-[#1C1814] shadow-sm">
                      Mais escolhido
                    </span>
                  )}
                  <span className="font-display text-xl font-bold tabular-nums text-[#8B5220]">
                    {tier.label}
                  </span>
                  <span className="mt-1.5 text-xs leading-snug text-[#5C5044]">
                    {tier.impact}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Centered custom amount & CTA stack */}
          <div className="mx-auto mt-8 max-w-[380px]">
            <label
              htmlFor="custom-amount-impact"
              className="block text-xs font-medium text-[#5C5044]"
            >
              <strong className="font-semibold text-[#1C1814]">Outro valor</strong>{' '}
              (mínimo R$ 10)
            </label>
            <div className="mt-1.5 flex items-center rounded-md border border-[#DFD2B6] bg-[#FFFEFA] transition-colors focus-within:border-[#159947] focus-within:ring-1 focus-within:ring-[#159947]">
              <span className="border-r border-[#EAE0C8] px-3.5 py-2.5 text-sm font-semibold text-[#5C5044]">
                R$
              </span>
              <input
                id="custom-amount-impact"
                type="text"
                inputMode="decimal"
                placeholder="Digite o valor"
                value={customAmountText}
                onChange={(e) => onCustomAmountChange(e.target.value)}
                className="h-11 w-full bg-transparent px-3 text-sm text-[#1C1814] placeholder:text-[#8A7B6A] focus:outline-none tabular-nums"
              />
            </div>

            <p
              className={`mt-3 text-center text-xs leading-relaxed ${
                activeAmount > 0 && activeAmount < 10
                  ? 'font-medium text-[#9A3412]'
                  : 'text-[#5C5044]'
              }`}
            >
              {impactDescription}
            </p>

            <button
              type="button"
              onClick={onProceedToPix}
              className="mt-4 flex h-12 w-full cursor-pointer items-center justify-center rounded-md bg-[#169C49] px-6 text-sm font-bold text-white shadow-[0_6px_16px_-6px_rgba(22,156,73,0.6)] transition-colors duration-150 hover:bg-[#117F3B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#169C49] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF2DA]"
            >
              {isAuthenticated ? 'Gerar meu Pix' : 'Entrar ou cadastrar para doar'}
            </button>

            {!isAuthenticated && onProceedAsGuest && (
              <button
                type="button"
                onClick={onProceedAsGuest}
                className="mt-2.5 flex h-11 w-full cursor-pointer items-center justify-center rounded-md border border-[#8B5220] bg-[#FFFEFA] px-5 text-xs font-bold text-[#8B5220] transition-colors hover:bg-[#8B5220] hover:text-white"
              >
                Doar sem cadastro
              </button>
            )}

            <p className="mt-3.5 text-center text-[11px] leading-relaxed text-[#5C5044]">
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
          </div>
        </div>
      </div>
    </section>
  );
}
