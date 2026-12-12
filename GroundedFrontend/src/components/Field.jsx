// One labelled input with an inline error message.
export default function Field({ label, error, className = '', ...inputProps }) {
  return (
    <label
      className={`flex flex-col gap-2 text-[0.85rem] font-semibold text-roast ${className}`}
    >
      {label}
      <input
        {...inputProps}
        aria-invalid={Boolean(error)}
        className={`
          rounded-[10px] border-[1.5px] bg-cream px-3.5 py-3
          font-body text-[0.96rem] font-normal text-espresso
          focus:border-olive focus:outline-none
          ${error ? 'border-red-700' : 'border-beigeDark'}
        `}
      />
      {error && (
        <span role="alert" className="text-[0.78rem] font-normal text-red-700">
          {error}
        </span>
      )}
    </label>
  );
}