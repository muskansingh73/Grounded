const steps = [
  {
    n: '01',
    title: 'Sourced direct',
    text: 'We visit the farms we buy from and pay well above commodity price.',
  },
  {
    n: '02',
    title: 'Roasted in small batches',
    text: '12kg drums, profiled to each bean, roasted within days of your order.',
  },
  {
    n: '03',
    title: 'Shipped within 48 hours',
    text: 'Sealed with a one-way valve so it stays fresh through the mail.',
  },
];

export default function PromoBanner() {
  return (
    <section className="bg-beige py-[90px]">
      <div className="wrap">
        <div>
          <p className="eyebrow">From farm to press</p>
          <h2 className="mt-2 max-w-[20ch] text-[clamp(1.8rem,3vw,2.3rem)]">
            How your bag gets to you
          </h2>
        </div>

        <StepGrid />
        <SubscribeCta />
      </div>
    </section>
  );
}

function StepGrid() {
  return (
    <div
      className={`
        mt-12 grid gap-[30px]
        grid-cols-3
        [@media(max-width:820px)]:grid-cols-1
      `}
    >
      {steps.map((step) => (
        <div key={step.n} className="rounded-[20px] border border-line bg-cream px-[26px] py-7">
          <span className="font-display text-[1.6rem] text-olive">{step.n}</span>
          <h3 className="mt-3.5 text-[1.1rem]">{step.title}</h3>
          <p className="mt-2.5 text-[0.92rem] text-roast">{step.text}</p>
        </div>
      ))}
    </div>
  );
}

function SubscribeCta() {
  return (
    <div
      className={`
        mt-14 flex flex-wrap items-center justify-between gap-7
        rounded-3xl bg-espresso px-11 py-10
        [@media(max-width:560px)]:flex-col [@media(max-width:560px)]:items-start
      `}
    >
      <div>
        <h3 className="max-w-[24ch] text-[1.3rem] text-cream">
          Never run out. Subscribe and save 15%.
        </h3>
        <p className="mt-2 text-[0.92rem] text-cream/75">
          Pick your beans and a delivery rhythm — pause or cancel anytime.
        </p>
      </div>
      <a href="#featured" className="btn btn-cream">
        Start a subscription
      </a>
    </div>
  );
}
