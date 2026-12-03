import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SPRING } from './motion';
import { useApp, useTheme } from '../store/AppContext';
import { ROLE_LABEL } from '../data/constants';
import { Avatar, Button, Icon, Toast, cx } from './ui';
import { ROUTES } from '../routes';

export function Logo({ className }) {
  return (
    <span className={cx('inline-flex items-center gap-2', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-display text-sm font-bold text-brand-ink transition-transform duration-300 hover:rotate-6 hover:scale-110">CT</span>
      <span className="font-display text-xl font-bold tracking-tight">CareerTrack</span>
    </span>
  );
}

export function ThemeToggle({ className }) {
  const { dark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      className={cx('group rounded-lg p-2 text-muted transition-colors hover:bg-sunken hover:text-ink', className)}
    >
      <Icon key={String(dark)} name={dark ? 'sun' : 'moon'} className="h-5 w-5 animate-pop transition-transform duration-300 group-hover:rotate-12" />
    </button>
  );
}

/**
 * Marco de las pantallas con sesión: barra superior, navegación por secciones y aviso.
 * `nav` = [{ key, label, count? }]; `section` y `onSection` controlan la sección activa.
 */
export default function AppShell({ nav, section, onSection, children }) {
  const { state, actions } = useApp();
  const navigate = useNavigate();
  const { session } = state;

  const leave = async () => {
    await actions.logout();
    navigate(ROUTES.login);
  };

  return (
    <div className="min-h-screen">
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2">
        Saltar al contenido
      </a>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
          <Logo />
          <nav aria-label="Secciones" className="ml-4 hidden gap-1 md:flex">
            {nav.map((item) => (
              <NavButton key={item.key} group="top" item={item} active={section === item.key} onClick={() => onSection(item.key)} />
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-2 sm:flex">
              <Avatar name={session?.name} />
              <div className="leading-tight">
                <p className="text-sm font-semibold">{session?.name}</p>
                <p className="text-xs text-muted">{ROLE_LABEL[session?.role]}</p>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={leave} aria-label="Cerrar sesión">
              <Icon name="logout" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </div>
        </div>
        <nav aria-label="Secciones" className="flex gap-1 overflow-x-auto border-t border-line px-3 py-2 md:hidden">
          {nav.map((item) => (
            <NavButton key={item.key} group="bottom" item={item} active={section === item.key} onClick={() => onSection(item.key)} />
          ))}
        </nav>
      </header>
      <motion.main id="contenido" key={section} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 260, damping: 28 }} className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {children}
      </motion.main>
      <Toast />
    </div>
  );
}

function NavButton({ item, active, onClick, group }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors active:scale-95',
        active ? 'text-brand' : 'text-muted hover:bg-sunken hover:text-ink',
      )}
    >
      {active && <motion.span layoutId={`nav-${group}`} transition={SPRING} className="absolute inset-0 rounded-lg bg-brand-soft" />}
      <span className="relative">{item.label}</span>
      {item.count !== undefined && (
        <span className={cx('relative rounded-full px-1.5 text-xs', active ? 'bg-brand/15' : 'bg-sunken')}>{item.count}</span>
      )}
    </button>
  );
}
