import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { validateDemoForm, type DemoFormInput } from '../utils/flows';

interface DemoModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM: DemoFormInput = {
  name: '',
  organization: '',
  email: '',
  sitesCount: '1–5 площадок',
  comment: '',
};

export function DemoModal({ open, onClose }: DemoModalProps) {
  const [form, setForm] = useState<DemoFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof DemoFormInput, string>>>({});
  const [submitted, setSubmitted] = useState<DemoFormInput | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleClose = () => {
    setErrors({});
    setSubmitted(null);
    onClose();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateDemoForm(form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitted({ ...form });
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
                    {submitted.organization}» и свяжемся по адресу {submitted.email}.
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
            <div>
              <label
                htmlFor="demo-name"
                className="block text-xs font-semibold mb-1.5"
                style={{ color: 'var(--ink-2)' }}
              >
                Имя и фамилия *
              </label>
              <input
                id="demo-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Алексей Смирнов"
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
                  htmlFor="demo-email"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Рабочий email *
                </label>
                <input
                  id="demo-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, email: e.target.value }));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="engineer@company.ru"
                  className="w-full rounded-md px-3.5 py-2.5 text-sm border transition-colors"
                  style={{
                    backgroundColor: 'var(--field-bg)',
                    borderColor: errors.email ? 'var(--bad-line)' : 'var(--field-line)',
                    color: 'var(--ink)',
                  }}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium" style={{ color: 'var(--bad)' }} role="alert">
                    {errors.email}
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

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2.5 text-sm font-medium rounded-md border cursor-pointer"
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
                className="chamfer-btn px-6 py-2.5 text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-ink)',
                }}
              >
                Отправить заявку
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
