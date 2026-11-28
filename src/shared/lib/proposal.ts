import {formatCurrency} from './format';

export type ProposalStatus = 'draft' | 'sent' | 'approved' | 'rejected';

export type ProposalSummary = {
  id: number;
  sequential_number: number;
  title: string;
  total_value: number;
  status: ProposalStatus;
  proposal_date: string | null;
  followup_date: string | null;
  public_link_uuid: string;
  customer_name: string;
  customer_phone: string | null;
};

export const statusMeta: Record<
  ProposalStatus,
  {label: string; tone: 'neutral' | 'info' | 'success' | 'danger'}
> = {
  draft: {label: 'Rascunho', tone: 'neutral'},
  sent: {label: 'Enviada', tone: 'info'},
  approved: {label: 'Aprovada', tone: 'success'},
  rejected: {label: 'Reprovada', tone: 'danger'},
};

export const DEFAULT_WHATSAPP_TEXT =
  'Olá #CLIENTE#, segue o link da proposta #PROPOSTA# no valor de #VALOR#: #LINK#';

export const publicProposalUrl = (uuid: string) => `${window.location.origin}/p/${uuid}`;

/** Substitui as variáveis do texto padrão do WhatsApp. */
export function fillWhatsAppTemplate(
  template: string | null | undefined,
  data: {customer: string; number: number | string; value: number; link: string},
) {
  return (template || DEFAULT_WHATSAPP_TEXT)
    .replace(/#CLIENTE#/g, data.customer)
    .replace(/#PROPOSTA#/g, `#${data.number}`)
    .replace(/#VALOR#/g, formatCurrency(data.value))
    .replace(/#LINK#/g, data.link);
}

/** URL do wa.me, ou null se o cliente não tem telefone. */
export function buildWhatsAppUrl(proposal: ProposalSummary, template?: string | null) {
  const digits = (proposal.customer_phone || '').replace(/\D/g, '');
  if (!digits) return null;
  const phone = digits.length <= 11 ? `55${digits}` : digits;
  const text = fillWhatsAppTemplate(template, {
    customer: proposal.customer_name,
    number: proposal.sequential_number,
    value: proposal.total_value,
    link: publicProposalUrl(proposal.public_link_uuid),
  });
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Máscara (11) 99999-9999 enquanto digita. */
export function formatPhoneInput(raw: string) {
  let value = raw.replace(/\D/g, '').slice(0, 11);
  if (value.length > 10) value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
  else if (value.length > 6) value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
  else if (value.length > 2) value = value.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
  return value;
}
