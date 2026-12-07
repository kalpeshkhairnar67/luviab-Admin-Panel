import {Btn} from '../../components/ui'
import {Link} from 'react-router-dom'
import {useEffect} from 'react'

// ---- Edit these details before going live ----
const BRAND = 'Luviab'
const SITE = 'Luviab.ae'
const EMAIL = 'info@laviab.ae'
const PHONE = '+91 00000 00000'
const ADDRESS = '[Registered business address]'
const CITY = '[City]'
const UPDATED = 'November 4, 2026'
// ----------------------------------------------

const sections = [
  {
    id: 'accept',
    h: '1. Acceptance of terms',
    body: [
      `These Terms & Conditions ("Terms") govern your access to and use of ${SITE}, operated by ${BRAND} ("we", "us", "our"). By visiting the website, creating an account, placing an order, booking a service, registering for an event or registering your business, you agree to these Terms and to our Privacy Policy.`,
      'If you do not agree, please do not use the website. We may update these Terms from time to time; the updated version applies from the date it is posted on this page.',
    ],
  },
  {
    id: 'about',
    h: `2. About ${SITE}`,
    body: [
      `${SITE} brings beauty products, professional beauty services, fashion and talent competitions, and social awareness campaigns together in one place. Businesses can register, get verified and buy wholesale, while customers can shop, book services and join events.`,
    ],
  },
  {
    id: 'eligibility',
    h: '3. Eligibility and accounts',
    list: [
      'You must be at least 18 years old and able to enter into a legally binding contract to use the website.',
      'You must give true, accurate and complete information when you register, and keep it up to date.',
      'You are responsible for keeping your password confidential and for all activity under your account. Tell us immediately if you suspect unauthorised use.',
      'We may suspend or close an account that gives false information, breaks these Terms or is used for fraud or misuse.',
    ],
  },
  {
    id: 'business',
    h: '4. Business registration and wholesale buying',
    list: [
      'Business accounts are created only after our team reviews and approves your application and documents (such as trade licence, identity proof and business registration).',
      'You confirm that all documents you upload are genuine and that you are authorised to act for the business.',
      'We may approve, reject or request more information on any application at our discretion, and may withdraw approval if information turns out to be false or the business no longer qualifies.',
      'Wholesale prices and offers are meant for business use and must not be misused.',
    ],
  },
  {
    id: 'products',
    h: '5. Products, services and pricing',
    list: [
      'We try to show product and service details, images and prices accurately, but errors can occur. Colours may differ slightly from images on your screen.',
      'All prices are in Indian Rupees (INR) unless stated otherwise and include or exclude taxes as shown at checkout.',
      'Prices, offers and availability may change without notice. We may cancel an order if a product is out of stock or a price was shown incorrectly, and will refund any amount paid.',
      'Beauty services are provided by us or by listed service partners. Please follow any instructions, patch-test advice and eligibility conditions given for a service.',
    ],
  },
  {
    id: 'orders',
    h: '6. Orders and delivery',
    body: [
      `An order is confirmed only when we accept it and you receive a confirmation. Delivery areas, charges and timelines are described in our `,
    ],
    links: [['Shipping & Delivery policy', '/page/shipping']],
    after: 'Delivery dates are estimates and are not guaranteed.',
  },
  {
    id: 'payments',
    h: '7. Payments and wallet',
    list: [
      'We accept the payment methods shown at checkout, such as UPI, cards, bank transfer and wallet balance. Payments may be processed by third-party payment partners, whose terms also apply.',
      'Your order is processed only after payment is successfully received or verified. For payments made by bank transfer or UPI, you may be asked to submit a payment reference number (UTR) for verification.',
      'Wallet balance can be used only on this website, is not a bank account or deposit, does not earn interest, and cannot be transferred to another person.',
      'We may delay, hold or reverse a payment or wallet transaction that looks suspicious, fraudulent or in breach of these Terms or applicable law.',
    ],
  },
  {
    id: 'returns',
    h: '8. Cancellations, returns and refunds',
    body: ['Cancellations, returns and refunds are governed by our '],
    links: [['Cancellation & Return policy', '/page/cancellation']],
    after:
      'Approved refunds are returned to the original payment method or to your wallet, as described in that policy.',
  },
  {
    id: 'competitions',
    h: '9. Competitions and events',
    list: [
      'Registration for a competition, fashion show or awareness event is subject to the specific rules, eligibility, dates and fees shown for that event.',
      'Unless stated otherwise for an event, registration fees are non-refundable once the registration is confirmed, except where we cancel the event.',
      'We may change the schedule, venue or format of an event, or reject or disqualify a participant who gives false information or breaks the rules.',
      'By taking part, you agree that we may take and use photographs and videos of the event, including of you, for promotion of the event and the website.',
    ],
  },
  {
    id: 'conduct',
    h: '10. Acceptable use',
    body: ['You agree not to:'],
    list: [
      'use the website for anything unlawful, fraudulent or misleading;',
      'upload false, forged or stolen documents or impersonate any person or business;',
      'attempt to gain unauthorised access to the website, other accounts or our systems, or interfere with its working (including by malware, scraping or automated tools);',
      'post or send content that is abusive, defamatory, obscene or infringes anyone’s rights;',
      'resell products bought at wholesale or business prices in a way that breaks these Terms or our policies.',
    ],
  },
  {
    id: 'ip',
    h: '11. Intellectual property',
    body: [
      `All content on ${SITE}, including the name, logo, text, images, graphics and design, belongs to ${BRAND} or its licensors and is protected by law. You may use the website only for your personal or lawful business use. You may not copy, modify, distribute or use our content or marks without our written permission.`,
    ],
  },
  {
    id: 'privacy',
    h: '12. Privacy',
    body: ['Your use of the website is also governed by our '],
    links: [['Privacy Policy', '/page/privacy']],
    after: 'which explains how we collect and use your personal information.',
  },
  {
    id: 'liability',
    h: '13. Disclaimer and limitation of liability',
    list: [
      'The website and its content are provided on an “as is” and “as available” basis. We do not promise that it will always be uninterrupted or error-free.',
      'To the maximum extent permitted by law, we are not liable for indirect, incidental or consequential loss, or for loss caused by events outside our reasonable control (such as network failures, payment gateway or courier delays, natural events or government orders).',
      'Our total liability for any claim relating to an order is limited to the amount you paid for that order.',
      'Nothing in these Terms limits any right you have under applicable consumer protection law.',
    ],
  },
  {
    id: 'third',
    h: '14. Third-party links and services',
    body: [
      'The website may link to third-party websites or use third-party services such as payment and delivery partners. We do not control them and are not responsible for their content or practices.',
    ],
  },
  {
    id: 'termination',
    h: '15. Suspension and termination',
    body: [
      'We may suspend or terminate your access to the website, with or without notice, if you breach these Terms, misuse the website or if required by law. You may stop using the website or ask us to close your account at any time. Provisions that by their nature should continue (such as intellectual property and liability) will remain in effect after termination.',
    ],
  },
  {
    id: 'law',
    h: '16. Governing law and disputes',
    body: [
      `These Terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts at ${CITY}, India. We encourage you to contact us first so we can try to resolve any issue informally.`,
    ],
  },
  {
    id: 'contact',
    h: '17. Contact us',
    body: ['For questions, complaints or feedback about these Terms, contact us at:'],
    contact: true,
  },
]

