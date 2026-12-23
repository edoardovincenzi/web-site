import { useTranslations } from 'next-intl';
import BackToTop from '@/components/BackToTop';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import SkillsSection, { SKILLS } from '@/components/SkillsSection';
import ExperienceSection from '@/components/ExperienceSection';
import EducationSection from '@/components/EducationSection';
import ContactSection, { EMAIL } from '@/components/ContactSection';

export default function Home() {
  const t = useTranslations();
  const skillNames = t.raw('skills.names') as Record<string, string>;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: 'Edoardo Vincenzi',
      jobTitle: t('hero.title'),
      description: t('hero.tagline'),
      url: 'https://www.edoardovincenzi.com',
      email: EMAIL,
      address: { '@type': 'PostalAddress', addressLocality: 'Verona', addressCountry: 'IT' },
      sameAs: ['https://github.com/edoardovincenzi', 'https://www.linkedin.com/in/edoardo-vincenzi'],
      // Freelance, so there is no employer to name in `worksFor`.
      hasOccupation: { '@type': 'Occupation', name: t('experience.items.0.role') },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Verona' },
      knowsLanguage: ['it', 'en', 'fr'],
      knowsAbout: SKILLS.map((id) => skillNames[id] ?? id),
    },
  };

  return (
    <>
      <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main id='main-content' className='relative'>
        <HeroSection />
        <ExperienceSection />
        <AboutSection />
        <SkillsSection />
        <EducationSection />
        <ContactSection />
        <BackToTop />
      </main>
    </>
  );
}
