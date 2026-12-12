import Field from './Field.jsx';
import {
  BANKS,
  PAYMENT_METHODS,
  WALLETS,
  formatCardNumber,
  formatExpiry,
} from '../utils/checkout.js';

// IMPORTANT: this collects card details only to demonstrate the screen.
// Never send or store them yourself. For real payments use a gateway
// (Razorpay, Stripe...) whose hosted checkout collects card data for you.
export default function PaymentMethods({ method, onMethodChange, details, onDetailsChange, errors }) {
  const set = (key) => (e) => onDetailsChange({ ...details, [key]: e.target.value });

  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label="Payment method">
      {PAYMENT_METHODS.map((m) => {
        const selected = method === m.id;
        return (
          <div
            key={m.id}
            className={`
              rounded-[18px] border-[1.5px] transition-colors duration-200
              ${selected ? 'border-olive bg-cream' : 'border-line bg-paper'}
            `}
          >
            <label className="flex cursor-pointer items-center gap-4 p-4">
              <input
                type="radio"
                name="payment-method"
                value={m.id}
                checked={selected}
                onChange={() => onMethodChange(m.id)}
                className="h-4 w-4 accent-olive"
              />
              <span>
                <span className="block text-[0.98rem] font-semibold text-espresso">
                  {m.title}
                </span>
                <span className="block text-[0.8rem] text-roastLight">{m.hint}</span>
              </span>
            </label>

            {selected && (
              <div className="border-t border-line px-4 pb-5 pt-4">
                {m.id === 'upi' && (
                  <Field
                    label="UPI ID"
                    placeholder="yourname@bank"
                    autoComplete="off"
                    value={details.upiId}
                    onChange={set('upiId')}
                    error={errors.upiId}
                  />
                )}

                {m.id === 'card' && <CardFields details={details} set={set} onDetailsChange={onDetailsChange} errors={errors} />}

                {m.id === 'netbanking' && (
                  <ChoiceGrid
                    legend="Choose your bank"
                    options={BANKS}
                    value={details.bank}
                    onChange={(bank) => onDetailsChange({ ...details, bank })}
                    error={errors.bank}
                  />
                )}

                {m.id === 'wallet' && (
                  <ChoiceGrid
                    legend="Choose a wallet"
                    options={WALLETS}
                    value={details.wallet}
                    onChange={(wallet) => onDetailsChange({ ...details, wallet })}
                    error={errors.wallet}
                  />
                )}

                {m.id === 'cod' && (
                  <p className="text-[0.88rem] text-roast">
                    Pay the courier in cash or by UPI when your order arrives.
                    Please keep the exact amount ready.
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function CardFields({ details, onDetailsChange, errors }) {
  return (
    <div className="flex flex-col gap-4">
      <Field
        label="Card number"
        inputMode="numeric"
        autoComplete="cc-number"
        placeholder="1234 5678 9012 3456"
        value={details.cardNumber}
        onChange={(e) => onDetailsChange({ ...details, cardNumber: formatCardNumber(e.target.value) })}
        error={errors.cardNumber}
      />
      <Field
        label="Name on card"
        autoComplete="cc-name"
        value={details.cardName}
        onChange={(e) => onDetailsChange({ ...details, cardName: e.target.value })}
        error={errors.cardName}
      />
      <div className="grid grid-cols-2 gap-4">
        <Field
          label="Expiry (MM/YY)"
          inputMode="numeric"
          autoComplete="cc-exp"
          placeholder="08/29"
          value={details.expiry}
          onChange={(e) => onDetailsChange({ ...details, expiry: formatExpiry(e.target.value) })}
          error={errors.expiry}
        />
        <Field
          label="CVV"
          inputMode="numeric"
          autoComplete="cc-csc"
          type="password"
          maxLength={4}
          value={details.cvv}
          onChange={(e) => onDetailsChange({ ...details, cvv: e.target.value.replace(/\D/g, '') })}
          error={errors.cvv}
        />
      </div>
    </div>
  );
}

function ChoiceGrid({ legend, options, value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-3 text-[0.85rem] font-semibold text-roast">{legend}</legend>
      <div className="grid grid-cols-2 gap-2.5 [@media(max-width:480px)]:grid-cols-1">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={value === option}
            onClick={() => onChange(option)}
            className={`
              rounded-xl border-[1.5px] px-4 py-3 text-left text-[0.9rem] font-medium
              transition-colors duration-200
              ${
                value === option
                  ? 'border-espresso bg-espresso text-cream'
                  : 'border-beigeDark bg-transparent text-roast hover:border-olive'
              }
            `}
          >
            {option}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-[0.78rem] text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}