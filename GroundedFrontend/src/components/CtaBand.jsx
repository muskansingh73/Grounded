import { Link } from 'react-router-dom';

export default function CtaBand() {
  return (
    <section className="bg-oliveDark py-[84px] text-center">
      <div className="wrap">
        <h2 className="mx-auto max-w-[20ch] text-[clamp(1.9rem,3.2vw,2.6rem)] text-cream">
          Questions? Just write us a message.
        </h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-cream/80">
          Our roasters answer most weekdays before noon. Real people, no ticket numbers.
        </p>
        <Link to="/contact" className="btn btn-cream mt-8">
          Send a message
        </Link>
      </div>
    </section>
  );
}