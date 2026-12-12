import { Link } from 'react-router-dom';

export default function OurStory() {
  return (
    <section id="story" className="bg-oliveDark py-24 text-cream">
      <div
        className={`
          wrap grid items-center gap-[60px]
          [grid-template-columns:0.85fr_1.15fr]
          [@media(max-width:860px)]:grid-cols-1
          [@media(max-width:860px)]:text-center
        `}
      >
        <StoryArt />
        <StoryCopy />
      </div>
    </section>
  );
}

function StoryArt() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-[340px]">
      <svg viewBox="0 0 360 360" width="100%" role="img">
        <circle cx="180" cy="180" r="168" fill="#A8AE79" opacity="0.25" />
        <path
          d="M90 230c0-70 40-120 90-120s90 50 90 120-40 70-90 70-90 0-90-70z"
          fill="#E4D6B8"
        />
        <path
          d="M120 150c10-30 34-48 60-48s50 18 60 48"
          stroke="#34241A"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="150" cy="195" r="9" fill="#5C3A26" />
        <circle cx="180" cy="215" r="9" fill="#34241A" />
        <circle cx="210" cy="195" r="9" fill="#5C3A26" />
        <circle cx="165" cy="240" r="9" fill="#34241A" />
        <circle cx="195" cy="240" r="9" fill="#5C3A26" />
      </svg>
    </div>
  );
}

function StoryCopy() {
  return (
    <div>
      <p className="eyebrow !text-beige">Our story</p>

      <h2
        className={`
          mt-2.5 max-w-[18ch] text-cream
          text-[clamp(1.8rem,3vw,2.4rem)]
          [@media(max-width:860px)]:mx-auto
        `}
      >
        Started in a garage roaster, 2014.
      </h2>

      <p className="mt-5 max-w-[54ch] text-cream/[0.86] [@media(max-width:860px)]:mx-auto">
        Grounded began when our founder, a chemical engineer with a bad
        habit of over-researching everything, started roasting green
        beans in a repurposed popcorn machine for friends who complained
        the office coffee was undrinkable. Word spread. The garage got a
        proper roaster, then a second one, then a lease on a warehouse
        near the rail yards.
      </p>

      <p className="mt-5 max-w-[54ch] text-cream/[0.86] [@media(max-width:860px)]:mx-auto">
        A decade later we still buy in small lots, still cup every batch
        before it ships, and still answer the phone when a farm partner
        calls. The scale changed; the standard for the cup didn&rsquo;t.
      </p>

      <Link
        to="/contact"
        className="hero-link mt-6 inline-block !border-beige !text-cream"
      >
        Meet the roasting team
      </Link>
    </div>
  );
}
