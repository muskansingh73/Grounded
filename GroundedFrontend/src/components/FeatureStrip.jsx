const features = [
  'Roasted weekly, in small batches',
  'Free shipping over $40',
  'Compostable packaging',
  'Pause or cancel anytime',
];

export default function FeatureStrip() {
  return (
    <section className="bg-oliveDark">
      <div
        className={`
          wrap flex items-center justify-between gap-x-8 gap-y-3 py-5
          text-[0.88rem] text-cream
          [@media(max-width:900px)]:flex-col [@media(max-width:900px)]:items-start
        `}
      >
        {features.map((text) => (
          <div key={text} className="flex items-center gap-2.5">
            <span className="h-1.5 w-1.5 rounded-full bg-oliveLight" aria-hidden="true" />
            <span>{text}</span>
          </div>
        ))}
      </div>
    </section>
  );
}