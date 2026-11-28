import {useState, type CSSProperties} from 'react';
import {useParams} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {CalendarDays, Check, CheckCircle2, FileX2, X, XCircle} from 'lucide-react';
import {Button} from '../../../shared/components/ui/Button';
import {ConfirmDialog} from '../../../shared/components/ui/Dialog';
import {Skeleton} from '../../../shared/components/ui/Surface';
import AuthBrand from '../../auth/components/AuthBrand';
import {api} from '../../../shared/lib/api';
import {formatCurrency, formatDate, formatNumber, pluralize} from '../../../shared/lib/format';
import type {ProposalStatus} from '../../../shared/lib/proposal';
import {cn} from '../../../shared/lib/utils';

type PublicItem = {id: number; description: string; quantity: number; unit_price: number; total_price: number};
type PublicProposalData = {
  sequential_number: number;
  title: string;
  total_value: number;
  status: ProposalStatus;
  proposal_date: string | null;
  notes: string | null;
  customer_name: string;
  company_name: string;
  items: PublicItem[];
};

type Answer = 'approved' | 'rejected';

/** Atraso da cascata de entrada (só na primeira carga). */
const delay = (ms: number) => ({'--d': `${ms}ms`}) as CSSProperties;

/*
 * Página que o cliente abre pelo link do WhatsApp — quase sempre no celular.
 * Mobile-first: itens em lista (sem rolagem horizontal) e a resposta numa barra fixa embaixo.
 */
