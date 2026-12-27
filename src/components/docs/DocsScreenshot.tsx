import { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

interface DocsScreenshotProps {
  src: string;
  alt: string;
  caption: string;
  label?: string;
}

export function DocsScreenshot({ src, alt, caption, label }: DocsScreenshotProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <figure className="my-6">
      <div
        className="overflow-hidden rounded-lg border transition-colors"
        style={{
          backgroundColor: 'var(--panel)',
          borderColor: 'var(--line)',
        }}
      >
        <div
          className="flex items-center justify-between gap-3 border-b px-3.5 py-2"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--line)',
          }}
        >
          <span
            className="min-w-0 truncate font-mono-tech text-[0.71875rem] font-medium"
            style={{ color: 'var(--ink-3)' }}
          >
            {label ?? alt}
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={`Увеличить скриншот: ${label ?? alt}`}
            title="Открыть крупнее"
            className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer hover:bg-[var(--panel-2)]"
            style={{
              borderColor: 'var(--line-2)',
              color: 'var(--ink-3)',
              backgroundColor: 'var(--panel)',
            }}
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="block w-full cursor-zoom-in text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          aria-label={`Открыть скриншот крупнее: ${alt}`}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="block h-auto w-full"
          />
        </button>
      </div>

      <figcaption
        className="mt-2.5 text-[0.8125rem] leading-relaxed"
        style={{ color: 'var(--ink-3)' }}
      >
        {caption}
      </figcaption>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={label ?? alt}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0b1320]/75 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-[85rem] max-h-[92vh] flex flex-col overflow-hidden rounded-lg border shadow-2xl"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: 'var(--line)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="flex items-center justify-between gap-4 border-b px-4 py-2.5 shrink-0"
              style={{
                backgroundColor: 'var(--sidebar-bg)',
                borderColor: 'var(--line)',
              }}
            >
              <span
                className="min-w-0 truncate font-mono-tech text-xs font-medium"
                style={{ color: 'var(--ink)' }}
              >
                {label ?? alt}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Закрыть просмотр"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border cursor-pointer hover:bg-[var(--panel-2)]"
                style={{
                  borderColor: 'var(--line-2)',
                  color: 'var(--ink-2)',
                  backgroundColor: 'var(--panel)',
                }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-auto p-2 sm:p-3 bg-[var(--panel-2)] flex items-center justify-center">
              <img
                src={src}
                alt={alt}
                className="max-w-full max-h-[78vh] w-auto h-auto rounded border"
                style={{ borderColor: 'var(--line)' }}
              />
            </div>
            <div
              className="border-t px-4 py-2.5 text-[0.8125rem] shrink-0"
              style={{
                borderColor: 'var(--line)',
                color: 'var(--ink-2)',
                backgroundColor: 'var(--panel)',
              }}
            >
              {caption}
            </div>
          </div>
        </div>
      )}
    </figure>
  );
}
