import type { PageRoute } from '../data/siteData';

interface FooterProps {
  activeRoute?: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ activeRoute = 'product', onNavigate }: FooterProps) {
  return (
    <footer
      className={`${activeRoute === 'docs' ? '' : 'mt-10 '}border-t`}
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        borderColor: 'var(--line)',
      }}
    >
      <div
        className={`mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
          activeRoute === 'docs' ? 'max-w-[90rem]' : 'max-w-[77.5rem]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-display text-sm font-extrabold tracking-tight" style={{ color: 'var(--ink)' }}>
            RemoteLab
          </span>
          <span aria-hidden="true" style={{ color: 'var(--ink-4)' }}>
            ·
          </span>
          <span className="text-xs sm:text-sm" style={{ color: 'var(--ink-3)' }}>
            Защищённый удалённый доступ к оборудованию
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <button
            type="button"
            onClick={() => onNavigate('product')}
            className="transition-colors hover:underline cursor-pointer"
            style={{ color: 'var(--ink-2)' }}
          >
            О продукте
          </button>
          <button
            type="button"
            onClick={() => onNavigate('docs')}
            className="transition-colors hover:underline cursor-pointer"
            style={{ color: 'var(--ink-2)' }}
          >
            Документация
          </button>
          <span className="text-xs" style={{ color: 'var(--ink-4)' }}>
            © 2026 RemoteLab
          </span>
        </div>
      </div>
    </footer>
  );
}
