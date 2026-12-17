import React from 'react';
import { HeartHandshake, Lock, Network, ShieldCheck, UserCheck } from 'lucide-react';

const ARCHITECTURE_CARDS = [
  {
    title: 'Opt-In Participation Only',
    body: 'Vehicle owners explicitly enroll through VAHAN or DigiLocker with revocable digital consent.',
    Icon: ShieldCheck,
  },
  {
    title: 'Single Trusted Contact',
    body: 'Alerts route strictly to one pre-designated family member—never employers or third parties.',
    Icon: UserCheck,
  },
  {
    title: 'Zero Public Shaming',
    body: 'Messages omit exact speeds and punitive framing, focusing solely on mutual road care.',
    Icon: HeartHandshake,
  },
  {
    title: 'Safety-Only Data Usage',
    body: 'Detection metadata is masked at rest and purged automatically after the 30-day cycle.',
    Icon: Lock,
  },
  {
    title: 'Existing Infrastructure Ready',
    body: 'Connects via lightweight API webhook to installed ITMS and ANPR speed cameras.',
    Icon: Network,
  },
];

export const PrivacyArchitecture: React.FC = () => {
  return (
    <section id="privacy" className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-16">
      <div id="architecture" className="flex flex-col gap-gutter-xs mb-gutter-xl">
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface dark:text-dark-on-surface text-balance">
          Privacy, Ethics &amp; Zero-Hardware Architecture
        </h2>
        <p className="font-body text-body-md text-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
          Designed around citizen consent, dignity, and immediate deployment over existing municipal
          traffic camera networks.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md items-stretch">
        {ARCHITECTURE_CARDS.map(({ title, body, Icon }) => (
          <article
            key={title}
            className="bg-surface-card dark:bg-dark-surface-card border border-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm h-full"
          >
            <Icon
              className="w-5 h-5 text-primary dark:text-dark-primary shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <h3 className="font-title text-title-md text-on-surface dark:text-dark-on-surface text-balance">
              {title}
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant dark:text-dark-on-surface-variant">
              {body}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
};
