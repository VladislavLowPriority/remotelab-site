import { ArrowDown, Check } from 'lucide-react';
import { CAPABILITIES, SCENARIOS, type CapabilityItem } from '../data/siteData';
import { Reveal } from './Reveal';
import {
  CapAuditOnpremIcon,
  CapControllersIcon,
  CapReverseTunnelIcon,
  CapScheduleRbacIcon,
  CapTicketsIcon,
  CapVideoPtzIcon,
} from './TechIcons';

interface CapabilitiesAndScenariosProps {
  onJumpToArchitecture: () => void;
}

const CAPABILITY_ART: Record<CapabilityItem['icon'], typeof CapReverseTunnelIcon> = {
  shield: CapReverseTunnelIcon,
  cpu: CapControllersIcon,
  key: CapTicketsIcon,
  video: CapVideoPtzIcon,
  clock: CapScheduleRbacIcon,
  fileCheck: CapAuditOnpremIcon,
};

export function CapabilitiesAndScenarios({
  onJumpToArchitecture,
}: CapabilitiesAndScenariosProps) {
  return (
    <>
      {/* Блок возможностей: чистая сетка с фирменными стилизованными иллюстрациями */}
      <section className="py-12 sm:py-16" aria-labelledby="capabilities-heading">
        <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2
              id="capabilities-heading"
              className="max-w-2xl font-display font-extrabold tracking-[-0.025em] text-balance"
              style={{
                color: 'var(--ink)',
                fontSize: 'clamp(1.75rem, 3vw, 2.35rem)',
                lineHeight: 1.14,
              }}
            >
              Безопасный доступ к оборудованию без смены процессов
            </h2>

            <button
              type="button"
              onClick={onJumpToArchitecture}
              className="group inline-flex items-center gap-2.5 self-start sm:self-end py-1 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              <span className="border-b border-transparent group-hover:border-current transition-colors">
                Как это работает
              </span>
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform group-hover:translate-y-0.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </Reveal>

          <div className="mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CAPABILITIES.map((item, idx) => {
              const Art = CAPABILITY_ART[item.icon];
              return (
                <Reveal key={item.id} delayMs={(idx % 3) * 70} className="h-full">
                  <article
                    className="rl-card-lift h-full rounded-lg flex flex-col p-6 border"
                    style={{
                      backgroundColor: 'var(--panel)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    <div className="mb-4">
                      <Art className="w-11 h-11" />
                    </div>
                    <h3
                      className="font-display text-lg font-bold leading-snug"
                      style={{ color: 'var(--ink)' }}
                    >
                      {item.title}
                    </h3>
                    <p
                      className="mt-2.5 text-sm sm:text-[0.9375rem] leading-relaxed"
                      style={{ color: 'var(--ink-2)' }}
                    >
                      {item.description}
                    </p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Сценарии применения: контрастный скошенный архитектурный блок */}
      <section className="py-6 sm:py-10" aria-labelledby="scenarios-heading">
        <div className="mx-auto max-w-[77.5rem] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div
              className="chamfer-section p-[1px]"
              style={{ backgroundColor: 'var(--line-2)' }}
            >
              <div
                className="chamfer-section relative overflow-hidden p-7 sm:p-10 lg:p-12"
                style={{
                  backgroundColor: 'var(--bg-sunken)',
                }}
              >
                <h2
                  id="scenarios-heading"
                  className="font-display font-extrabold tracking-[-0.025em]"
                  style={{
                    color: 'var(--ink)',
                    fontSize: 'clamp(1.75rem, 2.8vw, 2.25rem)',
                    lineHeight: 1.14,
                  }}
                >
                  Сценарии применения
                </h2>

                <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {SCENARIOS.map((scenario, idx) => (
                    <Reveal key={scenario.id} delayMs={idx * 80} className="h-full">
                      <article
                        className="rl-card-lift h-full rounded-lg p-6 border flex flex-col"
                        style={{
                          backgroundColor: 'var(--panel)',
                          borderColor: 'var(--line)',
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                            style={{
                              backgroundColor: 'var(--accent-soft)',
                              color: 'var(--accent)',
                            }}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="text-xs font-medium" style={{ color: 'var(--ink-3)' }}>
                              {scenario.audience}
                            </p>
                            <h3
                              className="mt-1 font-display text-base sm:text-[1.0625rem] font-bold leading-snug"
                              style={{ color: 'var(--ink)' }}
                            >
                              {scenario.title}
                            </h3>
                          </div>
                        </div>
                        <p
                          className="mt-3.5 pl-9 text-sm leading-relaxed"
                          style={{ color: 'var(--ink-2)' }}
                        >
                          {scenario.description}
                        </p>
                      </article>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
