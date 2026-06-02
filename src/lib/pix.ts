// PIX BR Code (EMV) generator
function crc16(payload: string): string {
  let crc = 0xFFFF;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xFFFF;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

const field = (id: string, value: string) =>
  id + value.length.toString().padStart(2, '0') + value;

const stripAccents = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9 ]/g, '').slice(0, 25);

export interface PixPayloadInput {
  pixKey: string;
  merchantName: string;
  merchantCity: string;
  amount?: number;
  txid?: string;
  description?: string;
}

export function generatePixPayload({
  pixKey, merchantName, merchantCity, amount, txid = '***', description,
}: PixPayloadInput): string {
  const gui = field('00', 'br.gov.bcb.pix');
  const key = field('01', pixKey.trim());
  const desc = description ? field('02', description.slice(0, 40)) : '';
  const merchantAcc = field('26', gui + key + desc);
  const amountStr = amount && amount > 0 ? field('54', amount.toFixed(2)) : '';
  const addData = field('62', field('05', (txid || '***').slice(0, 25)));

  const partial =
    field('00', '01') +
    field('01', '12') +
    merchantAcc +
    field('52', '0000') +
    field('53', '986') +
    amountStr +
    field('58', 'BR') +
    field('59', stripAccents(merchantName) || 'LOJA') +
    field('60', stripAccents(merchantCity) || 'BRASIL') +
    addData +
    '6304';

  return partial + crc16(partial);
}
