import {useEffect, useRef, useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {MessageCircle, RotateCcw} from 'lucide-react';
import {Button} from '../../../shared/components/ui/Button';
import {Textarea} from '../../../shared/components/ui/Input';
import {PageHeader, Panel, SectionTitle, Skeleton} from '../../../shared/components/ui/Surface';
import {api, session} from '../../../shared/lib/api';
import {DEFAULT_WHATSAPP_TEXT, fillWhatsAppTemplate} from '../../../shared/lib/proposal';

const variables = [
  {token: '#CLIENTE#', label: 'Nome do cliente'},
  {token: '#PROPOSTA#', label: 'Número'},
  {token: '#VALOR#', label: 'Valor total'},
  {token: '#LINK#', label: 'Link da proposta'},
];

export default function Settings() {
  const queryClient = useQueryClient();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [whatsappText, setWhatsappText] = useState('');

  const {data: settings, isLoading} = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{whatsapp_default_text: string}>('/api/settings'),
  });

  useEffect(() => {
    if (settings) setWhatsappText(settings.whatsapp_default_text);
  }, [settings]);

  const updateSettings = useMutation({
    mutationFn: () => api('/api/settings', {method: 'PUT', body: {whatsapp_default_text: whatsappText}}),
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['settings']});
      toast.success('Mensagem salva', {description: 'As próximas propostas usam este texto.'});
    },
    onError: (error) => toast.error('Não foi possível salvar', {description: error.message}),
  });

  /** Insere a variável onde o cursor está, em vez de no fim do texto. */
  const insertVariable = (token: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? whatsappText.length;
    const end = el.selectionEnd ?? whatsappText.length;
    const next = whatsappText.slice(0, start) + token + whatsappText.slice(end);
    setWhatsappText(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const isDirty = settings ? whatsappText !== settings.whatsapp_default_text : false;
  const preview = fillWhatsAppTemplate(whatsappText, {
    customer: 'Padaria Pão Dourado',
    number: 12,
    value: 5400,
    link: `${window.location.origin}/p/exemplo`,
  });
  const user = session.getUser();

  return (
    <div className="max-w-5xl space-y-5">
      <PageHeader eyebrow="Conta" title="Configurações" description="Ajuste como suas propostas chegam aos clientes." />

      <Panel className="p-5 sm:p-6">
        <SectionTitle eyebrow="WhatsApp" title="Mensagem de envio" />
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-2">
          Este texto abre pronto no WhatsApp quando você clica em Enviar. Toque numa variável para inserir onde está o
          cursor.
        </p>

        {isLoading ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {variables.map((v) => (
                  <button
                    key={v.token}
                    type="button"
                    onClick={() => insertVariable(v.token)}
                    title={v.label}
                    className="rounded-full bg-surface-raised px-3 py-1.5 font-mono text-xs font-medium text-brand ring-1 ring-line transition-[background-color,transform] duration-150 ease-out hover:bg-brand-soft active:scale-[0.96]"
                  >
                    {v.token}
                  </button>
                ))}
              </div>
              <Textarea
                ref={textareaRef}
                aria-label="Mensagem padrão do WhatsApp"
                className="mt-3 min-h-44"
                value={whatsappText}
                onChange={(e) => setWhatsappText(e.target.value)}
              />
              <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setWhatsappText(DEFAULT_WHATSAPP_TEXT)}
                  disabled={whatsappText === DEFAULT_WHATSAPP_TEXT}
                >
                  <RotateCcw /> Restaurar padrão
                </Button>
                <Button onClick={() => updateSettings.mutate()} loading={updateSettings.isPending} disabled={!isDirty}>
                  Salvar mensagem
                </Button>
              </div>
            </div>

            {/* Prévia no formato de conversa, com dados de exemplo. */}
            <div className="rounded-card border border-line bg-[#e9e2d6] p-4">
              <p className="eyebrow flex items-center gap-1.5">
                <MessageCircle className="size-3.5" /> Prévia
              </p>
              <div className="mt-3 ml-auto max-w-[90%] rounded-2xl rounded-tr-md bg-[#d9fdd3] px-3.5 py-2.5 text-sm leading-6 text-[#111b21] shadow-control">
                <p className="whitespace-pre-wrap break-words">{preview || ' '}</p>
                <p className="mt-1 text-right text-[11px] text-[#667781]">{user.name ? `de ${user.name.split(' ')[0]} · ` : ''}agora</p>
              </div>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
