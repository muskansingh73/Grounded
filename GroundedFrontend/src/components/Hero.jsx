import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section
      id="top"
      className="relative -mt-20 overflow-hidden bg-gradient-to-b from-cream to-paper pt-20"
    >
      

      <div
        className={`
          relative z-[1] wrap grid items-center gap-10
          min-h-[560px] py-[76px]
          [grid-template-columns:1.05fr_0.95fr]
          [@media(max-width:940px)]:grid-cols-1
          [@media(max-width:940px)]:py-12 [@media(max-width:940px)]:pb-8
        `}
      >
        <HeroCopy />
        <HeroArt />
      </div>
    </section>
  );
}

function HeroCopy() {
  return (
    <div>
      <p className="eyebrow">Small-batch, slow roasted</p>

      <h1 className="mt-3.5 text-[clamp(2.4rem,4.6vw,3.6rem)]">
        Coffee that tastes
        <br />
        like where it&rsquo;s from.
      </h1>

      <p className="mt-[22px] max-w-[46ch] text-[1.02rem] text-roast">
        Espresso, cappuccino, filter coffee, cold brew — ground fresh
        from beans we buy direct from farms in Ethiopia, Colombia and
        Sumatra, roasted in Chicago and never more than ten days old
        when it reaches your cup.
      </p>

      <div
        className={`
          mt-[34px] flex items-center gap-[26px]
          [@media(max-width:480px)]:flex-col [@media(max-width:480px)]:items-start
          [@media(max-width:480px)]:gap-4
        `}
      >
        <a href="#featured" className="btn btn-primary">
          Shop the beans
        </a>
        <Link to="/about" className="hero-link">
          How we source
        </Link>
      </div>

      <HeroStats />
    </div>
  );
}

function HeroStats() {
  const stats = [
    { value: '40+', label: 'partner farms' },
    { value: '10 days', label: 'roast to doorstep' },
    { value: '4.9/5', label: 'from 3,200 orders' },
  ];

  return (
    <div className="mt-[52px] flex flex-wrap gap-9 border-t border-line pt-7">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col">
          <strong className="font-display text-[1.3rem] text-espresso">
            {stat.value}
          </strong>
          <span className="mt-0.5 text-[0.82rem] text-roastLight">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
}

function HeroArt() {
  return (
    <div
      aria-hidden="true"
      className={`
        relative flex items-center justify-center
        h-[420px]
        [@media(max-width:940px)]:order-first [@media(max-width:940px)]:h-80
      `}
    >
      <div
        className={`
          absolute inset-0 m-auto
          h-[380px] w-[380px] rounded-organic bg-beigeDark opacity-75
          animate-blobMorph
        `}
      />

      <Steam position="left-[46%]" />
      <Steam position="left-[54%]" delayClass="[animation-delay:1.6s]" />

      <CoffeeCup />

      <FloatingBean className="left-[6%] top-[8%] w-[30px]" />
      <FloatingBean
        className="left-[2%] top-[62%] w-6 rotate-[30deg]"
        delayClass="[animation-delay:1.2s]"
      />
      <FloatingBean
        className="right-[8%] top-[4%] w-[22px] -rotate-[20deg]"
        delayClass="[animation-delay:0.6s]"
      />
      <FloatingBean
        className="bottom-[6%] right-[14%] w-[30px] rotate-[60deg]"
        delayClass="[animation-delay:1.8s]"
      />
    </div>
  );
}

function Steam({ position, delayClass = '' }) {
  return (
    <svg
      width="26"
      height="90"
      viewBox="0 0 26 90"
      fill="none"
      className={`absolute top-4 z-[3] opacity-0 animate-steamRise ${position} ${delayClass}`}
    >
      <path
        d="M13 88C13 88 3 70 13 54C23 38 13 20 13 2"
        stroke="#E4D6B8"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CoffeeCup() {
  return (
    <svg
      width="230"
      height="200"
      viewBox="0 0 230 200"
      fill="none"
      className="relative z-[2] drop-shadow-[0_18px_24px_rgba(52,36,26,0.25)]"
    >
      <ellipse cx="95" cy="184" rx="80" ry="10" fill="rgba(52,36,26,0.14)" />
      <path
        d="M28 70h134l-11 90a26 26 0 0 1-26 23H65a26 26 0 0 1-26-23L28 70z"
        fill="#5C3A26"
      />
      <path
        d="M40 82h110l-9 74a17 17 0 0 1-17 15H66a17 17 0 0 1-17-15l-9-74z"
        fill="#34241A"
      />
      <ellipse cx="95" cy="70" rx="67" ry="13" fill="#8A5A38" />
      <ellipse cx="95" cy="70" rx="67" ry="13" fill="url(#coffeeGrad)" />
      <path
        d="M162 82c22-2 38 12 38 30s-16 30-36 28"
        stroke="#5C3A26"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <defs>
        <radialGradient id="coffeeGrad" cx="0.5" cy="0.4" r="0.7">
          <stop offset="0%" stopColor="#5C3A26" />
          <stop offset="100%" stopColor="#34241A" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function FloatingBean({ className, delayClass = '' }) {
  return (
    <div className={`absolute z-[3] animate-beanFloat ${className} ${delayClass}`}>
      <svg width="34" height="46" viewBox="0 0 34 46" fill="none">
        <path
          d="M17 1C7 1 1 13 1 24s7 21 16 21 16-11 16-21S27 1 17 1z"
          fill="#5C3A26"
        />
        <path
          d="M17 3c-1 8-1 15 0 21s1 13 0 20"
          stroke="#34241A"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
