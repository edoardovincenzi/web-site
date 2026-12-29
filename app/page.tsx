import { getTranslations } from 'next-intl/server';
import { headers } from 'next/headers';
import Script from 'next/script';
import BackToTop from '@/components/BackToTop';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import AboutSection from '@/components/AboutSection';
import SkillsSection, { SKILLS } from '@/components/SkillsSection';
import ExperienceSection from '@/components/ExperienceSection';
import EducationSection from '@/components/EducationSection';
import ContactSection, { EMAIL } from '@/components/ContactSection';

export default async function Home() {
  const t = await getTranslations();
  const nonce = (await headers()).get('x-nonce') ?? undefined;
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
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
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
      <Script
        data-host='edoardovincenzi.com'
        src='https://liteanalytics.com/lite.js'
        strategy='lazyOnload'
        nonce={nonce}
        integrity='sha384-J0Hl066GYmh3s72DvBAmvxGx5TztJaidLPfrZbYIJLvu9nsw/8wZJKyoLHbr/b+N'
        crossOrigin='anonymous'
      />
    </>
  );
}
