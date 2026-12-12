import Hero from '../components/Hero.jsx';
import FeatureStrip from '../components/FeatureStrip.jsx';
import CategoryShowcase from '../components/CategoryShowcase.jsx';
import FeaturedProducts from '../components/FeaturedProducts.jsx';
import PromoBanners from '../components/PromoBanners.jsx';
import WhyChooseUs from '../components/WhyChooseUs.jsx';
import PromoBanner from '../components/PromoBanner.jsx';
import Testimonials from '../components/Testimonials.jsx';
import CtaBand from '../components/CtaBand.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureStrip />
      <FeaturedProducts />
      <PromoBanners />
      <CategoryShowcase />
      <WhyChooseUs />
      <PromoBanner />
      <Testimonials />
      <CtaBand />
    </>
  );
}