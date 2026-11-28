import {Check, MessageCircle} from 'lucide-react';
import AuthBrand from './AuthBrand';

type AuthShowcaseProps = {
  title: string;
  description: string;
};

/*
 * Lado escuro do login/cadastro: mostra o produto de verdade (a mensagem do WhatsApp
 * e a proposta que o cliente aprova), em vez de formas abstratas. Estático: é tela de
 * passagem, vista toda vez que alguém entra.
 */
export default function AuthShowcase({title, description}: AuthShowcaseProps) {
  return (
    <aside className="relative hidden overflow-hidden bg-[#0c0c0c] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(127,150,255,0.16),transparent_45%),radial-gradient(circle_at_10%_90%,rgba(201,187,167,0.12),transparent_40%)]"
        aria-hidden
      />

      <AuthBrand tone="dark" caption="Propostas que fecham" className="relative" />

      {/* Prévia: conversa → proposta aprovada */}
      <div className="relative mx-auto my-10 w-full max-w-sm" aria-hidden>
        <div className="ml-auto w-[85%] rounded-2xl rounded-tr-md bg-[#1f3d2c] px-4 py-3 text-[13px] leading-5 text-white/90 shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#7ddc9f]">
            <MessageCircle className="size-3.5" /> WhatsApp
          </p>
          <p className="mt-1">
            Olá, Padaria Pão Dourado! Segue o link da proposta #12 no valor de R$ 5.400,00.
          </p>
        </div>

        <div className="relative -mt-2 ml-2 w-[92%] rounded-[22px] bg-[#f7f3ec] p-5 text-ink shadow-[0_30px_60px_rgba(0,0,0,0.5)]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-3">Proposta de</p>
              <p className="text-sm font-semibold">Estúdio Aurora</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-1 text-[11px] font-medium text-white">
              <Check className="size-3" /> Aprovada
            </span>
          </div>
          <p className="mt-4 text-lg font-semibold leading-tight tracking-[-0.02em]">Redes sociais — trimestre</p>
          <div className="mt-4 space-y-2 border-t border-line pt-3 text-[13px]">
            <div className="flex justify-between gap-3">
              <span className="text-ink-2">Gestão de redes sociais</span>
              <span className="num font-medium">R$ 5.400,00</span>
            </div>
            <div className="flex justify-between gap-3 text-ink-3">
              <span>3 × R$ 1.800,00</span>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between rounded-2xl bg-ink px-4 py-3 text-white">
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/55">Total</span>
            <span className="num text-xl font-semibold tracking-[-0.02em]">R$ 5.400,00</span>
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <h2 className="text-[2rem] font-semibold leading-[1.05] tracking-[-0.035em]">{title}</h2>
        <p className="mt-3 text-[15px] leading-6 text-white/60">{description}</p>
      </div>
    </aside>
  );
}

/** Moldura comum de login e cadastro. */
export function AuthShell({
  children,
  showcase,
}: {
  children: React.ReactNode;
  showcase: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-canvas text-ink lg:p-4">
      <div className="grid min-h-dvh overflow-hidden lg:min-h-[calc(100dvh-2rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:rounded-panel lg:border lg:border-line lg:bg-surface lg:shadow-panel">
        <main className="flex flex-col px-5 pb-10 pt-[calc(1.5rem+env(safe-area-inset-top,0px))] sm:px-10 lg:px-14 lg:py-10">
          {children}
        </main>
        {showcase}
      </div>
    </div>
  );
}
