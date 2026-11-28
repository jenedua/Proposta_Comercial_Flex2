import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {toast} from 'sonner';
import {ArrowLeft, ArrowRight, Building2, LockKeyhole, Mail, Phone, ShieldCheck, UserRound} from 'lucide-react';
import AuthBrand from '../components/AuthBrand';
import AuthShowcase, {AuthShell} from '../components/AuthShowcase';
import {Button} from '../../../shared/components/ui/Button';
import {Field, Input} from '../../../shared/components/ui/Input';
import {api} from '../../../shared/lib/api';
import {formatPhoneInput} from '../../../shared/lib/proposal';

type FieldErrors = Partial<Record<'password' | 'confirm_password', string>>;

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    company_name: '',
    name: '',
    email: '',
    whatsapp: '',
    password: '',
    confirm_password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData((current) => ({...current, [key]: e.target.value}));

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    if (formData.password.length < 6) errors.password = 'Use pelo menos 6 caracteres.';
    if (formData.confirm_password && formData.password !== formData.confirm_password) {
      errors.confirm_password = 'As senhas não conferem.';
    }
    return errors;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const errors = validate();
    if (formData.password !== formData.confirm_password) errors.confirm_password = 'As senhas não conferem.';
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await api('/api/auth/register', {
        method: 'POST',
        body: {...formData, email: formData.email.trim()},
        auth: false,
      });
      toast.success('Conta criada', {description: 'Agora é só entrar com seu e-mail e senha.'});
      navigate('/login', {state: {email: formData.email.trim()}});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      showcase={
        <AuthShowcase
          title="Sua primeira proposta em poucos minutos."
          description="Cadastre a empresa, adicione um cliente e envie o link. O cliente aprova pelo celular."
        />
      }
    >
      <div className="flex items-center justify-between gap-4">
        <AuthBrand caption="Criar conta" />
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-3 transition-colors duration-150 hover:text-ink"
        >
          <ArrowLeft className="size-4" /> Entrar
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-10">
        <h1 className="display text-[2.5rem] sm:text-[3rem]">Criar conta</h1>
        <p className="mt-2 text-[15px] leading-6 text-ink-2">Configure sua empresa e comece a enviar propostas.</p>

        <form className="mt-8 space-y-4" onSubmit={handleRegister}>
          {error && (
            <div role="alert" className="ui-enter rounded-control border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Seu nome" htmlFor="r-name">
              <Input id="r-name" icon={UserRound} required autoComplete="name" placeholder="João Silva" value={formData.name} onChange={set('name')} />
            </Field>
            <Field label="Empresa" htmlFor="r-company" hint="Aparece para o cliente na proposta.">
              <Input id="r-company" icon={Building2} required autoComplete="organization" placeholder="Nome da empresa" value={formData.company_name} onChange={set('company_name')} />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="E-mail" htmlFor="r-email">
              <Input id="r-email" icon={Mail} type="email" required autoComplete="email" autoCapitalize="none" placeholder="voce@empresa.com" value={formData.email} onChange={set('email')} />
            </Field>
            <Field label="WhatsApp" htmlFor="r-phone">
              <Input
                id="r-phone"
                icon={Phone}
                type="tel"
                inputMode="tel"
                required
                autoComplete="tel-national"
                placeholder="(11) 99999-9999"
                value={formData.whatsapp}
                onChange={(e) => setFormData((current) => ({...current, whatsapp: formatPhoneInput(e.target.value)}))}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Senha" htmlFor="r-password" error={fieldErrors.password} hint="Mínimo de 6 caracteres.">
              <Input
                id="r-password"
                icon={LockKeyhole}
                type="password"
                required
                autoComplete="new-password"
                placeholder="Crie uma senha"
                value={formData.password}
                onChange={set('password')}
                onBlur={() => formData.password && setFieldErrors(validate())}
                aria-invalid={!!fieldErrors.password}
              />
            </Field>
            <Field label="Confirmar senha" htmlFor="r-confirm" error={fieldErrors.confirm_password}>
              <Input
                id="r-confirm"
                icon={ShieldCheck}
                type="password"
                required
                autoComplete="new-password"
                placeholder="Repita a senha"
                value={formData.confirm_password}
                onChange={set('confirm_password')}
                onBlur={() => formData.confirm_password && setFieldErrors(validate())}
                aria-invalid={!!fieldErrors.confirm_password}
              />
            </Field>
          </div>

          <Button type="submit" size="lg" loading={loading} className="group w-full">
            Criar conta
            <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </Button>
        </form>

        <p className="mt-8 border-t border-line pt-6 text-sm text-ink-2">
          Já tem conta?{' '}
          <Link to="/login" className="font-semibold text-ink underline-offset-4 hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
