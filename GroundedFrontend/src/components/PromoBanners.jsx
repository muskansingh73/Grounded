import { Link } from 'react-router-dom';

export default function PromoBanners() {
  return (
    <section className="bg-beige py-16">
      <div
        className={`
          wrap grid grid-cols-2 gap-6
          [@media(max-width:860px)]:grid-cols-1
        `}
      >
        <SaleBanner />
        <FreebiesBanner />
      </div>
    </section>
  );
}

function SaleBanner() {
  return (
    <div
      className={`
        flex min-h-[260px] flex-col justify-between
        rounded-[24px] bg-espresso p-10 text-cream
      `}
    >
      <div>
        <span className="inline-block rounded-full bg-olive px-3.5 py-1.5 text-[0.75rem] font-bold tracking-[0.06em] text-cream">
          SALE
        </span>
        <h3 className="mt-5 max-w-[16ch] text-[1.9rem] text-cream">
          20% off your first order
        </h3>
        <p className="mt-3 text-[0.92rem] text-cream/75">
          Use code <strong className="text-cream">FIRSTBREW</strong> at checkout.
        </p>
      </div>

      <Link to="/shop" className="btn btn-cream mt-8 self-start">
        Shop the sale
      </Link>
    </div>
  );
}

function FreebiesBanner() {
  return (
    <div
      className={`
        flex min-h-[260px] flex-col justify-between
        rounded-[24px] border border-line bg-cream p-10
      `}
    >
      <div>
        <span className="inline-block rounded-full bg-beige px-3.5 py-1.5 text-[0.75rem] font-bold tracking-[0.06em] text-oliveDark">
          FREEBIES
        </span>
        <h3 className="mt-5 max-w-[18ch] text-[1.9rem]">
          A free tasting set with every $40 order
        </h3>
        <p className="mt-3 text-[0.92rem] text-roast">
          Four single-serve sachets of our newest roasts, added automatically
          at checkout while stock lasts.
        </p>
      </div>

      <Link to="/shop" className="btn btn-primary mt-8 self-start">
        Start shopping
      </Link>
    </div>
  );
}