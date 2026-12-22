import {
  MONTHLY_COSTS,
  ORG_INFO,
  TOTAL_MONTHLY_COST,
} from '../data/refugioData';
import { formatBRL } from '../utils/pix';

export function TransparencySection() {
  return (
    <section
      id="transparencia"
      className="scroll-mt-16 border-t border-[#E6DAC0] bg-[#FCF5E6] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Centered Header matching reference screenshot */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-3 text-[11px] font-bold tracking-[0.16em] uppercase text-[#8B5220]">
            <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
            <span>Transparência</span>
            <span className="h-px w-8 bg-[#C8A47A]" aria-hidden="true" />
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#1C1814] sm:text-4xl lg:text-[2.6rem] text-balance">
            Para onde vai cada real
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#5C5044] sm:text-base">
            Manter 160 animais custa isto por mês. É para cá que as doações vão.
          </p>
        </div>

        {/* Single Centered Minimalist Cost Card */}
        <div className="mx-auto mt-10 max-w-[660px] rounded-xl border border-[#E5D8BE] bg-[#FFFEFA] p-2.5 shadow-[0_12px_32px_-20px_rgba(43,29,19,0.18)] sm:p-3">
          <table className="w-full border-collapse text-left">
            <tbody className="divide-y divide-[#E7DAC1]">
              {MONTHLY_COSTS.map((item, idx) => (
                <tr
                  key={item.category}
                  className={idx % 2 === 0 ? 'bg-[#FBF3E2]' : 'bg-[#FFFEFA]'}
                >
                  <td className="px-4 py-4 text-sm font-normal text-[#2B241E] sm:px-5">
                    {item.category}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-right font-display text-base font-semibold tabular-nums text-[#1C1814] sm:px-5">
                    {formatBRL(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#E7DAC1] bg-[#FFFEFA]">
                <th
                  scope="row"
                  className="px-4 py-4 text-sm font-bold text-[#1C1814] sm:px-5"
                >
                  Total necessário por mês
                </th>
                <td className="whitespace-nowrap px-4 py-4 text-right font-display text-lg font-bold tabular-nums text-[#8B5220] sm:px-5 sm:text-xl">
                  {formatBRL(TOTAL_MONTHLY_COST)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Centered contact note below card */}
        <p className="mt-7 text-center text-sm text-[#5C5044]">
          Dúvidas sobre os custos?{' '}
          <a
            href={`mailto:${ORG_INFO.email}?subject=D%C3%BAvida%20sobre%20os%20custos%20mensais`}
            className="font-medium text-[#8B5220] underline underline-offset-4 transition-colors hover:text-[#6E3F16]"
          >
            Fale pelo e-mail
          </a>{' '}
          — respondemos qualquer uma.
        </p>
      </div>
    </section>
  );
}
