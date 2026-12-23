'use client';

import HeroHook from './HeroHook';
import CurrentReality from './CurrentReality';
import Transformation from './Transformation';
import EstablishTrust from './EstablishTrust';
import Solution from './Solution';
import Features from './Features';
import Outcomes from './Outcomes';
import Reassurance from './Reassurance';
import SocialProof from './SocialProof';
import Bonus from './Bonus';
import Urgency from './Urgency';
import WhatsInside from './WhatsInside';
import PurchasePitch from './PurchasePitch';
import CaseStudies from './CaseStudies';
import WhyDifferent from './WhyDifferent';
import WhoItsFor from './WhoItsFor';
import FAQ from './FAQ';
import SalesFooter from './SalesFooter';
import Header from '../shared/header';
import Footer from '../shared/footer';

export default function SalesPage() {
  return (
    <main className="min-h-screen">

      <Header />
      <HeroHook />

      <CurrentReality />

      <Transformation />

      <EstablishTrust />

      <Solution />

      <Features />

      <Outcomes />

      <SocialProof />

      <CaseStudies />

      <Reassurance />

      <WhyDifferent />

      <WhoItsFor />

      <Bonus />

      <Urgency />

      <WhatsInside />

      <PurchasePitch />

      <FAQ />

      <Footer />
    </main>
  );
}
