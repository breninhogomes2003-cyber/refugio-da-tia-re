/**
 * Utilitários para geração de payload Pix EMVCo (BR Code) compatível com
 * o padrão do Banco Central do Brasil, além de formatação/validação de CPF e BRL.
 */

export const PIX_KEY = '9972d9dd-ab2a-44b5-82a5-ddd0834dbac2';
export const PIX_MERCHANT_NAME = 'ISABELLY VITORIA';
export const PIX_MERCHANT_CITY = 'SUZANO';

function formatEmvField(id: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${id}${length}${value}`;
}

/**
 * Calcula checksum CRC16-CCITT (polinômio 0x1021, valor inicial 0xFFFF)
 * exigido pelo campo 63 do BR Code do Banco Central.
 */
function calculateCrc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function sanitizeTxId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return (cleaned || 'REFUGIOTIARE').slice(0, 25);
}

function normalizeAscii(text: string, maxLength: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .trim()
    .toUpperCase()
    .slice(0, maxLength);
}

export interface PixPayloadOptions {
  amount: number;
  txId?: string;
}

export function generatePixPayload({ amount, txId }: PixPayloadOptions): string {
  const safeAmount = Math.max(10, Number.isFinite(amount) ? amount : 50);
  const amountStr = safeAmount.toFixed(2);

  const gui = formatEmvField('00', 'br.gov.bcb.pix');
  const key = formatEmvField('01', PIX_KEY);
  const merchantAccount = formatEmvField('26', `${gui}${key}`);

  const additionalDataField = formatEmvField(
    '05',
    sanitizeTxId(txId || `TIARE${Math.floor(Date.now() / 1000).toString().slice(-8)}`)
  );

  const payloadWithoutCrc =
    formatEmvField('00', '01') +
    merchantAccount +
    formatEmvField('52', '0000') +
    formatEmvField('53', '986') +
    formatEmvField('54', amountStr) +
    formatEmvField('58', 'BR') +
    formatEmvField('59', normalizeAscii(PIX_MERCHANT_NAME, 25)) +
    formatEmvField('60', normalizeAscii(PIX_MERCHANT_CITY, 15)) +
    formatEmvField('62', additionalDataField) +
    '6304';

  const crc = calculateCrc16(payloadWithoutCrc);
  return `${payloadWithoutCrc}${crc}`;
}

export function formatBRL(value: number, showDecimals = false): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(value);
}

export function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

export function isValidCpf(cpf: string): boolean {
  const digits = cpf.replace(/\D/g, '');
  if (digits.length !== 11) return false;
  if (/^(\d)\1+$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number(digits[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  return remainder === Number(digits[10]);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function parseCustomAmount(raw: string): number {
  const cleaned = raw.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function describeCustomAmount(amount: number): string {
  if (amount < 10) return 'Valor mínimo para doação via Pix é R$ 10.';
  if (amount < 20) return 'Ajuda direta na compra de ração e água potável do abrigo.';
  if (amount < 30) return '1 dia de alimentação completa para um resgatado.';
  if (amount < 50) return 'Tigelas, coleira ou itens básicos de higiene.';
  if (amount < 100) return 'Ração e remédios para 2 animais.';
  if (amount < 150) return 'Vermífugos de 2 animais.';
  if (amount < 200) return 'Consulta veterinária e exames iniciais.';
  if (amount < 300) return 'Vacinas para 4 animais.';
  if (amount < 400) return 'Castração completa e medicação pós-operatória.';
  if (amount < 500) return 'Tratamento veterinário de 2 animais.';
  if (amount < 1000) return 'Resgate, transporte e internação de emergência.';
  return 'Cirurgia complexa ou um mês de ração para o abrigo.';
}
