const reasons = [
  {
    title: 'Roasted to order',
    text: 'Beans leave the roaster within days of your order, never months before it.',
  },
  {
    title: 'Farmer-first sourcing',
    text: 'We visit every farm we buy from and pay well above commodity price.',
  },
  {
    title: 'Ground for your brew',
    text: 'Pick espresso, cappuccino, filter or cold brew and we grind to match.',
  },
  {
    title: 'No filler, no flavouring',
    text: 'Just coffee. Nothing blended in to cut cost or hide a weak roast.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="bg-cream py-[88px]">
      <div className="wrap">
        <div>
          <p className="eyebrow">Why Grounded</p>
          <h2 className="mt-2 max-w-[20ch] text-[clamp(1.9rem,3vw,2.5rem)]">
            Why people switch and stay
          </h2>
        </div>

        <div
          className={`
            mt-12 grid grid-cols-4 gap-9
            [@media(max-width:1020px)]:grid-cols-2
            [@media(max-width:480px)]:grid-cols-1
          `}
        >
          {reasons.map((reason) => (
            <div key={reason.title} className="border-t-2 border-olive pt-5">
              <h3 className="text-[1.15rem]">{reason.title}</h3>
              <p className="mt-3 text-[0.92rem] text-roast">{reason.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}