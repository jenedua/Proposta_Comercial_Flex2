import {Navigate, Outlet} from 'react-router-dom';
import {Sidebar, MobileTopBar, MobileTabBar} from './Sidebar';
import {session} from '../lib/api';

export default function Layout() {
  if (!session.getToken()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <Sidebar />
      <MobileTopBar />

      <main className="min-h-dvh lg:pl-[18.5rem]">
        {/* No mobile, espaço para a barra de abas fixa + área segura do iPhone. */}
        <div className="mx-auto max-w-[1400px] px-4 pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))] pt-4 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>

      <MobileTabBar />
    </div>
  );
}
