import { useCallback, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';

import {
  defaultGoogleAuthStatus,
  fetchGoogleAuthStatus,
  initializeGoogleWorkspace,
  type SetupInitializeResult,
  type GoogleAuthStatus
} from '../../services/googleAuth';
import { QuickCreateModal } from '../quick-create/QuickCreateModal';
import { CommandPalette } from './CommandPalette';
import { MobileBottomNav } from './MobileBottomNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export type AppOutletContext = {
  googleStatus: GoogleAuthStatus;
  googleStatusLoading: boolean;
  initializeSystem: () => Promise<void>;
  refreshGoogleStatus: () => Promise<void>;
  setupError: string | null;
  setupPending: boolean;
  setupResult: SetupInitializeResult | null;
};

export function AppLayout() {
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [googleStatus, setGoogleStatus] = useState(defaultGoogleAuthStatus);
  const [googleStatusLoading, setGoogleStatusLoading] = useState(true);
  const [setupPending, setSetupPending] = useState(false);
  const [setupResult, setSetupResult] = useState<SetupInitializeResult | null>(null);
  const [setupError, setSetupError] = useState<string | null>(null);

  const refreshGoogleStatus = useCallback(async () => {
    setGoogleStatusLoading(true);

    try {
      setGoogleStatus(await fetchGoogleAuthStatus());
    } catch {
      setGoogleStatus(defaultGoogleAuthStatus);
    } finally {
      setGoogleStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshGoogleStatus();
  }, [refreshGoogleStatus]);

  useEffect(() => {
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setQuickCreateOpen(false);
        setPaletteOpen((open) => !open);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('mobile-menu-visible', mobileMenuOpen);

    return () => document.body.classList.remove('mobile-menu-visible');
  }, [mobileMenuOpen]);

  const initializeSystem = useCallback(async () => {
    setSetupPending(true);
    setSetupError(null);

    try {
      const result = await initializeGoogleWorkspace();
      setSetupResult(result);
      await refreshGoogleStatus();
    } catch (error) {
      setSetupError(
        error instanceof Error ? error.message : 'No se pudo inicializar el sistema.'
      );
      await refreshGoogleStatus();
    } finally {
      setSetupPending(false);
    }
  }, [refreshGoogleStatus]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Saltar al contenido</a>
      <div aria-atomic="true" aria-live="polite" className="visually-hidden" role="status">
        {setupPending
          ? 'Inicializando el sistema.'
          : setupError
            ? 'La inicialización falló. Revisa el mensaje visible para corregirla.'
            : setupResult
              ? 'Sistema inicializado correctamente.'
              : ''}
      </div>
      <button
        aria-label="Cerrar menú"
        className={mobileMenuOpen ? 'mobile-nav-scrim mobile-nav-scrim-visible' : 'mobile-nav-scrim'}
        onClick={() => setMobileMenuOpen(false)}
        type="button"
      />
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onNavigate={() => setMobileMenuOpen(false)}
      />
      <div className="app-main">
        <Topbar
          googleStatus={googleStatus}
          googleStatusLoading={googleStatusLoading}
          onInitializeSystem={initializeSystem}
          onOpenSearch={() => setPaletteOpen(true)}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onQuickCreate={() => setQuickCreateOpen(true)}
          setupPending={setupPending}
        />
        <main className="page-frame" id="main-content" tabIndex={-1}>
          <Outlet
            context={{
              googleStatus,
              googleStatusLoading,
              initializeSystem,
              setupError,
              setupPending,
              setupResult,
              refreshGoogleStatus
            }}
          />
        </main>
      </div>
      <QuickCreateModal
        open={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
      />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <MobileBottomNav onMore={() => setMobileMenuOpen(true)} />
    </div>
  );
}
