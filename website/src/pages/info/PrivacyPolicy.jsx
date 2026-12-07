import {Btn} from '../../components/ui'
import {useEffect} from 'react'

// ---- Edit these details before going live ----
const BRAND = 'Luviab'
const SITE = 'Luviab.ae'
const EMAIL = 'info@laviab.ae'
const PHONE = '+91 00000 00000'
const ADDRESS = '[Registered business address]'
const OFFICER = '[Grievance Officer name]'
const UPDATED = 'November 4, 2026'
// ----------------------------------------------

const sections = [
  {
    id: 'intro',
    h: '1. Introduction',
    body: [
      `This Privacy Policy explains how ${BRAND} ("${SITE}", "we", "us", "our") collects, uses, stores and shares your personal information when you visit our website, create an account, buy products, book services, register for competitions or events, or register your business with us.`,
      `By using ${SITE}, you agree to this Privacy Policy. If you do not agree, please do not use the website. This policy is published in line with the Information Technology Act, 2000, the Information Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or Information) Rules, 2011, and the Digital Personal Data Protection Act, 2023, as applicable.`,
    ],
  },
  {
    id: 'collect',
    h: '2. Information we collect',
    body: ['Depending on how you use the website, we may collect the following:'],
    list: [
      'Account details: your name, email address, mobile number and password (stored only in encrypted/hashed form).',
      'Business registration details: business name, business type, registration number, country, city and address, plus documents you upload for verification such as a trade licence, identity proof and business registration certificate.',
      'Order and booking details: products and services you buy or book, delivery address, order history and invoices.',
      'Wallet and payment details: wallet balance and transactions, payment method used (for example UPI, card or bank transfer) and payment reference numbers such as a UTR. Card and UPI credentials are handled by our payment partners; we do not store your full card number, CVV or UPI PIN.',
      'Competition and event details: information you submit when registering for competitions, fashion shows or awareness events.',
      'Technical information: IP address, browser and device type, pages visited, and date and time of access, collected to keep the website secure and working properly.',
      'Communications: messages, feedback and complaints you send to us.',
    ],
  },
  {
    id: 'use',
    h: '3. How we use your information',
    list: [
      'To create and manage your account and verify your identity.',
      'To review and approve business registrations (our admin team views the documents you upload for this purpose).',
      'To process orders, bookings, wallet top-ups, payments, refunds and returns.',
      'To send verification codes, order updates, transaction alerts and customer support replies by SMS, email or phone.',
      'To manage competition and event registrations.',
      'To detect, prevent and investigate fraud, misuse and security incidents.',
      'To improve our website, products and services.',
      'To send offers and updates, only where you have agreed. You can opt out at any time using the unsubscribe link or by writing to us.',
      'To comply with legal, tax, accounting and regulatory requirements.',
    ],
  },
  {
    id: 'share',
    h: '4. Who we share information with',
    body: [
      'We do not sell your personal information. We share it only as needed and only with:',
    ],
    list: [
      'Payment service providers, banks and payment gateways (such as Razorpay) to process your payments and refunds.',
      'Delivery and logistics partners, to deliver your orders.',
      'Service providers who help us run the website, such as hosting, SMS and email providers, bound to use your data only for our services.',
      'Salons, sellers or event partners, when you book a service or register for something that they fulfil.',
      'Government, regulators, courts or law enforcement, when required by law or to protect our rights, users or the public.',
      'A successor entity, if our business is merged, acquired or sold.',
    ],
  },
  {
    id: 'cookies',
    h: '5. Cookies and local storage',
    body: [
      `${SITE} uses your browser's local storage (and similar technologies) to keep you signed in and to remember items such as your cart, wishlist and preferences. These are necessary for the website to work. You can clear this data from your browser settings, but parts of the website, such as staying logged in or keeping your cart, may stop working.`,
      'If we add analytics or advertising tools in future, we will update this policy.',
    ],
  },
  {
    id: 'retention',
    h: '6. How long we keep your information',
    body: [
      'We keep your information for as long as your account is active and as needed to provide our services. We may keep certain records (such as transaction and invoice records, and business verification documents) for longer where required by law, for tax and accounting, or to resolve disputes. When information is no longer needed, we delete or anonymise it.',
    ],
  },
  {
    id: 'security',
    h: '7. Security',
    body: [
      'We use reasonable security practices to protect your information, including encrypted password storage, access controls on administrative tools and restricted access to uploaded documents. However, no method of transmission over the internet is completely secure, so we cannot guarantee absolute security. Please keep your password confidential and tell us immediately if you suspect unauthorised use of your account.',
    ],
  },
  {
    id: 'rights',
    h: '8. Your rights and choices',
    body: ['You may, subject to applicable law:'],
    list: [
      'Access and update your personal information from the Account section of the website.',
      'Ask us to correct inaccurate information.',
      'Ask us to delete your account and personal information (we may retain data we are legally required to keep).',
      'Withdraw your consent to processing or to marketing communications at any time. Withdrawing consent may limit the services we can offer you.',
      'Raise a complaint or grievance (see section 11).',
    ],
    after: `To exercise these rights, email us at ${EMAIL}.`,
  },
  {
    id: 'children',
    h: '9. Children',
    body: [
      `${SITE} is intended for users aged 18 and above. We do not knowingly collect personal information from children. If you believe a child has given us information, please contact us and we will delete it.`,
    ],
  },
  {
    id: 'links',
    h: '10. Third-party websites',
    body: [
      'Our website may link to third-party websites or payment pages. We are not responsible for their privacy practices; please read their policies before sharing information.',
    ],
  },
  {
    id: 'grievance',
    h: '11. Grievance officer and contact',
    body: [
      'If you have a question, complaint or concern about how your information is handled, please contact our Grievance Officer. We will acknowledge your complaint and aim to resolve it within a reasonable time as required by law.',
    ],
    contact: true,
  },
  {
    id: 'changes',
    h: '12. Changes to this policy',
    body: [
      'We may update this Privacy Policy from time to time. The updated version will be posted on this page with a new "Last updated" date. Continued use of the website after changes means you accept the updated policy.',
    ],
  },
]

export function PrivacyPolicy() {
  useEffect(() => {
    document.title = `Privacy Policy | ${SITE}`
  }, [])

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="border-b border-gray-200 pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Legal</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">Privacy Policy</h1>
        <p className="mt-2 text-xs text-gray-500">Last updated: {UPDATED}</p>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Privacy Policy sections" className="hidden lg:block">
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
              {s.body?.map((p, i) => (
                <p key={i} className="mt-3 text-sm leading-6 text-gray-600">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-gray-600 marker:text-primary">
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
              {s.after && <p className="mt-3 text-sm leading-6 text-gray-600">{s.after}</p>}
              {s.contact && (
                <address className="mt-4 rounded-lg bg-pink-50 p-4 text-sm not-italic leading-6 text-gray-700">
                  <div className="font-semibold">{OFFICER}</div>
                  <div>{BRAND}</div>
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