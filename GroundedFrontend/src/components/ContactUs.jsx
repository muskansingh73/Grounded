import { useState } from 'react';

const inputClass = `
  rounded-[10px] border-[1.5px] border-beigeDark bg-cream
  px-3.5 py-3
  font-body text-[0.96rem] text-espresso
  focus:border-olive focus:outline-none
`;
const labelClass = 'flex flex-col gap-2 text-[0.85rem] font-semibold text-roast';

export default function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    // Wire this up to your form handler / API route.
    setSubmitted(true);
  }

  return (
    <section id="contact" className="bg-cream py-24">
      <div
        className={`
          wrap grid gap-[60px]
          [grid-template-columns:0.9fr_1.1fr]
          [@media(max-width:860px)]:grid-cols-1
        `}
      >
        <ContactDetails />

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-[18px] rounded-[22px] border border-line bg-paper p-9"
        >
          {submitted ? <FormSuccess /> : <ContactForm />}
        </form>
      </div>
    </section>
  );
}

function ContactDetails() {
  const rows = [
    { label: 'Email', value: 'hello@grounded-coffee.com' },
    { label: 'Phone', value: '(312) 555-0148' },
    { label: 'Roastery', value: '214 Kinzie St, Chicago, IL' },
  ];

  return (
    <div>
      <p className="eyebrow">Get in touch</p>
      <h2 className="mt-2.5 max-w-[20ch] text-[clamp(1.7rem,2.8vw,2.2rem)]">
        Questions about an order, or just want to talk beans?
      </h2>
      <p className="mt-4 max-w-[40ch] text-roast">
        Our roasters answer support email most weekdays before noon —
        real people, no ticket numbers.
      </p>

      <ul className="mt-8 flex flex-col gap-3.5">
        {rows.map((row) => (
          <li key={row.label} className="border-t border-line pt-3.5 text-[0.98rem] text-espresso">
            <span className="mb-1 block text-[0.76rem] font-semibold text-oliveDark">
              {row.label}
            </span>
            {row.value}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContactForm() {
  return (
    <>
      <div
        className={`
          grid grid-cols-2 gap-[18px]
          [@media(max-width:860px)]:grid-cols-1
        `}
      >
        <label className={labelClass}>
          Name
          <input className={inputClass} type="text" name="name" required />
        </label>
        <label className={labelClass}>
          Email
          <input className={inputClass} type="email" name="email" required />
        </label>
      </div>

      <label className={labelClass}>
        Message
        <textarea className={`${inputClass} resize-y`} name="message" rows="5" required />
      </label>

      <button type="submit" className="btn btn-primary self-start">
        Send message
      </button>
    </>
  );
}

function FormSuccess() {
  return (
    <div>
      <h3 className="text-[1.3rem]">Message sent.</h3>
      <p className="mt-2 text-roast">We&rsquo;ll get back to you within one business day.</p>
    </div>
  );
}
