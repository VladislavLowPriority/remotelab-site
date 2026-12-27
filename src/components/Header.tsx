import type { PageRoute } from '../data/siteData';
import { BrandMark } from './BrandMark';

interface HeaderProps {
  activeRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Header({ activeRoute, onNavigate }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(246, 248, 251, 0.94)',
        borderColor: 'var(--line)',
      }}
    >
      <div
        className={`mx-auto flex h-16 items-center justify-between sm:justify-start gap-3 sm:gap-10 px-4 sm:px-6 lg:px-8 ${
          activeRoute === 'docs' ? 'max-w-[90rem]' : 'max-w-[77.5rem]'
        }`}
      >
        {/* Зона 1: Логотип и название бренда */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('product');
          }}
          className="flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 group"
          aria-label="RemoteLab — на главную"
        >
          <BrandMark variant="rl" size="sm" />
          <span
            className="font-display text-base sm:text-[1.1875rem] font-bold tracking-tight transition-colors"
            style={{ color: 'var(--ink)' }}
          >
            RemoteLab
          </span>
        </a>

        {/* Зона 2: Одинарная навигация (О продукте / Документация) */}
        <nav aria-label="Основная навигация" className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('product')}
            aria-current={activeRoute === 'product' ? 'page' : undefined}
            className="px-3 sm:px-3.5 py-1.5 text-[0.8125rem] sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: activeRoute === 'product' ? 'var(--accent-soft)' : 'transparent',
              color: activeRoute === 'product' ? 'var(--accent)' : 'var(--ink-2)',
            }}
          >
            О продукте
          </button>
          <button
            type="button"
            onClick={() => onNavigate('docs')}
            aria-current={activeRoute === 'docs' ? 'page' : undefined}
            className="px-3 sm:px-3.5 py-1.5 text-[0.8125rem] sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={{
              backgroundColor: activeRoute === 'docs' ? 'var(--accent-soft)' : 'transparent',
              color: activeRoute === 'docs' ? 'var(--accent)' : 'var(--ink-2)',
            }}
          >
            Документация
          </button>
        </nav>
      </div>
    </header>
  );
}
