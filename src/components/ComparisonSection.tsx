import { ArrowRight, Check, Minus, X } from 'lucide-react';
import { COMPARISON_ROWS, type ComparisonSupport } from '../data/siteData';
import { Reveal } from './Reveal';

interface ComparisonSectionProps {
  onRequestDemo: () => void;
  onOpenDocs: () => void;
}

function SupportCell({ status, note }: { status: ComparisonSupport; note?: string }) {
  if (status === 'yes') {
    return (
      <span
        className="inline-flex items-center justify-center gap-1.5"
        aria-label="Поддерживается"
      >
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border"
          style={{
            backgroundColor: 'var(--ok-soft)',
            borderColor: 'var(--ok-line)',
            color: 'var(--ok)',
          }}
        >
          <Check className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
        </span>
        <span className="sr-only">Да</span>
      </span>
    );
  }

  if (status === 'partial') {
    return (
      <span className="inline-flex flex-col items-center justify-center gap-0.5">
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border"
          style={{
            backgroundColor: 'var(--warn-soft)',
            borderColor: 'var(--warn-line)',
            color: 'var(--warn)',
          }}
          title={note || 'Частично'}
        >
          <Minus className="w-3.5 h-3.5 stroke-[2.7]" aria-hidden="true" />
        </span>
        {note && (
          <span className="text-[0.6875rem] leading-tight text-center" style={{ color: 'var(--warn)' }}>
            {note}
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center justify-center"
      aria-label="Не поддерживается"
    >
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded-full border"
        style={{
          backgroundColor: 'var(--panel-2)',
          borderColor: 'var(--line-2)',
          color: 'var(--ink-4)',
        }}
      >
        <X className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
      </span>
      <span className="sr-only">Нет</span>
    </span>
  );
}

export function ComparisonSection({ onRequestDemo, onOpenDocs }: ComparisonSectionProps) {
  return (
    <section className="py-12 sm:py-16" aria-labelledby="comparison-heading">
      <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-3xl">
          <h2
            id="comparison-heading"
            className="font-display font-extrabold tracking-[-0.025em] text-balance"
            style={{
              color: 'var(--ink)',
              fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
              lineHeight: 1.14,
            }}
          >
            RemoteLab vs Классические VPN и PAM
          </h2>
        </Reveal>

        {/* Таблица сравнения */}
        <Reveal delayMs={60}>
          <div
            className="mt-8 overflow-x-auto rounded-lg border w-full max-w-full"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line-2)',
            }}
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr
                  className="border-b"
                  style={{
                    backgroundColor: 'var(--panel-2)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <th
                    scope="col"
                    className="py-3.5 sm:py-4 px-3.5 sm:px-6 text-xs sm:text-sm font-semibold"
                    style={{ color: 'var(--ink-2)' }}
                  >
                    Возможности
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 sm:py-4 px-2 sm:px-6 text-center text-[0.6875rem] sm:text-sm font-display font-bold w-[4.75rem] sm:w-44 md:w-52 border-l"
                    style={{
                      color: 'var(--accent)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    RemoteLab
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 sm:py-4 px-2 sm:px-6 text-center text-[0.6875rem] sm:text-sm font-semibold w-[5.25rem] sm:w-48 md:w-56 border-l"
                    style={{
                      color: 'var(--ink-3)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    VPN / PAM
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row, idx) => (
                  <tr
                    key={row.feature}
                    className={`transition-colors hover:bg-[var(--panel-2)]/70${
                      idx < COMPARISON_ROWS.length - 1 ? ' border-b' : ''
                    }`}
                    style={{ borderColor: 'var(--line)' }}
                  >
                    <td
                      className="py-3 sm:py-4 px-3 sm:px-6 text-[0.78125rem] sm:text-[0.9375rem] leading-snug break-words"
                      style={{ color: 'var(--ink)' }}
                    >
                      {row.feature}
                    </td>
                    <td
                      className="py-3 sm:py-4 px-2 sm:px-6 text-center align-middle border-l"
                      style={{
                        backgroundColor: 'rgba(26, 74, 209, 0.025)',
                        borderColor: 'var(--line)',
                      }}
                    >
                      <SupportCell status={row.remoteLab} />
                    </td>
                    <td
                      className="py-3 sm:py-4 px-2 sm:px-6 text-center align-middle border-l"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <SupportCell status={row.classic} note={row.classicNote} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Финальная лаконичная полоса конверсии */}
        <Reveal delayMs={80}>
          <div
            className="rl-card-lift mt-12 chamfer-card border p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line-2)',
            }}
          >
            <div className="max-w-2xl">
              <h3
                className="font-display font-extrabold text-xl sm:text-2xl tracking-[-0.02em]"
                style={{ color: 'var(--ink)' }}
              >
                Готовы подключить пилотную площадку?
              </h3>
              <p className="mt-2 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Покажем работу RemoteLab на живом оборудовании, разберём схему вашей сети и подготовим
                автономный пилот в вашем контуре.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onRequestDemo}
                className="group chamfer-btn inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent-strong)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--accent)';
                }}
              >
                Запросить демо
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
