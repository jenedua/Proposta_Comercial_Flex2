import {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {toast} from 'sonner';
import {CalendarClock, ExternalLink, FileText, Link2, MessageCircle, Plus, Search} from 'lucide-react';
import {Button, buttonSizes, buttonVariants} from '../../../shared/components/ui/Button';
import {Input} from '../../../shared/components/ui/Input';
import {Badge, EmptyState, PageHeader, Panel, Skeleton} from '../../../shared/components/ui/Surface';
import {api} from '../../../shared/lib/api';
import {formatCurrency, formatDate, pluralize, todayLocalISO} from '../../../shared/lib/format';
import {
  buildWhatsAppUrl,
  publicProposalUrl,
  statusMeta,
  type ProposalStatus,
  type ProposalSummary,
} from '../../../shared/lib/proposal';
import {cn} from '../../../shared/lib/utils';

type Filter = 'all' | ProposalStatus;

const filters: {value: Filter; label: string}[] = [
  {value: 'all', label: 'Todas'},
  {value: 'draft', label: 'Rascunho'},
  {value: 'sent', label: 'Enviadas'},
  {value: 'approved', label: 'Aprovadas'},
  {value: 'rejected', label: 'Reprovadas'},
];

export default function Proposals() {
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');

  const {data: proposals = [], isLoading} = useQuery({
    queryKey: ['proposals'],
    queryFn: () => api<ProposalSummary[]>('/api/proposals'),
  });

  const {data: settings} = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{whatsapp_default_text: string}>('/api/settings'),
  });

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {all: proposals.length, draft: 0, sent: 0, approved: 0, rejected: 0};
    proposals.forEach((p) => (result[p.status] += 1));
    return result;
  }, [proposals]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return proposals.filter(
      (p) =>
        (filter === 'all' || p.status === filter) &&
        (!term ||
          p.customer_name.toLowerCase().includes(term) ||
          p.title.toLowerCase().includes(term) ||
          String(p.sequential_number).includes(term.replace('#', ''))),
    );
  }, [proposals, filter, search]);

  const sendWhatsApp = (proposal: ProposalSummary) => {
    const url = buildWhatsAppUrl(proposal, settings?.whatsapp_default_text);
    if (!url) {
      toast.error('Cliente sem telefone', {
        description: `Cadastre o WhatsApp de ${proposal.customer_name} para enviar.`,
      });
      return;
    }
    window.open(url, '_blank', 'noopener');
  };

  const copyLink = async (proposal: ProposalSummary) => {
    try {
      await navigator.clipboard.writeText(publicProposalUrl(proposal.public_link_uuid));
      toast.success('Link copiado', {description: `Proposta #${proposal.sequential_number}`});
    } catch {
      toast.error('Não foi possível copiar o link');
    }
  };

  const newProposalButton = (
    <Link to="/proposals/new" className={cn('inline-flex items-center justify-center gap-2 font-medium transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] [&_svg]:size-4', buttonVariants.primary, buttonSizes.md)}>
      <Plus /> Nova proposta
    </Link>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Comercial"
        title="Propostas"
        description="Acompanhe o que foi enviado e quem ainda precisa de retorno."
        actions={newProposalButton}
      />

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center lg:justify-between sm:px-6">
          <div
            role="tablist"
            aria-label="Filtrar por status"
            className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
          >
            {filters.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    'flex h-9 shrink-0 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium',
                    'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97]',
                    active ? 'bg-ink text-white' : 'bg-surface-raised text-ink-2 ring-1 ring-line hover:text-ink',
                  )}
                >
                  {f.label}
                  <span className={cn('num text-xs', active ? 'text-white/60' : 'text-ink-4')}>{counts[f.value]}</span>
                </button>
              );
            })}
          </div>
          <div className="lg:w-72">
            <Input
              icon={Search}
              type="search"
              placeholder="Cliente, título ou número"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar propostas"
              className="h-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-4 sm:p-6">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : proposals.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState
              icon={FileText}
              title="Nenhuma proposta ainda"
              description="Monte a primeira proposta e envie o link pelo WhatsApp."
              action={newProposalButton}
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState icon={Search} title="Nada encontrado" description="Tente outro filtro ou outra busca." />
          </div>
        ) : (
          <>
            <p className="sr-only" aria-live="polite">
              {pluralize(filtered.length, 'proposta', 'propostas')}
            </p>

            {/* Desktop: tabela */}
            <table className="hidden w-full table-fixed text-left xl:table">
              <thead>
                <tr className="border-b border-line">
                  <th className="eyebrow w-16 py-3 pl-6 pr-2">Nº</th>
                  <th className="eyebrow px-4 py-3">Cliente e título</th>
                  <th className="eyebrow w-36 px-4 py-3 text-right">Valor</th>
                  <th className="eyebrow w-32 px-4 py-3">Status</th>
                  <th className="eyebrow w-32 px-4 py-3">Follow-up</th>
                  <th className="w-[12.5rem] py-3 pl-2 pr-6">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((p) => (
                  <tr key={p.id} className="transition-colors duration-150 hover:bg-surface-raised/70">
                    <td className="py-4 pl-6 pr-2 font-medium text-ink-3">#{p.sequential_number}</td>
                    <td className="px-4 py-4">
                      <p className="truncate font-medium text-ink" title={p.customer_name}>
                        {p.customer_name}
                      </p>
                      <p className="truncate text-sm text-ink-3" title={p.title}>
                        {p.title}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-right font-semibold text-ink">{formatCurrency(p.total_value)}</td>
                    <td className="px-4 py-4">
                      <Badge tone={statusMeta[p.status].tone} dot>
                        {statusMeta[p.status].label}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <FollowUp proposal={p} />
                    </td>
                    <td className="py-4 pl-2 pr-6">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="icon-sm" onClick={() => copyLink(p)} aria-label="Copiar link" title="Copiar link">
                          <Link2 />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => window.open(`/p/${p.public_link_uuid}`, '_blank', 'noopener')}
                          aria-label="Abrir página do cliente"
                          title="Abrir página do cliente"
                        >
                          <ExternalLink />
                        </Button>
                        <Button variant="whatsapp" size="sm" onClick={() => sendWhatsApp(p)}>
                          <MessageCircle /> Enviar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile e tablet: cards */}
            <ul className="divide-y divide-line xl:hidden">
              {filtered.map((p) => (
                <li key={p.id} className="p-4 sm:px-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-3">Proposta #{p.sequential_number}</p>
                      <p className="mt-1 break-words font-semibold text-ink">{p.customer_name}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-ink-3">{p.title}</p>
                    </div>
                    <Badge tone={statusMeta[p.status].tone} dot>
                      {statusMeta[p.status].label}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-end justify-between gap-3">
                    <p className="num text-lg font-semibold text-ink">{formatCurrency(p.total_value)}</p>
                    <FollowUp proposal={p} />
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="whatsapp" className="flex-1" onClick={() => sendWhatsApp(p)}>
                      <MessageCircle /> Enviar
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => copyLink(p)} aria-label="Copiar link">
                      <Link2 />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => window.open(`/p/${p.public_link_uuid}`, '_blank', 'noopener')}
                      aria-label="Abrir página do cliente"
                    >
                      <ExternalLink />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
    </div>
  );
}

function FollowUp({proposal}: {proposal: ProposalSummary}) {
  if (!proposal.followup_date) return <span className="text-sm text-ink-4">—</span>;

  const today = todayLocalISO();
  const open = proposal.status === 'draft' || proposal.status === 'sent';
  const isToday = proposal.followup_date === today;
  const isLate = open && proposal.followup_date < today;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-sm',
        isToday && open ? 'font-medium text-warning' : isLate ? 'text-danger' : 'text-ink-3',
      )}
    >
      <CalendarClock className="size-3.5 shrink-0" />
      {isToday ? 'Hoje' : formatDate(proposal.followup_date)}
    </span>
  );
}
