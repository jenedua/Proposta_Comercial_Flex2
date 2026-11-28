import {useMemo} from 'react';
import {Link} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {toast} from 'sonner';
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {ArrowUpRight, CalendarCheck2, ExternalLink, MessageCircle, Plus} from 'lucide-react';
import {Button, buttonSizes, buttonVariants} from '../../../shared/components/ui/Button';
import {EmptyState, Panel, SectionTitle, Skeleton} from '../../../shared/components/ui/Surface';
import {api, session} from '../../../shared/lib/api';
import {formatCompactCurrency, formatCurrency, formatNumber, pluralize, todayLocalISO} from '../../../shared/lib/format';
import {buildWhatsAppUrl, type ProposalSummary} from '../../../shared/lib/proposal';
import {cn} from '../../../shared/lib/utils';

type Stats = {
  totalCustomers: number;
  totalProposals: number;
  approvedProposals: number;
  pendingProposals: number;
  chartData: {month: string; total: number}[];
  followUps: ProposalSummary[];
};

const monthLabel = new Intl.DateTimeFormat('pt-BR', {month: 'short', timeZone: 'UTC'});
const longDate = new Intl.DateTimeFormat('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});

/** Os últimos 6 meses, inclusive os sem aprovação (a API só manda os que têm). */
function lastSixMonths(data: Stats['chartData']) {
  const byMonth = new Map(data.map((d) => [d.month, d.total]));
  const now = new Date();
  return Array.from({length: 6}, (_, i) => {
    const date = new Date(Date.UTC(now.getFullYear(), now.getMonth() - 5 + i, 1));
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    return {key, name: monthLabel.format(date).replace('.', ''), total: byMonth.get(key) ?? 0};
  });
}

export default function Dashboard() {
  const user = session.getUser();
  const firstName = user.name?.split(' ')[0] || 'por aqui';

  const {data: stats, isLoading} = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => api<Stats>(`/api/dashboard/stats?today=${todayLocalISO()}`),
  });

  const {data: proposals = []} = useQuery({
    queryKey: ['proposals'],
    queryFn: () => api<ProposalSummary[]>('/api/proposals'),
  });

  const {data: settings} = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{whatsapp_default_text: string}>('/api/settings'),
  });

  const money = useMemo(() => {
    const open = proposals.filter((p) => p.status === 'draft' || p.status === 'sent');
    const approved = proposals.filter((p) => p.status === 'approved');
    const rejected = proposals.filter((p) => p.status === 'rejected');
    const decided = approved.length + rejected.length;
    return {
      openValue: open.reduce((sum, p) => sum + p.total_value, 0),
      approvedValue: approved.reduce((sum, p) => sum + p.total_value, 0),
      rate: decided > 0 ? Math.round((approved.length / decided) * 100) : null,
      decided,
    };
  }, [proposals]);

  const chartData = useMemo(() => lastSixMonths(stats?.chartData ?? []), [stats]);
  const hasChartData = chartData.some((d) => d.total > 0);
  const followUps = stats?.followUps ?? [];

  const sendWhatsApp = (proposal: ProposalSummary) => {
    const url = buildWhatsAppUrl(proposal, settings?.whatsapp_default_text);
    if (!url) {
      toast.error('Cliente sem telefone', {description: `Cadastre o WhatsApp de ${proposal.customer_name} para enviar.`});
      return;
    }
    window.open(url, '_blank', 'noopener');
  };

  if (isLoading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-24 w-72" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-panel" />
          ))}
        </div>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <Skeleton className="h-[380px] rounded-panel" />
          <Skeleton className="h-[380px] rounded-panel" />
        </div>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Em aberto',
      value: formatCurrency(money.openValue),
      detail: pluralize(stats?.pendingProposals ?? 0, 'proposta aguardando', 'propostas aguardando'),
      dark: true,
    },
    {
      label: 'Aprovado',
      value: formatCurrency(money.approvedValue),
      detail: pluralize(stats?.approvedProposals ?? 0, 'proposta aprovada', 'propostas aprovadas'),
    },
    {
      label: 'Taxa de aprovação',
      value: money.rate === null ? '—' : `${money.rate}%`,
      detail: money.decided > 0 ? `de ${pluralize(money.decided, 'proposta respondida', 'propostas respondidas')}` : 'Nenhuma resposta ainda',
    },
    {
      label: 'Clientes',
      value: formatNumber(stats?.totalCustomers),
      detail: pluralize(stats?.totalProposals ?? 0, 'proposta criada', 'propostas criadas'),
    },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow first-letter:uppercase">{longDate.format(new Date())}</p>
          <h1 className="display mt-2 text-[2.25rem] sm:text-[3rem]">Olá, {firstName}</h1>
          <p className="mt-2 text-[15px] text-ink-2">
            {followUps.length > 0
              ? `Você tem ${pluralize(followUps.length, 'follow-up', 'follow-ups')} para hoje.`
              : 'Nenhum follow-up para hoje.'}
          </p>
        </div>
        <Link
          to="/proposals/new"
          className={cn(
            'inline-flex items-center justify-center gap-2 font-medium transition-[transform,background-color] duration-150 ease-out active:scale-[0.97] [&_svg]:size-4',
            buttonVariants.primary,
            buttonSizes.md,
          )}
        >
          <Plus /> Nova proposta
        </Link>
      </header>

      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4" aria-label="Resumo">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={cn(
              'min-w-0 rounded-panel border p-4 sm:p-5',
              (kpi.dark || kpi.label === 'Clientes') && 'col-span-2 sm:col-span-1',
              kpi.dark ? 'border-transparent bg-ink text-white shadow-overlay' : 'border-line bg-surface shadow-panel',
            )}
          >
            <p className={cn('text-[11px] font-semibold uppercase tracking-[0.1em]', kpi.dark ? 'text-white/55' : 'text-ink-3')}>
              {kpi.label}
            </p>
            <p
              className={cn(
                'num mt-3 break-words font-semibold leading-none tracking-[-0.03em]',
                kpi.dark ? 'text-[1.75rem]' : 'text-[1.3rem] sm:text-[1.75rem]',
              )}
            >
              {kpi.value}
            </p>
            <p className={cn('mt-2 text-[13px] leading-5 sm:text-sm', kpi.dark ? 'text-white/60' : 'text-ink-3')}>{kpi.detail}</p>
          </div>
        ))}
      </section>

      <section className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Panel className="p-5 sm:p-6">
          <SectionTitle
            eyebrow="Últimos 6 meses"
            title="Valor aprovado por mês"
            aside={
              <Link to="/proposals" className="inline-flex items-center gap-1 text-sm font-medium text-ink-3 transition-colors hover:text-ink">
                Ver propostas <ArrowUpRight className="size-4" />
              </Link>
            }
          />

          {hasChartData ? (
            <div className="mt-6 h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                {/* Dado funcional: sem animação de entrada. */}
                <BarChart data={chartData} margin={{top: 4, right: 4, left: 0, bottom: 0}}>
                  <CartesianGrid vertical={false} stroke="var(--color-line)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: 'var(--color-ink-3)', fontSize: 12}} dy={8} />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={80}
                    tick={{fill: 'var(--color-ink-3)', fontSize: 12}}
                    tickFormatter={(value: number) => formatCompactCurrency(value)}
                  />
                  <Tooltip
                    cursor={{fill: 'var(--color-surface-sunken)'}}
                    formatter={(value: number) => [formatCurrency(value), 'Aprovado']}
                    labelStyle={{color: 'var(--color-ink-3)', textTransform: 'capitalize'}}
                    contentStyle={{
                      borderRadius: 14,
                      border: '1px solid var(--color-line)',
                      background: 'var(--color-surface-raised)',
                      boxShadow: 'var(--shadow-card)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 13,
                    }}
                    isAnimationActive={false}
                  />
                  <Bar dataKey="total" fill="var(--color-ink)" radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              className="mt-6 h-[280px]"
              title="Sem aprovações nos últimos 6 meses"
              description="Quando um cliente aprovar uma proposta, o valor aparece aqui no mês da proposta."
            />
          )}
        </Panel>

        <Panel className="p-5 sm:p-6">
          <SectionTitle
            eyebrow="Hoje"
            title="Follow-ups"
            aside={
              followUps.length > 0 && (
                <span className="num rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">{followUps.length}</span>
              )
            }
          />

          {followUps.length > 0 ? (
            <ul className="mt-5 space-y-3 xl:max-h-[300px] xl:overflow-y-auto xl:overscroll-contain xl:pr-1">
              {followUps.map((p) => (
                <li key={p.id} className="rounded-card border border-line bg-surface-raised p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink-3">Proposta #{p.sequential_number}</p>
                      <p className="mt-1 break-words font-semibold text-ink">{p.customer_name}</p>
                      <p className="mt-0.5 truncate text-sm text-ink-3" title={p.title}>
                        {p.title}
                      </p>
                    </div>
                    <p className="num shrink-0 font-semibold text-ink">{formatCurrency(p.total_value)}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button variant="whatsapp" size="sm" className="flex-1" onClick={() => sendWhatsApp(p)}>
                      <MessageCircle /> Chamar no WhatsApp
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => window.open(`/p/${p.public_link_uuid}`, '_blank', 'noopener')}
                      aria-label="Abrir página do cliente"
                    >
                      <ExternalLink />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={CalendarCheck2}
              className="mt-5"
              title="Tudo em dia"
              description="Ao criar uma proposta, escolha uma data de follow-up para ela aparecer aqui."
            />
          )}
        </Panel>
      </section>
    </div>
  );
}
