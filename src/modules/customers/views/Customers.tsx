import {useMemo, useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {Mail, Phone, Plus, Search, UserRound, Users} from 'lucide-react';
import {Button} from '../../../shared/components/ui/Button';
import {Field, Input} from '../../../shared/components/ui/Input';
import {EmptyState, PageHeader, Panel, Skeleton} from '../../../shared/components/ui/Surface';
import {api} from '../../../shared/lib/api';
import {formatDate, pluralize} from '../../../shared/lib/format';
import {formatPhoneInput} from '../../../shared/lib/proposal';

type Customer = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
};

const emptyForm = {name: '', email: '', phone: ''};

export default function Customers() {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const {data: customers = [], isLoading} = useQuery({
    queryKey: ['customers'],
    queryFn: () => api<Customer[]>('/api/customers'),
  });

  const createCustomer = useMutation({
    mutationFn: (body: typeof emptyForm) => api<Customer>('/api/customers', {method: 'POST', body}),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({queryKey: ['customers']});
      setIsAdding(false);
      setFormData(emptyForm);
      toast.success('Cliente cadastrado', {description: customer.name});
    },
    onError: (error) => toast.error('Não foi possível salvar o cliente', {description: error.message}),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((c) =>
      [c.name, c.email, c.phone].some((value) => value?.toLowerCase().includes(term)),
    );
  }, [customers, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createCustomer.mutate(formData);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Carteira"
        title="Clientes"
        description="Quem recebe suas propostas. O telefone é usado para enviar pelo WhatsApp."
        actions={
          !isAdding && (
            <Button onClick={() => setIsAdding(true)}>
              <Plus /> Novo cliente
            </Button>
          )
        }
      />

      {isAdding && (
        <Panel className="ui-enter p-5 sm:p-6">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Novo cliente</h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-3">
            <Field label="Nome" htmlFor="c-name" required>
              <Input
                id="c-name"
                required
                autoFocus
                maxLength={120}
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                placeholder="Pessoa ou empresa"
              />
            </Field>
            <Field label="E-mail" htmlFor="c-email">
              <Input
                id="c-email"
                type="email"
                autoCapitalize="none"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="email@exemplo.com"
              />
            </Field>
            <Field label="Telefone / WhatsApp" htmlFor="c-phone" hint="Sem telefone, não dá para enviar pelo WhatsApp.">
              <Input
                id="c-phone"
                type="tel"
                inputMode="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: formatPhoneInput(e.target.value)})}
                placeholder="(11) 99999-9999"
              />
            </Field>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end md:col-span-3">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
              <Button type="submit" loading={createCustomer.isPending}>
                Salvar cliente
              </Button>
            </div>
          </form>
        </Panel>
      )}

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-ink-3">
            {isLoading ? 'Carregando…' : pluralize(customers.length, 'cliente', 'clientes')}
          </p>
          <div className="sm:w-72">
            <Input
              icon={Search}
              type="search"
              placeholder="Buscar por nome, e-mail ou telefone"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar clientes"
              className="h-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-4 sm:p-6">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState
              icon={Users}
              title="Nenhum cliente ainda"
              description="Cadastre o primeiro cliente para montar uma proposta."
              action={
                <Button onClick={() => setIsAdding(true)}>
                  <Plus /> Novo cliente
                </Button>
              }
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState icon={Search} title="Nada encontrado" description={`Nenhum cliente corresponde a "${search}".`} />
          </div>
        ) : (
          <>
            {/* Desktop: tabela */}
            <table className="hidden w-full table-fixed text-left md:table">
              <thead>
                <tr className="border-b border-line">
                  <th className="eyebrow w-[40%] px-6 py-3">Nome</th>
                  <th className="eyebrow px-6 py-3">Contato</th>
                  <th className="eyebrow w-40 px-6 py-3 text-right">Cadastro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((c) => (
                  <tr key={c.id} className="transition-colors duration-150 hover:bg-surface-raised/70">
                    <td className="px-6 py-4">
                      <p className="break-words font-medium text-ink">{c.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <ContactLines customer={c} />
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-ink-3">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile: lista */}
            <ul className="divide-y divide-line md:hidden">
              {filtered.map((c) => (
                <li key={c.id} className="flex gap-3 p-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-ink-3">
                    <UserRound className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-medium text-ink">{c.name}</p>
                    <div className="mt-1">
                      <ContactLines customer={c} />
                    </div>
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

function ContactLines({customer}: {customer: Customer}) {
  if (!customer.phone && !customer.email) {
    return <span className="text-sm text-ink-4">Sem contato</span>;
  }
  return (
    <div className="flex min-w-0 flex-col gap-1 text-sm text-ink-2">
      {customer.phone && (
        <span className="flex items-center gap-2">
          <Phone className="size-3.5 shrink-0 text-ink-4" />
          <span className="num">{customer.phone}</span>
        </span>
      )}
      {customer.email && (
        <span className="flex min-w-0 items-center gap-2">
          <Mail className="size-3.5 shrink-0 text-ink-4" />
          <span className="truncate" title={customer.email}>
            {customer.email}
          </span>
        </span>
      )}
    </div>
  );
}
