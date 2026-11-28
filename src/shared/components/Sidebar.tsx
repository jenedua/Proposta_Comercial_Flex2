import {NavLink, useNavigate} from 'react-router-dom';
import {useQueryClient} from '@tanstack/react-query';
import {FileText, LayoutDashboard, LogOut, Package, Settings, Users, type LucideIcon} from 'lucide-react';
import AuthBrand from '../../modules/auth/components/AuthBrand';
import {session} from '../lib/api';
import {cn} from '../lib/utils';

type NavItem = {icon: LucideIcon; label: string; short: string; path: string};

const navItems: NavItem[] = [
  {icon: LayoutDashboard, label: 'Dashboard', short: 'Início', path: '/dashboard'},
  {icon: FileText, label: 'Propostas', short: 'Propostas', path: '/proposals'},
  {icon: Users, label: 'Clientes', short: 'Clientes', path: '/customers'},
  {icon: Package, label: 'Produtos e serviços', short: 'Catálogo', path: '/products'},
  {icon: Settings, label: 'Configurações', short: 'Ajustes', path: '/settings'},
];

/** Iniciais do primeiro e do último nome, ignorando sufixos (Jr, III…). */
function getInitials(name?: string) {
  const parts = (name || '')
    .trim()
    .split(/\s+/)
    .filter((part) => part && !/^(jr\.?|sr\.?|filho|neto|ii|iii|iv)$/i.test(part));
  if (parts.length === 0) return '?';
  const first = Array.from(parts[0])[0] ?? '';
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? '') : '';
  return (first + last).toUpperCase();
}

function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return () => {
    session.clear();
    queryClient.clear();
    navigate('/login', {replace: true});
  };
}

/*
 * Navegação principal: usada dezenas de vezes por dia, então sem animação de entrada/troca.
 * Só cor no hover e o "afundar" de 0.97 no press, que é feedback, não decoração.
 */
export function Sidebar() {
  const user = session.getUser();
  const logout = useLogout();

  return (
    <aside className="fixed inset-y-4 left-4 z-30 hidden w-[264px] flex-col rounded-panel border border-line bg-surface/90 p-4 shadow-panel backdrop-blur-xl lg:flex">
      <div className="px-2 pb-5 pt-1">
        <AuthBrand caption="Painel comercial" />
      </div>

      <nav aria-label="Principal" className="flex-1 space-y-1 overflow-y-auto border-t border-line pt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({isActive}) =>
              cn(
                'group flex items-center gap-3 rounded-control px-3.5 py-2.5 text-sm font-medium',
                'transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.98]',
                isActive
                  ? 'bg-ink text-white shadow-button'
                  : 'text-ink-2 hover:bg-surface-raised hover:text-ink',
              )
            }
          >
            {({isActive}) => (
              <>
                <item.icon
                  className={cn(
                    'size-[18px] shrink-0',
                    isActive ? 'text-white' : 'text-ink-4 group-hover:text-ink-2',
                  )}
                />
                <span className="truncate">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-4 flex items-center gap-3 rounded-card border border-line bg-surface-raised p-3">
        <div
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-sunken text-sm font-semibold text-ink-2"
          aria-hidden
        >
          {getInitials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink" title={user.name}>
            {user.name || 'Usuário'}
          </p>
          <p className="truncate text-xs text-ink-3" title={user.email}>
            {user.email || 'Sessão ativa'}
          </p>
        </div>
        <button
          onClick={logout}
          aria-label="Sair"
          title="Sair"
          className="flex size-9 shrink-0 items-center justify-center rounded-control text-ink-3 transition-[background-color,color,transform] duration-150 ease-out hover:bg-danger-soft hover:text-danger active:scale-[0.95]"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  );
}

/** Topo do mobile: fixo, translúcido, com o conteúdo rolando por baixo. */
export function MobileTopBar() {
  const user = session.getUser();
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-canvas/80 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl lg:hidden">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <AuthBrand caption="Painel comercial" size="sm" />
        <div className="flex items-center gap-2">
          <div
            className="flex size-9 items-center justify-center rounded-full bg-surface-raised text-xs font-semibold text-ink-2 ring-1 ring-line"
            title={user.name}
            aria-hidden
          >
            {getInitials(user.name)}
          </div>
          <button
            onClick={logout}
            aria-label="Sair"
            className="flex size-9 items-center justify-center rounded-control text-ink-3 transition-[background-color,color,transform] duration-150 ease-out hover:bg-surface-raised hover:text-ink active:scale-[0.95]"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </header>
  );
}

/** Abas inferiores do mobile: alcance do polegar, respeitando a área segura. */
export function MobileTabBar() {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-surface/90 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {navItems.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({isActive}) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium',
                  'transition-[color,transform] duration-150 ease-out active:scale-[0.94]',
                  isActive ? 'text-ink' : 'text-ink-3',
                )
              }
            >
              {({isActive}) => (
                <>
                  <span
                    className={cn(
                      'flex h-7 w-12 items-center justify-center rounded-full transition-colors duration-150',
                      isActive ? 'bg-ink text-white' : 'bg-transparent',
                    )}
                  >
                    <item.icon className="size-[18px]" />
                  </span>
                  <span>{item.short}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Sidebar;
