import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import {
  formatContactInput,
  isValidEmail,
  validateDemoForm,
  type DemoFormInput,
} from '../utils/flows';

// Анонимный hash-эндпоинт FormSubmit (открытая почта в коде не хранится)
const DEMO_FORM_ENDPOINT = 'https://formsubmit.co/ajax/6bae780ed61da046b866a869b0b1a790';

interface DemoModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM: DemoFormInput = {
  name: '',
  organization: '',
  contact: '',
  sitesCount: '1–5 площадок',
  comment: '',
};

export function DemoModal({ open, onClose }: DemoModalProps) {
  const [form, setForm] = useState<DemoFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof DemoFormInput, string>>>({});
  const [submitted, setSubmitted] = useState<DemoFormInput | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [honey, setHoney] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, submitting]);

  if (!open) return null;

  const handleClose = () => {
    if (submitting) return;
    setErrors({});
    setSubmitted(null);
    setSubmitError(null);
    setSubmitting(false);
    setHoney('');
    onClose();
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    const result = validateDemoForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    const contactValue = form.contact.trim();
    const payload: Record<string, string> = {
      _subject: `Заявка на демо RemoteLab — ${form.organization.trim()}`,
      _template: 'table',
      _captcha: 'false',
      _honey: honey,
      name: form.name.trim(),
      organization: form.organization.trim(),
      contact: contactValue,
      scale: form.sitesCount,
      comment: form.comment.trim() || '—',
    };
    if (isValidEmail(contactValue)) {
      payload._replyto = contactValue;
    }

    const requestPromise = fetch(DEMO_FORM_ENDPOINT, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    }).then(
      async (response) => {
        const data = (await response.json().catch(() => null)) as
          | { success?: boolean | string; message?: string }
          | null;
        if (!response.ok) {
          return {
            ok: false as const,
            message:
              typeof data?.message === 'string' && /activat/i.test(data.message)
                ? 'Форма ожидает одноразовой активации владельцем сайта. Попробуйте отправить заявку чуть позже.'
                : 'Не удалось отправить заявку автоматически. Попробуйте ещё раз чуть позже.',
          };
        }
        return { ok: true as const };
      },
      () => ({
        ok: false as const,
        message: 'Ошибка соединения при отправке заявки. Проверьте интернет и попробуйте ещё раз.',
      }),
    );

    // Не ждём медленный SMTP-ответ FormSubmit: если за 800 мс нет мгновенной ошибки сети/4xx,
    // показываем успех, а запрос спокойно доходит в фоне благодаря keepalive: true.
    let earlyTimer: number | undefined;
    const earlyProceed = new Promise<{ ok: true }>((resolve) => {
      earlyTimer = window.setTimeout(() => resolve({ ok: true }), 800);
    });

    const outcome = await Promise.race([requestPromise, earlyProceed]);
    if (earlyTimer !== undefined) {
      window.clearTimeout(earlyTimer);
    }
    requestPromise.catch(() => undefined);

    setSubmitting(false);

    if (!outcome.ok) {
      setSubmitError(outcome.message);
      return;
    }

    setSubmitted({ ...form });
    setForm(INITIAL_FORM);
    setHoney('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(11, 19, 32, 0.48)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className="w-full max-w-lg chamfer-card border p-6 sm:p-7 shadow-xl"
        style={{
          backgroundColor: 'var(--drawer-bg)',
          borderColor: 'var(--line-2)',
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="demo-modal-title"
              className="font-display text-lg sm:text-xl font-bold leading-snug tracking-[-0.015em]"
              style={{ color: 'var(--ink)' }}
            >
              Запросить демонстрацию RemoteLab
            </h2>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--ink-3)' }}>
              Покажем работу HUB, RL EDGE и десктоп-клиента под ваш сценарий.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть окно"
            className="p-1.5 rounded-md transition-colors cursor-pointer"
            style={{ color: 'var(--ink-3)' }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-6">
            <div
              className="rounded-md border p-5"
              style={{
                backgroundColor: 'var(--ok-soft)',
                borderColor: 'var(--ok-line)',
              }}
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="w-5 h-5 shrink-0 mt-0.5"
                  style={{ color: 'var(--ok)' }}
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-display text-base font-bold" style={{ color: 'var(--ok)' }}>
                    Заявка на демонстрацию принята
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    Спасибо, {submitted.name}. Мы подготовим демонстрацию для организации «
                    {submitted.organization}» и свяжемся по указанному контакту: {submitted.contact}.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  handleClose();
                }}
                className="chamfer-btn px-5 py-2.5 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                Готово
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Скрытое поле защиты от спам-ботов */}
            <input
              type="text"
              name="_honey"
              value={honey}
              onChange={(e) => setHoney(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div>
              <label
                htmlFor="demo-name"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--ink-2)' }}
              >
                Как к Вам обращаться? *
              </label>
              <input
                id="demo-name"
                type="text"
                disabled={submitting}
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                className="w-full rounded-md px-3.5 py-2.5 text-sm border transition-colors"
                style={{
                  backgroundColor: 'var(--field-bg)',
                  borderColor: errors.name ? 'var(--bad-line)' : 'var(--field-line)',
                  color: 'var(--ink)',
                }}
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium" style={{ color: 'var(--bad)' }} role="alert">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="demo-org"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Организация *
                </label>
                <input
                  id="demo-org"
                  type="text"
                  disabled={submitting}
                  value={form.organization}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, organization: e.target.value }));
                    if (errors.organization)
                      setErrors((prev) => ({ ...prev, organization: undefined }));
                  }}
                  placeholder="Название компании"
                  className="w-full rounded-md px-3.5 py-2.5 text-sm border transition-colors"
                  style={{
                    backgroundColor: 'var(--field-bg)',
                    borderColor: errors.organization ? 'var(--bad-line)' : 'var(--field-line)',
                    color: 'var(--ink)',
                  }}
                />
                {errors.organization && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--bad)' }} role="alert">
                    {errors.organization}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="demo-contact"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Способ связи *
                </label>
                <input
                  id="demo-contact"
                  type="text"
                  disabled={submitting}
                  value={form.contact}
                  onChange={(e) => {
                    const nextContact = formatContactInput(e.target.value, form.contact);
                    setForm((prev) => ({ ...prev, contact: nextContact }));
                    if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                  }}
                  placeholder="Email, телефон или @telegram"
                  className="w-full rounded-md px-3.5 py-2.5 text-sm border transition-colors"
                  style={{
                    backgroundColor: 'var(--field-bg)',
                    borderColor: errors.contact ? 'var(--bad-line)' : 'var(--field-line)',
                    color: 'var(--ink)',
                  }}
                />
                {errors.contact && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--bad)' }} role="alert">
                    {errors.contact}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="demo-sites"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--ink-2)' }}
              >
                Масштаб внедрения
              </label>
              <select
                id="demo-sites"
                disabled={submitting}
                value={form.sitesCount}
                onChange={(e) => setForm((prev) => ({ ...prev, sitesCount: e.target.value }))}
                className="w-full rounded-md px-3.5 py-2.5 text-sm border"
                style={{
                  backgroundColor: 'var(--field-bg)',
                  borderColor: 'var(--field-line)',
                  color: 'var(--ink)',
                }}
              >
                <option value="1–5 площадок">1–5 площадок</option>
                <option value="6–20 площадок">6–20 площадок</option>
                <option value="Более 20 площадок">Более 20 площадок</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="demo-comment"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--ink-2)' }}
              >
                Кратко о задаче (необязательно)
              </label>
              <textarea
                id="demo-comment"
                rows={3}
                disabled={submitting}
                value={form.comment}
                onChange={(e) => setForm((prev) => ({ ...prev, comment: e.target.value }))}
                placeholder="Какие контроллеры, веб-интерфейсы или камеры планируете подключать"
                className="w-full rounded-md px-3.5 py-2.5 text-sm border resize-none"
                style={{
                  backgroundColor: 'var(--field-bg)',
                  borderColor: 'var(--field-line)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-md border px-3.5 py-2.5 flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed"
                style={{
                  backgroundColor: 'var(--bad-soft)',
                  borderColor: 'var(--bad-line)',
                  color: 'var(--bad)',
                }}
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p>{submitError}</p>
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={handleClose}
                className="px-4 py-2.5 text-sm font-medium rounded-md border cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--panel-2)',
                  borderColor: 'var(--line-2)',
                  color: 'var(--ink-2)',
                }}
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="chamfer-btn inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {submitting ? 'Отправка…' : 'Отправить заявку'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
