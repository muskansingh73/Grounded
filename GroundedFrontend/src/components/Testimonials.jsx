const reviews = [
  {
    quote: 'The cold brew concentrate replaced my daily cafe run. Smooth, never bitter.',
    name: 'Priya M.',
    city: 'Mumbai',
  },
  {
    quote: 'Arrived fresh, smelled incredible. The filter blend is now our house coffee.',
    name: 'Rahul S.',
    city: 'Pune',
  },
  {
    quote: 'Finally a cappuccino grind that actually foams well with my machine.',
    name: 'Ananya K.',
    city: 'Bengaluru',
  },
];

export default function Testimonials() {
  return (
    <section className="bg-paper py-[88px]">
      <div className="wrap">
        <div>
          <p className="eyebrow">Kind words</p>
          <h2 className="mt-2 text-[clamp(1.9rem,3vw,2.5rem)]">
            Loved by people who care about their cup
          </h2>
        </div>

        <div
          className={`
            mt-12 grid grid-cols-3 gap-6
            [@media(max-width:900px)]:grid-cols-1
          `}
        >
          {reviews.map((review) => (
            <figure
              key={review.name}
              className="flex flex-col justify-between rounded-[22px] border border-line bg-cream p-8"
            >
              <blockquote className="text-[1rem] leading-relaxed text-espresso">
                &ldquo;{review.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-6 text-[0.85rem] text-roastLight">
                <span className="font-semibold text-espresso">{review.name}</span>
                {' · '}
                {review.city}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}