export function TermsAndConditions() {
  useEffect(() => {
    document.title = `Terms & Conditions | ${SITE}`
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="border-b border-gray-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Legal</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Terms &amp; Conditions</h1>
        <p className="mt-2 text-xs text-gray-500">Last updated: {UPDATED}</p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Terms sections" className="hidden lg:block">
          <ul className="sticky top-24 space-y-2 text-xs">
            {sections.map(s => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-gray-600 hover:text-primary">
                  {s.h}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-6">
          {sections.map(s => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-base font-semibold text-[#2a1245]">{s.h}</h2>
              {s.links ? (
                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {s.body[0]}
                  {s.links.map(([l, to]) => (
                    <Link key={to} to={to} className="text-primary hover:underline">
                      {l}
                    </Link>
                  ))}
                  {s.after ? ` ${s.after}` : ''}
                </p>
              ) : (
                s.body?.map((p, i) => (
                  <p key={i} className="mt-3 text-sm leading-6 text-gray-600">
                    {p}
                  </p>
                ))
              )}
              {s.list && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-gray-600 marker:text-primary">
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
              {s.contact && (
                <address className="mt-4 rounded-lg bg-pink-50 p-4 text-sm not-italic leading-6 text-gray-700">
                  <div className="font-semibold">{BRAND}</div>
                  <div>{ADDRESS}</div>
                  <div>
                    Email:{' '}
                    <a href={`mailto:${EMAIL}`} className="text-primary hover:underline">
                      {EMAIL}
                    </a>
                  </div>
                  <div>Phone: {PHONE}</div>
                </address>
              )}
            </section>
          ))}
        </div>
      </div>

      <Btn to="/" className="mt-10">
        Back to home
      </Btn>
    </div>
  )
}