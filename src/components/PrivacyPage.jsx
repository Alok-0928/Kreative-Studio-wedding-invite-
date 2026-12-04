import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';
import { trackContact } from '../lib/metaPixel';
import { waLink } from '../lib/utils';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    intro: 'We may collect the following information:',
    items: [
      'Personal details: Name, email address, and phone number.',
      'Event details: Names, event dates, timings, venue, and other information required for your invitation.',
      'Uploaded content: Photos, videos, messages, and other materials you provide for customization.',
      'Payment information: Payment confirmation and transaction-related details.',
      'Technical information: Browser type, device information, and basic website usage data.',
    ],
  },
  {
    title: '2. How We Use Your Information',
    intro: 'We use the collected information to:',
    items: [
      'Create and personalize your digital invitations.',
      'Process and confirm your orders.',
      'Communicate with you about your purchase and customization requests.',
      'Provide customer support and resolve technical issues.',
      'Improve our website, templates, and services.',
      'Maintain business records and meet applicable legal requirements.',
    ],
  },
  {
    title: '3. Sharing of Information',
    paragraphs: [
      'We do not sell your personal information to anyone.',
      'We may share necessary information with trusted third-party service providers when required for website hosting, payment processing, communication, analytics, or other business operations. These providers may process information according to their own privacy policies.',
    ],
  },
  {
    title: '4. Photos and Invitation Links',
    paragraphs: [
      'Information and photos included in a digital invitation may be visible to anyone who has access to the invitation link.',
      'Customers are responsible for ensuring they have permission to share any photos, videos, or other content submitted to us. We recommend avoiding sensitive personal information in publicly accessible invitations.',
    ],
  },
  {
    title: '5. Cookies',
    paragraphs: [
      'Our website may use cookies or similar technologies to support website functionality, understand visitor activity, and improve the browsing experience.',
      'You can manage or disable cookies through your browser settings. However, some website features may not function properly if cookies are disabled.',
    ],
  },
  {
    title: '6. Data Storage and Security',
    paragraphs: [
      'We take reasonable technical and organizational measures to protect your personal information from unauthorized access, misuse, or disclosure.',
      'Your information may be stored through our website hosting or other service providers. However, no method of online storage or transmission can guarantee complete security.',
    ],
  },
  {
    title: '7. Data Retention and Deletion',
    paragraphs: [
      'We retain personal information only for as long as reasonably necessary to provide our services, maintain business records, or meet legal requirements.',
      'You may contact us to request access, correction, or deletion of your personal information, subject to applicable legal obligations.',
    ],
  },
  {
    title: '8. Third-Party Websites and Services',
    paragraphs: [
      'Our website or digital invitations may contain links or integrations with third-party services, such as maps, hosting platforms, or external websites.',
      'We are not responsible for the privacy practices or content of these external services. We recommend reviewing their respective privacy policies before using them.',
    ],
  },
];

export default function PrivacyPage({ onBack }) {
  return (
    <section className="wrap py-14 sm:py-20">
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-[14px] font-bold text-muted hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> Back to home
      </button>

      <div className="mx-auto max-w-[780px] rounded-[28px] border border-ink/[.07] bg-white/85 p-7 shadow-soft sm:p-12">
        <p className="text-[12px] font-bold uppercase tracking-[.2em] text-muted">
          {SITE_CONFIG.brandName}
        </p>
        <h1 className="mt-2 font-serif text-[34px] leading-tight text-ink sm:text-[42px]">
          Privacy Policy
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-muted">
          At Kreative Studio, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains what information we collect, how we use it, and how we protect it when you visit our website or use our digital invitation services.
        </p>

        <div className="mt-8 space-y-6 border-t border-ink/[.07] pt-8">
          {SECTIONS.map((sec) => (
            <div key={sec.title}>
              <h2 className="text-[16px] font-bold text-ink">{sec.title}</h2>
              {sec.intro && (
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{sec.intro}</p>
              )}
              {sec.items && (
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-muted">
                  {sec.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {sec.paragraphs &&
                sec.paragraphs.map((p) => (
                  <p key={p} className="mt-1.5 text-[14.5px] leading-relaxed text-muted">
                    {p}
                  </p>
                ))}
            </div>
          ))}

          <div>
            <h2 className="text-[16px] font-bold text-ink">9. Contact Us</h2>
            <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">
              If you have any questions or concerns about this Privacy Policy or how your information is handled, you can contact us at{' '}
              <a
                href={`mailto:${SITE_CONFIG.supportEmail}`}
                className="font-semibold text-ink underline underline-offset-4 hover:text-maroon"
              >
                {SITE_CONFIG.supportEmail}
              </a>{' '}
              or via{' '}
              <a
                href={waLink(`Hi ${SITE_CONFIG.brandName}! I have a question about your Privacy Policy.`)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContact()}
                className="font-semibold text-ink underline underline-offset-4 hover:text-maroon"
              >
                WhatsApp
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
