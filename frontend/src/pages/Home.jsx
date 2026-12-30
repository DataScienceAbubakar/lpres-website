import Hero from '../components/sections/Hero';
import PartnerStrip from '../components/sections/PartnerStrip';
import QuickLinks from '../components/sections/QuickLinks';
import ProjectOverview from '../components/sections/ProjectOverview';
import CoordinatorMessage from '../components/sections/CoordinatorMessage';
import ProgrammeImpact from '../components/sections/ProgrammeImpact';
import CoreValues from '../components/sections/CoreValues';
import ProjectComponents from '../components/sections/ProjectComponents';
import ValueChains from '../components/sections/ValueChains';
import OnTheGround from '../components/sections/OnTheGround';
import Partners from '../components/sections/Partners';
import GDSSPreview from '../components/sections/GDSSPreview';
import Publications from '../components/sections/Publications';
import NewsSection from '../components/sections/NewsSection';
import NewsletterSubscribe from '../components/sections/NewsletterSubscribe';
import Contact from '../components/sections/Contact';
import { useSeo } from '../hooks/useSeo';

export default function Home() {
  useSeo({
    title: 'LPRES Kwara State — Livestock Productivity & Resilience Support Project',
    description: 'LPRES Kwara State: Livestock Productivity and Resilience Support. Transforming livestock value chains and livelihoods across all 16 LGAs of Kwara State.',
  });

  return (
    <>
      <div className="hero-block">
        <Hero />
        <PartnerStrip />
      </div>
      <QuickLinks />
      <CoordinatorMessage />
      <ProgrammeImpact />
      <ProjectComponents />
      <ValueChains />
      <ProjectOverview />
      <CoreValues />
      <OnTheGround />
      <Partners />
      <GDSSPreview />
      <Publications />
      <NewsSection />
      <NewsletterSubscribe />
      <Contact />
    </>
  );
}
