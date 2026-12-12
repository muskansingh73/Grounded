import { ORDER_STAGES } from '../utils/checkout.js';

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

const controlClass = `
  w-full rounded-[10px] border-[1.5px] bg-cream px-3.5 py-2.5
  font-body text-[0.92rem] font-normal text-espresso
  focus:border-olive focus:outline-none
`;
const labelClass = 'flex flex-col gap-2 text-[0.82rem] font-semibold text-roast';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-[clamp(1.6rem,2.6vw,2.1rem)]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-[60ch] text-[0.92rem] text-roast">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-[20px] border border-line bg-paper p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="text-[1.05rem]">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

// Plain text input with a label. `error` and `hint` are optional.
export function TextField({ label, error, hint, className = '', ...props }) {
  return (
    <label className={`${labelClass} ${className}`}>
      {label}
      <input
        {...props}
        aria-invalid={Boolean(error)}
        className={`${controlClass} ${error ? 'border-red-700' : 'border-beigeDark'}`}
      />
      {hint && !error && <span className="text-[0.75rem] font-normal text-roastLight">{hint}</span>}
      {error && <span role="alert" className="text-[0.75rem] font-normal text-red-700">{error}</span>}
    </label>
  );
}

export function TextAreaField({ label, error, hint, className = '', counter, ...props }) {
  return (
    <label className={`${labelClass} ${className}`}>
      <span className="flex items-center justify-between gap-3">
        {label}
        {counter}
      </span>
      <textarea
        {...props}
        aria-invalid={Boolean(error)}
        className={`${controlClass} resize-y ${error ? 'border-red-700' : 'border-beigeDark'}`}
      />
      {hint && !error && <span className="text-[0.75rem] font-normal text-roastLight">{hint}</span>}
      {error && <span role="alert" className="text-[0.75rem] font-normal text-red-700">{error}</span>}
    </label>
  );
}

export function SelectField({ label, children, className = '', ...props }) {
  return (
    <label className={`${labelClass} ${className}`}>
      {label}
      <select {...props} className={`${controlClass} border-beigeDark`}>
        {children}
      </select>
    </label>
  );
}

export function StatusBadge({ stage }) {
  const delivered = stage === ORDER_STAGES.length - 1;
  return (
    <span
      className={`
        inline-block whitespace-nowrap rounded-full px-3 py-1 text-[0.75rem] font-semibold
        ${delivered ? 'bg-olive text-cream' : 'bg-beige text-roast'}
      `}
    >
      {ORDER_STAGES[stage].title}
    </span>
  );
}

export function PaymentBadge({ status }) {
  const good = status === 'Paid';
  return (
    <span
      className={`
        inline-block whitespace-nowrap rounded-full px-3 py-1 text-[0.75rem] font-semibold
        ${good ? 'bg-oliveLight/40 text-oliveDark' : 'bg-beigeDark/50 text-roast'}
      `}
    >
      {status}
    </span>
  );
}