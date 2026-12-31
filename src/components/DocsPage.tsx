import { useEffect, useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileDown,
  Info,
  Lightbulb,
  Link2,
  Menu,
  X,
} from 'lucide-react';
import { getDocBreadcrumbs, getDocNeighbors, getDocPage } from '../data/docs';
import type { DocBlock, InlineSpan } from '../data/docsTypes';
import { docsTargetToHash } from '../utils/docsSearch';
import { DocsCodeBlock } from './docs/DocsCodeBlock';
import { DocsDiagrams } from './docs/DocsDiagrams';
import { DocsScreenshot } from './docs/DocsScreenshot';
import { DocsSearchBox } from './docs/DocsSearchBox';
import { DocsSidebar } from './docs/DocsSidebar';
import { DocsToc } from './docs/DocsToc';

interface DocsPageProps {
  pageId: string;
  sectionId?: string;
  onNavigateDoc: (pageId: string, sectionId?: string) => void;
}

export function DocsPage({
  pageId,
  sectionId,
  onNavigateDoc,
}: DocsPageProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copiedAnchorId, setCopiedAnchorId] = useState<string | null>(null);

  const page = getDocPage(pageId);
  const breadcrumbs = getDocBreadcrumbs(page.id);
  const { prev, next } = getDocNeighbors(page.id);

  // Scroll to target section or top of page on navigation
  useEffect(() => {
    setMobileNavOpen(false);
    if (sectionId) {
      const raf = window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return () => window.cancelAnimationFrame(raf);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page.id, sectionId]);

  const handleCopyAnchor = async (id: string) => {
    const hash = docsTargetToHash(page.id, id);
    const fullUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedAnchorId(id);
      window.setTimeout(() => setCopiedAnchorId(null), 1500);
    } catch {
      // ignore clipboard errors silently
    }
  };

  const renderInline = (spans: InlineSpan[], keyPrefix: string): ReactNode =>
    spans.map((span, idx) => {
      const key = `${keyPrefix}-${idx}`;
      if (typeof span === 'string') return <span key={key}>{span}</span>;
      if ('strong' in span) {
        return (
          <strong key={key} className="font-semibold" style={{ color: 'var(--ink)' }}>
            {span.strong}
          </strong>
        );
      }
      if ('code' in span) {
        const keepTogether = !/\s/.test(span.code) && span.code.length <= 24;
        return (
          <code
            key={key}
            className={`font-mono-tech rounded border px-1.5 py-0.5 text-[0.875em] break-words${
              keepTogether ? ' md:whitespace-nowrap' : ''
            }`}
            style={{
              backgroundColor: 'var(--panel-2)',
              borderColor: 'var(--line)',
              color: 'var(--ink)',
            }}
          >
            {span.code}
          </code>
        );
      }
      return (
        <a
          key={key}
          href={docsTargetToHash(span.link.pageId, span.link.sectionId)}
          onClick={(e) => {
            e.preventDefault();
            onNavigateDoc(span.link.pageId, span.link.sectionId);
          }}
          className="font-medium underline underline-offset-2 decoration-[var(--accent-line)] hover:decoration-[var(--accent)] transition-colors"
          style={{ color: 'var(--accent)' }}
        >
          {span.link.label}
        </a>
      );
    });

  const renderBlock = (block: DocBlock, key: string): ReactNode => {
    switch (block.type) {
      case 'p':
        return (
          <p key={key} className="mt-4 text-[0.9375rem] leading-[1.7]" style={{ color: 'var(--ink-2)' }}>
            {renderInline(block.content, key)}
          </p>
        );
      case 'ul':
        return (
          <ul key={key} className="mt-4 space-y-2.5 pl-1">
            {block.items.map((item, idx) => (
              <li
                key={`${key}-li-${idx}`}
                className="flex items-start gap-3 text-[0.9375rem] leading-[1.65]"
                style={{ color: 'var(--ink-2)' }}
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.6em] h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
                <span className="min-w-0">{renderInline(item, `${key}-li-${idx}`)}</span>
              </li>
            ))}
          </ul>
        );
      case 'ol':
        return (
          <ol key={key} className="mt-4 space-y-2.5 pl-5 list-decimal" style={{ color: 'var(--ink-2)' }}>
            {block.items.map((item, idx) => (
              <li
                key={`${key}-oli-${idx}`}
                className="pl-1 text-[0.9375rem] leading-[1.65] marker:font-semibold marker:text-[var(--ink)]"
              >
                {renderInline(item, `${key}-oli-${idx}`)}
              </li>
            ))}
          </ol>
        );
      case 'table':
        return (
          <div key={key} className="my-5">
            {/* Мобильный вид (< md): чистые вертикальные карточки без горизонтального скролла */}
            <div className="md:hidden space-y-3">
              {block.rows.map((row, rIdx) => (
                <div
                  key={`${key}-card-${rIdx}`}
                  className="rounded-lg border p-3.5"
                  style={{
                    backgroundColor: 'var(--panel)',
                    borderColor: 'var(--line)',
                  }}
                >
                  {row.map((cell, cIdx) => (
                    <div
                      key={`${key}-card-${rIdx}-c-${cIdx}`}
                      className={cIdx > 0 ? 'mt-2.5 pt-2.5 border-t' : ''}
                      style={cIdx > 0 ? { borderColor: 'var(--line)' } : undefined}
                    >
                      {(cIdx > 0 || block.headers.length >= 3) && block.headers[cIdx] && (
                        <div
                          className="text-[0.6875rem] font-semibold uppercase tracking-wide mb-1"
                          style={{ color: 'var(--ink-4)' }}
                        >
                          {block.headers[cIdx]}
                        </div>
                      )}
                      <div
                        className={`min-w-0 break-words leading-relaxed ${
                          cIdx === 0 ? 'text-sm font-semibold' : 'text-[0.84375rem]'
                        }`}
                        style={{ color: cIdx === 0 ? 'var(--ink)' : 'var(--ink-2)' }}
                      >
                        {renderInline(cell, `${key}-card-${rIdx}-c-${cIdx}`)}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Десктопный вид (>= md): классическая таблица Deckhouse */}
            <div
              className="hidden md:block overflow-x-auto rounded-lg border"
              style={{
                backgroundColor: 'var(--panel)',
                borderColor: 'var(--line)',
              }}
            >
              <table className="w-full border-collapse text-left text-[0.84375rem]">
                <thead>
                  <tr
                    className="border-b"
                    style={{
                      backgroundColor: 'var(--sidebar-bg)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    {block.headers.map((header, idx) => (
                      <th
                        key={`${key}-th-${idx}`}
                        className="px-4 py-3 font-display font-bold text-[0.8125rem] whitespace-nowrap"
                        style={{ color: 'var(--ink)' }}
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {block.rows.map((row, rIdx) => (
                    <tr key={`${key}-r-${rIdx}`} className="align-top">
                      {row.map((cell, cIdx) => (
                        <td
                          key={`${key}-r-${rIdx}-c-${cIdx}`}
                          className="px-4 py-3 leading-relaxed break-words"
                          style={{ color: 'var(--ink-2)' }}
                        >
                          {renderInline(cell, `${key}-r-${rIdx}-c-${cIdx}`)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'code':
        return (
          <DocsCodeBlock
            key={key}
            code={block.code}
            language={block.language}
            title={block.title}
          />
        );
      case 'callout': {
        const toneStyles =
          block.tone === 'warn'
            ? {
                border: 'var(--warn-line)',
                bg: 'var(--warn-soft)',
                iconColor: 'var(--warn)',
                Icon: AlertTriangle,
              }
            : block.tone === 'tip'
              ? {
                  border: 'var(--ok-line)',
                  bg: 'var(--ok-soft)',
                  iconColor: 'var(--ok)',
                  Icon: Lightbulb,
                }
              : {
                  border: 'var(--accent-line)',
                  bg: 'var(--accent-soft)',
                  iconColor: 'var(--accent)',
                  Icon: Info,
                };
        const Icon = toneStyles.Icon;
        return (
          <div
            key={key}
            role="note"
            className="my-5 rounded-lg border p-4 sm:px-5 sm:py-4 flex items-start gap-3.5"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: toneStyles.border,
            }}
          >
            <div
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
              style={{ backgroundColor: toneStyles.bg, color: toneStyles.iconColor }}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 text-sm leading-[1.65]" style={{ color: 'var(--ink-2)' }}>
              {block.title && (
                <p className="font-display font-bold mb-1" style={{ color: 'var(--ink)' }}>
                  {block.title}
                </p>
              )}
              <p>{renderInline(block.content, `${key}-callout`)}</p>
            </div>
          </div>
        );
      }
      case 'diagram':
        return <DocsDiagrams key={key} id={block.id} caption={block.caption} />;
      case 'screenshot':
        return (
          <DocsScreenshot
            key={key}
            src={block.src}
            alt={block.alt}
            caption={block.caption}
            label={block.label}
          />
        );
    }
  };

  return (
    <div style={{ backgroundColor: 'var(--panel)' }}>
      {/* Мобильная / планшетная панель с меню разделов и поиском */}
      <div
        className="xl:hidden border-b sticky top-16 z-30"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto max-w-[90rem] px-4 sm:px-6 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line-2)',
              color: 'var(--ink)',
            }}
            aria-label="Открыть разделы документации"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
            <span>Разделы</span>
          </button>
          <div className="flex-1 min-w-0 max-w-md ml-auto">
            <DocsSearchBox onSelectResult={onNavigateDoc} />
          </div>
          <a
            href="./docs/RemoteLab-Documentation.pdf"
            download="RemoteLab-Documentation.pdf"
            aria-label="Скачать документацию в PDF"
            title="Скачать PDF"
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-2 text-xs font-medium shrink-0 transition-colors hover:bg-[var(--accent-soft)]"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line-2)',
              color: 'var(--accent)',
            }}
          >
            <FileDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>PDF</span>
          </a>
        </div>
      </div>

      {/* Мобильный слайд-овер для дерева разделов */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0b1320]/40 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Мобильное меню документации"
            className="relative z-10 w-[300px] max-w-[85vw] h-full overflow-y-auto px-5 py-4 border-r shadow-xl flex flex-col"
            style={{
              backgroundColor: 'var(--sidebar-bg)',
              borderColor: 'var(--line)',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--line)' }}>
              <span className="font-display text-sm font-bold" style={{ color: 'var(--ink)' }}>
                Документация
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Закрыть меню"
                className="p-1.5 rounded-md cursor-pointer"
                style={{ color: 'var(--ink-2)' }}
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1">
              <DocsSidebar
                activePageId={page.id}
                onSelectPage={(id) => {
                  onNavigateDoc(id);
                  setMobileNavOpen(false);
                }}
              />
            </div>
          </aside>
        </div>
      )}

      {/* Основная 3-колоночная сетка в духе Deckhouse */}
      <div className="mx-auto max-w-[90rem] px-4 sm:px-6 lg:px-8 flex items-start gap-0">
        {/* Левая колонка: дерево навигации */}
        <aside
          aria-label="Разделы документации"
          className="hidden lg:block w-[14.75rem] xl:w-[15.75rem] shrink-0 sticky top-[calc(4rem+1px)] max-h-[calc(100vh-4rem-1px)] overflow-y-auto border-r"
          style={{
            borderColor: 'var(--line)',
            backgroundColor: 'var(--panel)',
          }}
        >
          <DocsSidebar
            activePageId={page.id}
            onSelectPage={(id) => onNavigateDoc(id)}
          />
        </aside>

        {/* Центральная колонка: контент статьи */}
        <article className="min-w-0 flex-1 py-8 sm:py-10 lg:px-8 xl:px-12">
          {/* Хлебные крошки */}
          <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-1.5 text-[0.78125rem]">
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${crumb.label}-${idx}`} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <span aria-hidden="true" style={{ color: 'var(--ink-4)' }}>
                      /
                    </span>
                  )}
                  {crumb.pageId && !isLast ? (
                    <a
                      href={docsTargetToHash(crumb.pageId)}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigateDoc(crumb.pageId!);
                      }}
                      className="hover:underline"
                      style={{ color: 'var(--accent)' }}
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span style={{ color: isLast ? 'var(--ink-3)' : 'var(--ink-4)' }}>
                      {crumb.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>

          {/* Заголовок страницы */}
          <h1
            className="mt-4 font-display font-extrabold tracking-[-0.025em]"
            style={{
              color: 'var(--ink)',
              fontSize: 'clamp(1.85rem, 3vw, 2.5rem)',
              lineHeight: 1.15,
            }}
          >
            {page.title}
          </h1>

          <p className="mt-4 text-base leading-[1.68] max-w-3xl" style={{ color: 'var(--ink-2)' }}>
            {page.summary}
          </p>

          {/* Вводные блоки до первого раздела */}
          {page.intro && page.intro.length > 0 && (
            <div className="mt-4 max-w-3xl">
              {page.intro.map((block, idx) => renderBlock(block, `${page.id}-intro-${idx}`))}
            </div>
          )}

          {/* Секции */}
          <div className="mt-8 space-y-10 max-w-4xl">
            {page.sections.map((section) => {
              const isSub = section.level === 3;
              const isCopied = copiedAnchorId === section.id;
              return (
                <section key={section.id} id={section.id} className="scroll-mt-24">
                  <div className="group flex items-center gap-2">
                    {isSub ? (
                      <h3
                        className="font-display text-[1.15rem] font-bold tracking-[-0.015em]"
                        style={{ color: 'var(--ink)' }}
                      >
                        {section.title}
                      </h3>
                    ) : (
                      <h2
                        className="font-display text-[1.45rem] sm:text-[1.6rem] font-bold tracking-[-0.02em]"
                        style={{ color: 'var(--ink)' }}
                      >
                        {section.title}
                      </h2>
                    )}
                    <button
                      type="button"
                      onClick={() => handleCopyAnchor(section.id)}
                      aria-label={`Скопировать ссылку на раздел ${section.title}`}
                      className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity rounded p-1 cursor-pointer"
                      style={{ color: isCopied ? 'var(--ok)' : 'var(--ink-4)' }}
                    >
                      {isCopied ? (
                        <Check className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Link2 className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {section.blocks.map((block, bIdx) =>
                    renderBlock(block, `${page.id}-${section.id}-${bIdx}`),
                  )}
                </section>
              );
            })}
          </div>

          {/* Нижняя навигация Предыдущий / Следующий (как у Deckhouse) */}
          <nav
            aria-label="Переход между разделами"
            className="mt-12 pt-6 border-t max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-4"
            style={{ borderColor: 'var(--line)' }}
          >
            <div>
              {prev && (
                <button
                  type="button"
                  onClick={() => onNavigateDoc(prev.id)}
                  className="w-full h-full flex items-center justify-start gap-3 rounded-md border px-4 py-3 text-left transition-colors cursor-pointer hover:bg-[var(--accent-soft)]"
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex flex-col">
                    <span className="text-[0.6875rem] font-medium leading-tight" style={{ color: 'var(--ink-3)' }}>
                      {prev.groupTitle ?? 'Предыдущий раздел'}
                    </span>
                    <span className="text-[0.84375rem] font-semibold leading-snug">
                      {prev.title}
                    </span>
                  </span>
                </button>
              )}
            </div>
            <div>
              {next && (
                <button
                  type="button"
                  onClick={() => onNavigateDoc(next.id)}
                  className="w-full h-full flex items-center justify-end gap-3 rounded-md border px-4 py-3 text-right transition-colors cursor-pointer hover:bg-[var(--accent-soft)]"
                  style={{
                    borderColor: 'var(--accent)',
                    color: 'var(--accent)',
                  }}
                >
                  <span className="min-w-0 flex flex-col">
                    <span className="text-[0.6875rem] font-medium leading-tight" style={{ color: 'var(--ink-3)' }}>
                      {next.groupTitle ?? 'Следующий раздел'}
                    </span>
                    <span className="text-[0.84375rem] font-semibold leading-snug">
                      {next.title}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </nav>
        </article>

        {/* Правая колонка: поиск (без overflow-clip для выпадающего списка) + прокручиваемое оглавление */}
        <aside
          aria-label="Поиск и оглавление"
          className="hidden xl:flex flex-col w-[15.5rem] shrink-0 sticky top-[calc(4rem+1px)] max-h-[calc(100vh-4rem-1px)] pt-8 pb-6 pl-5 z-20"
        >
          <div className="shrink-0">
            <DocsSearchBox onSelectResult={onNavigateDoc} />
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto pr-1">
            <DocsToc
              pageId={page.id}
              sections={page.sections}
              onJump={(targetSectionId) => onNavigateDoc(page.id, targetSectionId)}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
