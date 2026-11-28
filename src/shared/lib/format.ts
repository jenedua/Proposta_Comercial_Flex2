const currency = new Intl.NumberFormat('pt-BR', {style: 'currency', currency: 'BRL'});
const compactCurrency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const number = new Intl.NumberFormat('pt-BR');
const date = new Intl.DateTimeFormat('pt-BR', {timeZone: 'UTC'});
const plural = new Intl.PluralRules('pt-BR');

export const formatCurrency = (value: number | null | undefined) => currency.format(Number(value) || 0);
export const formatCompactCurrency = (value: number) => compactCurrency.format(Number(value) || 0);
export const formatNumber = (value: number | null | undefined) => number.format(Number(value) || 0);

/** Datas "YYYY-MM-DD" vindas da API são só dia: formata em UTC para não voltar um dia no Brasil. */
export const formatDate = (value: string | null | undefined) => (value ? date.format(new Date(value)) : '—');

/** pluralize(1, 'cliente', 'clientes') → "1 cliente" */
export const pluralize = (count: number, one: string, other: string) =>
  `${formatNumber(count)} ${plural.select(count) === 'one' ? one : other}`;

/** Data de hoje no fuso local, no formato do <input type="date">. */
export const todayLocalISO = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};
