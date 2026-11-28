import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {ArrowLeft, ListPlus, Plus, Trash2, UserPlus} from 'lucide-react';
import {Button, buttonSizes, buttonVariants} from '../../../shared/components/ui/Button';
import {Field, Input, Select, Textarea} from '../../../shared/components/ui/Input';
import {EmptyState, Panel, SectionTitle} from '../../../shared/components/ui/Surface';
import {api} from '../../../shared/lib/api';
import {formatCurrency, pluralize, todayLocalISO} from '../../../shared/lib/format';
import {cn} from '../../../shared/lib/utils';

type Customer = {id: number; name: string};
type Product = {id: number; description: string; price: number};

type Item = {
  key: string;
  description: string;
  quantity: string;
  unit_price: string;
  product_service_id?: number;
};

const toNumber = (value: string) => {
  const parsed = parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : 0;
};

const lineTotal = (item: Item) => toNumber(item.quantity) * toNumber(item.unit_price);

const newItem = (): Item => ({key: crypto.randomUUID(), description: '', quantity: '1', unit_price: ''});

export default function ProposalForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    customer_id: '',
    title: '',
    proposal_date: todayLocalISO(),
    followup_date: '',
    notes: '',
  });
  const [items, setItems] = useState<Item[]>(() => [newItem()]);

  const {data: customers = [], isLoading: loadingCustomers} = useQuery({
    queryKey: ['customers'],
    queryFn: () => api<Customer[]>('/api/customers'),
  });

  const {data: products = []} = useQuery({
    queryKey: ['products'],
    queryFn: () => api<Product[]>('/api/products'),
  });

  const updateItem = (key: string, patch: Partial<Item>) => {
    setItems((current) =>
      current.map((item) => {
        if (item.key !== key) return item;
        const next = {...item, ...patch};
        // Escolheu um item do catálogo: preenche o preço padrão.
        if (patch.description !== undefined) {
          const product = products.find((p) => p.description === patch.description);
          if (product) {
            next.unit_price = String(product.price);
            next.product_service_id = product.id;
          } else {
            next.product_service_id = undefined;
          }
        }
        return next;
      }),
    );
  };

  const totalValue = items.reduce((sum, item) => sum + lineTotal(item), 0);

  const createProposal = useMutation({
    mutationFn: () =>
      api<{id: number; uuid: string; sequential_number: number}>('/api/proposals', {
        method: 'POST',
        body: {
          ...formData,
          total_value: totalValue,
          items: items.map((item) => ({
            description: item.description.trim(),
            quantity: toNumber(item.quantity),
            unit_price: toNumber(item.unit_price),
            total_price: lineTotal(item),
            product_service_id: item.product_service_id,
          })),
        },
      }),
    onSuccess: (result) => {
      queryClient.invalidateQueries({queryKey: ['proposals']});
      queryClient.invalidateQueries({queryKey: ['dashboardStats']});
      toast.success(`Proposta #${result.sequential_number} criada`, {
        description: 'Agora é só enviar o link pelo WhatsApp.',
      });
      navigate('/proposals');
    },
    onError: (error) => toast.error('Não foi possível salvar a proposta', {description: error.message}),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Adicione pelo menos um item à proposta.');
      return;
    }
    createProposal.mutate();
  };

  const backLink = (
    <Link
      to="/proposals"
      className={cn(
        'inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 transition-colors duration-150 hover:text-ink',
      )}
    >
      <ArrowLeft className="size-4" /> Propostas
    </Link>
  );

  if (!loadingCustomers && customers.length === 0) {
    return (
      <div className="space-y-5">
        {backLink}
        <h1 className="display text-[2rem] sm:text-[2.5rem]">Nova proposta</h1>
        <EmptyState
          icon={UserPlus}
          title="Cadastre um cliente primeiro"
          description="Toda proposta é feita para um cliente. Leva menos de um minuto."
          action={
            <Link to="/customers" className={cn('inline-flex items-center gap-2 font-medium [&_svg]:size-4', buttonVariants.primary, buttonSizes.md)}>
              <UserPlus /> Cadastrar cliente
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        {backLink}
        <h1 className="display mt-3 text-[2rem] sm:text-[2.5rem]">Nova proposta</h1>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-5">
          <Panel className="p-5 sm:p-6">
            <SectionTitle eyebrow="Passo 1" title="Para quem e quando" />
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Field label="Cliente" htmlFor="f-customer" required>
                <Select
                  id="f-customer"
                  required
                  value={formData.customer_id}
                  onChange={(e) => setFormData({...formData, customer_id: e.target.value})}
                >
                  <option value="">Selecione…</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Título da proposta" htmlFor="f-title" required>
                <Input
                  id="f-title"
                  required
                  maxLength={140}
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Ex.: Desenvolvimento de site"
                />
              </Field>
              <Field label="Data da proposta" htmlFor="f-date" required>
                <Input
                  id="f-date"
                  type="date"
                  required
                  value={formData.proposal_date}
                  onChange={(e) => setFormData({...formData, proposal_date: e.target.value})}
                />
              </Field>
              <Field label="Lembrar de fazer follow-up em" htmlFor="f-followup" hint="Aparece no Dashboard no dia escolhido.">
                <Input
                  id="f-followup"
                  type="date"
                  min={formData.proposal_date}
                  value={formData.followup_date}
                  onChange={(e) => setFormData({...formData, followup_date: e.target.value})}
                />
              </Field>
            </div>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <SectionTitle
              eyebrow="Passo 2"
              title="Itens"
              aside={<span className="text-sm text-ink-3">{pluralize(items.length, 'item', 'itens')}</span>}
            />

            <div className="mt-5 space-y-3">
              {items.length === 0 && (
                <EmptyState icon={ListPlus} title="Nenhum item" description="Adicione o que está sendo orçado." className="py-8" />
              )}

              {items.map((item, index) => (
                <div
                  key={item.key}
                  className="ui-enter grid grid-cols-2 gap-3 rounded-card border border-line bg-surface-raised p-3 sm:p-4 md:grid-cols-[minmax(0,1fr)_5.5rem_8.5rem_8rem_auto] md:items-end"
                >
                  <Field label={`Item ${index + 1}`} htmlFor={`i-desc-${item.key}`} className="col-span-2 md:col-span-1">
                    <Input
                      id={`i-desc-${item.key}`}
                      list="products-list"
                      required
                      value={item.description}
                      onChange={(e) => updateItem(item.key, {description: e.target.value})}
                      placeholder="Digite ou escolha do catálogo"
                    />
                  </Field>
                  <Field label="Qtd." htmlFor={`i-qty-${item.key}`}>
                    <Input
                      id={`i-qty-${item.key}`}
                      inputMode="decimal"
                      required
                      value={item.quantity}
                      onChange={(e) => updateItem(item.key, {quantity: e.target.value.replace(/[^\d.,]/g, '')})}
                      className="num"
                    />
                  </Field>
                  <Field label="Valor unit. (R$)" htmlFor={`i-price-${item.key}`}>
                    <Input
                      id={`i-price-${item.key}`}
                      inputMode="decimal"
                      required
                      value={item.unit_price}
                      onChange={(e) => updateItem(item.key, {unit_price: e.target.value.replace(/[^\d.,]/g, '')})}
                      placeholder="0,00"
                      className="num"
                    />
                  </Field>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-medium text-ink-2">Total</span>
                    <span className="num flex h-11 items-center rounded-control bg-surface-sunken px-3.5 font-semibold text-ink">
                      {formatCurrency(lineTotal(item))}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="self-end justify-self-end text-ink-3 hover:bg-danger-soft hover:text-danger md:justify-self-auto"
                    onClick={() => setItems((current) => current.filter((i) => i.key !== item.key))}
                    aria-label={`Remover item ${index + 1}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
            </div>

            <datalist id="products-list">
              {products.map((p) => (
                <option key={p.id} value={p.description} />
              ))}
            </datalist>

            <Button
              type="button"
              variant="outline"
              onClick={() => setItems((current) => [...current, newItem()])}
              className="mt-3 w-full border-dashed"
            >
              <Plus /> Adicionar item
            </Button>
          </Panel>

          <Panel className="p-5 sm:p-6">
            <SectionTitle eyebrow="Passo 3" title="Condições e observações" />
            <Textarea
              className="mt-5"
              aria-label="Observações"
              placeholder="Forma de pagamento, prazo de entrega, validade da proposta…"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </Panel>
        </div>

        {/* Resumo: fixo ao rolar no desktop. */}
        <aside className="xl:sticky xl:top-8">
          <div className="rounded-panel bg-ink p-6 text-white shadow-overlay">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/55">Valor total</p>
            <p className="num mt-2 break-words text-[2.25rem] font-semibold leading-none tracking-[-0.03em]">
              {formatCurrency(totalValue)}
            </p>
            <p className="mt-2 text-sm text-white/60">{pluralize(items.length, 'item', 'itens')}</p>

            <div className="mt-6 flex flex-col gap-2">
              <Button
                type="submit"
                size="lg"
                loading={createProposal.isPending}
                className="bg-white text-ink hover:bg-white/90"
              >
                Salvar proposta
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate('/proposals')}
                className="text-white/70 hover:bg-white/10 hover:text-white"
              >
                Cancelar
              </Button>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
}
