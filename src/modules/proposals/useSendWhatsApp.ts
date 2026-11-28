import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {api} from '../../shared/lib/api';
import {buildWhatsAppUrl, type ProposalSummary} from '../../shared/lib/proposal';

/**
 * Abre o WhatsApp com a mensagem pronta e, se a proposta ainda é rascunho,
 * marca como "Enviada". A janela abre antes da chamada à API para o navegador
 * não bloquear o pop-up.
 */
export function useSendWhatsApp() {
  const queryClient = useQueryClient();

  const {data: settings} = useQuery({
    queryKey: ['settings'],
    queryFn: () => api<{whatsapp_default_text: string}>('/api/settings'),
  });

  const markSent = useMutation({
    mutationFn: (proposal: ProposalSummary) =>
      api(`/api/proposals/${proposal.id}/status`, {method: 'PUT', body: {status: 'sent'}}),
    onMutate: async (proposal) => {
      // Atualiza a lista na hora; o servidor confirma em seguida.
      await queryClient.cancelQueries({queryKey: ['proposals']});
      const previous = queryClient.getQueryData<ProposalSummary[]>(['proposals']);
      queryClient.setQueryData<ProposalSummary[]>(['proposals'], (list) =>
        list?.map((p) => (p.id === proposal.id ? {...p, status: 'sent'} : p)),
      );
      return {previous};
    },
    onSuccess: (_data, proposal) => {
      toast.success(`Proposta #${proposal.sequential_number} marcada como enviada`);
    },
    onError: (error, _proposal, context) => {
      if (context?.previous) queryClient.setQueryData(['proposals'], context.previous);
      toast.error('Não foi possível marcar como enviada', {description: error.message});
    },
    onSettled: () => {
      queryClient.invalidateQueries({queryKey: ['proposals']});
      queryClient.invalidateQueries({queryKey: ['dashboardStats']});
    },
  });

  return (proposal: ProposalSummary) => {
    const url = buildWhatsAppUrl(proposal, settings?.whatsapp_default_text);
    if (!url) {
      toast.error('Cliente sem telefone', {
        description: `Cadastre o WhatsApp de ${proposal.customer_name} para enviar.`,
      });
      return;
    }

    window.open(url, '_blank', 'noopener');

    if (proposal.status === 'draft') {
      markSent.mutate(proposal);
    }
  };
}