export default function PublicProposal() {
  const {uuid} = useParams();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState<Answer | null>(null);
  const [justAnswered, setJustAnswered] = useState(false);

  const queryKey = ['publicProposal', uuid];
  const {data: proposal, isLoading, error} = useQuery({
    queryKey,
    queryFn: () => api<PublicProposalData>(`/api/public/proposals/${uuid}`, {auth: false}),
    retry: false,
  });

  const answer = useMutation({
    mutationFn: (status: Answer) =>
      api(`/api/public/proposals/${uuid}/status`, {method: 'POST', body: {status}, auth: false}),
    onSuccess: (_, status) => {
      queryClient.setQueryData<PublicProposalData>(queryKey, (old) => (old ? {...old, status} : old));
      setConfirming(null);
      setJustAnswered(true);
      window.scrollTo({top: 0, behavior: 'smooth'});
    },
    onError: (err) => {
      setConfirming(null);
      // Ex.: 409 "já foi respondida" — recarrega para mostrar o status real.
      queryClient.invalidateQueries({queryKey});
      toast.error('Não foi possível registrar sua resposta', {description: err.message});
    },
  });

  if (isLoading) {
    return (
      <PageShell>
        <div className="space-y-4">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-64 rounded-panel" />
          <Skeleton className="h-72 rounded-panel" />
        </div>
      </PageShell>
    );
  }

  if (error || !proposal) {
    return (
      <PageShell>
        <div className="ui-rise mx-auto mt-10 max-w-md rounded-panel border border-line bg-surface p-8 text-center shadow-panel">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
            <FileX2 className="size-6" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-[-0.02em]">Proposta não encontrada</h1>
          <p className="mt-2 text-[15px] leading-6 text-ink-2">
            O link pode estar incompleto ou a proposta foi removida. Peça um novo link a quem enviou.
          </p>
        </div>
      </PageShell>
    );
  }

  const isPending = proposal.status === 'draft' || proposal.status === 'sent';
  const isApproved = proposal.status === 'approved';

  return (
    <PageShell bottomPadding={isPending}>
      {/* Remetente */}
      <div className="ui-rise flex items-center justify-between gap-3" style={delay(0)}>
        <div className="min-w-0">
          <p className="eyebrow">Proposta de</p>
          <p className="mt-1 break-words text-lg font-semibold tracking-[-0.02em] text-ink">{proposal.company_name}</p>
        </div>
        <span className="num shrink-0 rounded-full bg-surface-raised px-3 py-1.5 text-xs font-medium text-ink-2 ring-1 ring-line">
          Nº {proposal.sequential_number}
        </span>
      </div>

      {/* Resultado da resposta */}
      {!isPending && <ResultBanner approved={isApproved} fresh={justAnswered} company={proposal.company_name} />}

      {/* Capa */}
      <section
        className="ui-rise mt-5 overflow-hidden rounded-panel border border-line bg-surface shadow-panel"
        style={delay(60)}
      >
        <div className="p-6 sm:p-8">
          <p className="text-[15px] text-ink-2">
            Para <span className="font-semibold text-ink">{proposal.customer_name}</span>
          </p>
          <h1 className="display mt-3 break-words text-[2rem] sm:text-[2.75rem]">{proposal.title}</h1>
          <p className="mt-4 inline-flex items-center gap-2 text-sm text-ink-3">
            <CalendarDays className="size-4" />
            {formatDate(proposal.proposal_date)}
          </p>
        </div>

        <div className="flex flex-col gap-1 bg-ink px-6 py-5 text-white sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/55">Investimento total</p>
            <p className="num mt-1 text-[2.25rem] font-semibold leading-tight tracking-[-0.03em] sm:text-[2.75rem]">
              {formatCurrency(proposal.total_value)}
            </p>
          </div>
          <p className="text-sm text-white/60">{pluralize(proposal.items.length, 'item', 'itens')}</p>
        </div>
      </section>

      {/* Itens */}
      <section
        className="ui-rise mt-4 rounded-panel border border-line bg-surface shadow-panel"
        style={delay(120)}
      >
        <h2 className="border-b border-line px-6 py-4 text-lg font-semibold tracking-[-0.02em] sm:px-8">
          O que está incluído
        </h2>

        <ul className="divide-y divide-line">
          {proposal.items.map((item) => (
            <li key={item.id} className="flex items-start justify-between gap-4 px-6 py-4 sm:px-8">
              <div className="min-w-0">
                <p className="break-words font-medium text-ink">{item.description}</p>
                <p className="num mt-0.5 text-sm text-ink-3">
                  {formatNumber(item.quantity)} × {formatCurrency(item.unit_price)}
                </p>
              </div>
              <p className="num shrink-0 font-semibold text-ink">{formatCurrency(item.total_price)}</p>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-4 border-t border-line px-6 py-4 sm:px-8">
          <p className="text-sm font-medium text-ink-2">Total</p>
          <p className="num text-xl font-semibold tracking-[-0.02em] text-ink">{formatCurrency(proposal.total_value)}</p>
        </div>
      </section>

      {/* Condições */}
      {proposal.notes && (
        <section
          className="ui-rise mt-4 rounded-panel border border-line bg-surface p-6 shadow-panel sm:p-8"
          style={delay(180)}
        >
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Condições</h2>
          <p className="mt-3 whitespace-pre-wrap break-words text-[15px] leading-7 text-ink-2">{proposal.notes}</p>
        </section>
      )}

      {/* Resposta — desktop: no fluxo da página */}
      {isPending && (
        <section
          className="ui-rise mt-4 hidden items-center justify-between gap-6 rounded-panel border border-line bg-surface p-6 shadow-panel sm:flex sm:p-8"
          style={delay(240)}
        >
          <div>
            <h2 className="text-lg font-semibold tracking-[-0.02em]">O que você decidiu?</h2>
            <p className="mt-1 text-sm text-ink-3">Sua resposta fica registrada para {proposal.company_name}.</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="danger" size="lg" onClick={() => setConfirming('rejected')}>
              <X /> Recusar
            </Button>
            <Button variant="secondary" size="lg" onClick={() => setConfirming('approved')}>
              <Check /> Aprovar proposta
            </Button>
          </div>
        </section>
      )}

      <p className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-4">
        Enviado com <AuthBrand size="sm" caption="" className="scale-90 opacity-70" />
      </p>

      {/* Resposta — celular: barra fixa ao alcance do polegar */}
      {isPending && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/90 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 backdrop-blur-xl sm:hidden">
          <div className="flex gap-2">
            <Button variant="danger" size="lg" className="px-4" onClick={() => setConfirming('rejected')} aria-label="Recusar proposta">
              <X /> Recusar
            </Button>
            <Button variant="secondary" size="lg" className="flex-1" onClick={() => setConfirming('approved')}>
              <Check /> Aprovar proposta
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirming === 'approved'}
        onClose={() => setConfirming(null)}
        onConfirm={() => answer.mutate('approved')}
        loading={answer.isPending}
        tone="secondary"
        icon={<Check />}
        title="Aprovar esta proposta?"
        description={
          <>
            Você confirma a proposta <strong className="font-semibold text-ink">“{proposal.title}”</strong> no valor de{' '}
            <strong className="num font-semibold text-ink">{formatCurrency(proposal.total_value)}</strong>.{' '}
            A resposta fica registrada para {proposal.company_name}.
          </>
        }
        confirmLabel="Sim, aprovar"
      />

      <ConfirmDialog
        open={confirming === 'rejected'}
        onClose={() => setConfirming(null)}
        onConfirm={() => answer.mutate('rejected')}
        loading={answer.isPending}
        tone="danger"
        title="Recusar esta proposta?"
        description={`A recusa fica registrada para ${proposal.company_name}. Se quiser ajustar algo, fale direto com quem enviou.`}
        confirmLabel="Recusar proposta"
        cancelLabel="Voltar"
      />
    </PageShell>
  );
}

function PageShell({children, bottomPadding = false}: {children: React.ReactNode; bottomPadding?: boolean}) {
  return (
    <div
      className={cn(
        'min-h-dvh bg-canvas px-4 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] sm:px-6 sm:pt-10',
        bottomPadding ? 'pb-32 sm:pb-12' : 'pb-12',
      )}
    >
      <div className="mx-auto max-w-2xl">{children}</div>
    </div>
  );
}

function ResultBanner({approved, fresh, company}: {approved: boolean; fresh: boolean; company: string}) {
  const Icon = approved ? CheckCircle2 : XCircle;
  return (
    <section
      role="status"
      className={cn(
        'mt-5 flex items-start gap-4 rounded-panel border p-5 sm:p-6',
        fresh ? 'ui-pop' : 'ui-rise',
        approved ? 'border-success-line bg-success-soft' : 'border-danger-line bg-danger-soft',
      )}
      style={fresh ? undefined : delay(30)}
    >
      <div
        className={cn(
          'flex size-11 shrink-0 items-center justify-center rounded-full',
          approved ? 'bg-success text-white' : 'bg-danger text-white',
        )}
      >
        <Icon className="size-6" />
      </div>
      <div className="min-w-0">
        <p className={cn('text-lg font-semibold tracking-[-0.02em]', approved ? 'text-success' : 'text-danger')}>
          {approved ? 'Proposta aprovada' : 'Proposta recusada'}
        </p>
        <p className="mt-1 text-[15px] leading-6 text-ink-2">
          {approved
            ? fresh
              ? `Obrigado! Sua aprovação foi registrada para ${company}.`
              : `Esta proposta já foi aprovada.`
            : fresh
              ? `Sua resposta foi registrada para ${company}.`
              : 'Esta proposta foi recusada.'}
        </p>
      </div>
    </section>
  );
}
