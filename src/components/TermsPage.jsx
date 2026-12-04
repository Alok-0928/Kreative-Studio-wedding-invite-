import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteConfig';

const TERMS = [
  {
    title: '1. Orders',
    body: 'Customers must provide accurate names, dates, venue details, photographs and other required information.',
  },
  {
    title: '2. 12-Hour Delivery',
    body: 'We aim to deliver your complete, personalized digital invitation within 12 hours after receiving the payment and all required details and content.',
  },
  {
    title: '3. Customization',
    body: 'Invitations are prepared according to the selected template and agreed requirements. Additional changes or features may involve extra charges.',
  },
  {
    title: '4. Customer Approval',
    body: 'Customers are responsible for checking all invitation details before approving and sharing the final link.',
  },
  {
    title: '5. Payments',
    body: 'Prices and included features will be communicated before order confirmation. Additional services may cost extra.',
  },
  {
    title: '6. Intellectual Property',
    body: 'Our templates, designs, layouts and source code belong to Kreative Studio or their respective owners. Copying, reselling or redistributing them without permission is prohibited.',
  },
  {
    title: '7. Customer Content',
    body: 'Customers must have permission to use all photographs, music, videos and other materials they provide.',
  },
  {
    title: '8. Third-Party Services',
    body: 'Features such as hosting, maps and external integrations may depend on third-party providers and their availability.',
  },
  {
    title: '9. Privacy',
    body: 'Customer information is used to process orders and provide services. Please refer to our Privacy Policy for details.',
  },
  {
    title: '10. Legal Terms',
    body: 'These terms are governed by the applicable laws of India.',
  },
];

export default function TermsPage({ onBack }) {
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
          Terms &amp; Conditions
        </h1>
        <p className="mt-4 text-[15.5px] leading-relaxed text-muted">
          By using Kreative Studio&apos;s invitation website or purchasing our services, you agree to the following terms:
        </p>

        <div className="mt-8 space-y-6 border-t border-ink/[.07] pt-8">
          {TERMS.map((item) => (
            <div key={item.title}>
              <h2 className="text-[16px] font-bold text-ink">{item.title}</h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-ink/[.07] pt-6 text-[13.5px] text-muted">
          Questions? Email us at{' '}
          <a
            href={`mailto:${SITE_CONFIG.supportEmail}`}
            className="font-semibold text-ink underline underline-offset-4 hover:text-maroon"
          >
            {SITE_CONFIG.supportEmail}
          </a>
          .
        </div>
      </div>
    </section>
  );
}
