import {Toaster as SonnerToaster} from 'sonner';

/** Um único Toaster na raiz do app. Use `toast()` de 'sonner' em qualquer lugar. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      theme="light"
      richColors
      closeButton
      offset={24}
      mobileOffset={{bottom: 'calc(80px + env(safe-area-inset-bottom, 0px))' /* acima das abas inferiores */, left: 16, right: 16}}
      toastOptions={{
        style: {
          fontFamily: 'var(--font-sans)',
          borderRadius: '16px',
          fontSize: '14px',
        },
      }}
    />
  );
}
