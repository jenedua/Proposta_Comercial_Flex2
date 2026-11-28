import {useState} from 'react';
import {Link, useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {ArrowRight, LockKeyhole, Mail} from 'lucide-react';
import AuthBrand from '../components/AuthBrand';
import AuthShowcase, {AuthShell} from '../components/AuthShowcase';
import {Button} from '../../../shared/components/ui/Button';
import {Field, Input} from '../../../shared/components/ui/Input';
import {api, session, type SessionUser} from '../../../shared/lib/api';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [email, setEmail] = useState<string>((location.state as {email?: string} | null)?.email ?? '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const expired = params.get('expirado') === '1';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await api<{token: string; user: SessionUser}>('/api/auth/login', {
        method: 'POST',
        body: {email: email.trim(), password},
        auth: false,
      });
      session.save(data.token, data.user);
      navigate('/dashboard', {replace: true});
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao entrar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      showcase={
        <AuthShowcase
          title="Da proposta ao “aprovado” sem sair do WhatsApp."
          description="Monte, envie o link e veja a resposta do cliente aparecer no seu painel."
        />
      }
    >
      <AuthBrand caption="Acesso comercial" />

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
        <h1 className="display text-[2.5rem] sm:text-[3rem]">Entrar</h1>
        <p className="mt-2 text-[15px] leading-6 text-ink-2">Use seu e-mail e senha para abrir seu painel.</p>

        <form className="mt-8 space-y-4" onSubmit={handleLogin} noValidate={false}>
          {(error || expired) && (
            <div
              role="alert"
              className={
                error
                  ? 'ui-enter rounded-control border border-danger-line bg-danger-soft px-4 py-3 text-sm text-danger'
                  : 'rounded-control border border-line bg-surface-raised px-4 py-3 text-sm text-ink-2'
              }
            >
              {error || 'Sua sessão expirou. Entre novamente para continuar.'}
            </div>
          )}

          <Field label="E-mail" htmlFor="login-email">
            <Input
              id="login-email"
              icon={Mail}
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              placeholder="voce@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12"
            />
          </Field>

          <Field label="Senha" htmlFor="login-password">
            <Input
              id="login-password"
              icon={LockKeyhole}
              type="password"
              required
              autoComplete="current-password"
              placeholder="Sua senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12"
            />
          </Field>

          <Button type="submit" size="lg" loading={loading} className="group w-full">
            Entrar
            <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </Button>
        </form>

        <p className="mt-8 border-t border-line pt-6 text-sm text-ink-2">
          Ainda não tem conta?{' '}
          <Link to="/register" className="font-semibold text-ink underline-offset-4 hover:underline">
            Criar conta
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
