import {useMemo, useState} from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {toast} from 'sonner';
import {Box, Package, Plus, Search, Wrench} from 'lucide-react';
import {Button} from '../../../shared/components/ui/Button';
import {Field, Input} from '../../../shared/components/ui/Input';
import {Badge, EmptyState, PageHeader, Panel, Skeleton} from '../../../shared/components/ui/Surface';
import {api} from '../../../shared/lib/api';
import {formatCurrency, pluralize} from '../../../shared/lib/format';
import {cn} from '../../../shared/lib/utils';

type ProductType = 'product' | 'service';
type Product = {id: number; type: ProductType; description: string; price: number};

const emptyForm = {type: 'service' as ProductType, description: '', price: ''};

const typeMeta: Record<ProductType, {label: string; icon: typeof Box; tone: 'brand' | 'warning'}> = {
  service: {label: 'Serviço', icon: Wrench, tone: 'brand'},
  product: {label: 'Produto', icon: Box, tone: 'warning'},
};

export default function Products() {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const {data: products = [], isLoading} = useQuery({
    queryKey: ['products'],
    queryFn: () => api<Product[]>('/api/products'),
  });

  const createProduct = useMutation({
    mutationFn: (form: typeof emptyForm) =>
      api<Product>('/api/products', {
        method: 'POST',
        body: {...form, price: parseFloat(form.price.replace(',', '.')) || 0},
      }),
    onSuccess: (product) => {
      queryClient.invalidateQueries({queryKey: ['products']});
      setIsAdding(false);
      setFormData(emptyForm);
      toast.success('Item adicionado ao catálogo', {description: product.description});
    },
    onError: (error) => toast.error('Não foi possível salvar o item', {description: error.message}),
  });

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return term ? products.filter((p) => p.description.toLowerCase().includes(term)) : products;
  }, [products, search]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProduct.mutate(formData);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catálogo"
        title="Produtos e serviços"
        description="Itens com preço padrão. Na proposta, o valor é preenchido sozinho e você ainda pode ajustar."
        actions={
          !isAdding && (
            <Button onClick={() => setIsAdding(true)}>
              <Plus /> Novo item
            </Button>
          )
        }
      />

      {isAdding && (
        <Panel className="ui-enter p-5 sm:p-6">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Novo item</h2>
          <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-[auto_1fr_12rem]">
            <Field label="Tipo">
              <div role="radiogroup" aria-label="Tipo" className="flex h-11 rounded-control bg-surface-sunken p-1">
                {(Object.keys(typeMeta) as ProductType[]).map((type) => {
                  const active = formData.type === type;
                  const Icon = typeMeta[type].icon;
                  return (
                    <button
                      key={type}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setFormData({...formData, type})}
                      className={cn(
                        'flex flex-1 items-center justify-center gap-1.5 rounded-[9px] px-3.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ease-out',
                        active ? 'bg-surface-raised text-ink shadow-control' : 'text-ink-3 hover:text-ink',
                      )}
                    >
                      <Icon className="size-4" />
                      {typeMeta[type].label}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Descrição" htmlFor="p-desc" required>
              <Input
                id="p-desc"
                required
                autoFocus
                maxLength={160}
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Ex.: Consultoria de marketing"
              />
            </Field>
            <Field label="Preço padrão (R$)" htmlFor="p-price">
              <Input
                id="p-price"
                inputMode="decimal"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value.replace(/[^\d.,]/g, '')})}
                placeholder="0,00"
                className="num"
              />
            </Field>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end md:col-span-3">
              <Button type="button" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
              <Button type="submit" loading={createProduct.isPending}>
                Salvar item
              </Button>
            </div>
          </form>
        </Panel>
      )}

      <Panel className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-ink-3">
            {isLoading ? 'Carregando…' : pluralize(products.length, 'item', 'itens')}
          </p>
          <div className="sm:w-72">
            <Input
              icon={Search}
              type="search"
              placeholder="Buscar no catálogo"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Buscar no catálogo"
              className="h-10"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3 p-4 sm:p-6">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState
              icon={Package}
              title="Catálogo vazio"
              description="Cadastre o que você vende para montar propostas mais rápido."
              action={
                <Button onClick={() => setIsAdding(true)}>
                  <Plus /> Novo item
                </Button>
              }
            />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-4 sm:p-6">
            <EmptyState icon={Search} title="Nada encontrado" description={`Nenhum item corresponde a "${search}".`} />
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {filtered.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-surface-raised/70 sm:px-6"
              >
                <Badge tone={typeMeta[p.type].tone} className="hidden sm:inline-flex">
                  {typeMeta[p.type].label}
                </Badge>
                <div className="min-w-0 flex-1">
                  <p className="break-words font-medium text-ink">{p.description}</p>
                  <p className="mt-0.5 text-xs text-ink-3 sm:hidden">{typeMeta[p.type].label}</p>
                </div>
                <p className="num shrink-0 font-semibold text-ink">{formatCurrency(p.price)}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
