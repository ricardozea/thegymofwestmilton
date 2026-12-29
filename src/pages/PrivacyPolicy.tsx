import GymHours from '../components/GymHours'
import { ArrowRightIcon } from '../components/icons'
import { withBase } from '../lib/url'

const EMAIL = 'thegym22@thegymofwestmilton.com'

export default function PrivacyPolicy() {
  return (
    <>
      {/* 1. Page header */}
      <section className="tgwm-section py-8 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-6">
            <div className="max-w-3xl">
              <span className="tgwm-kicker">Legal</span>
              <h1 id="privacy-title" className="tgwm-h2 mt-3">
                Privacy Policy
              </h1>
              <p className="tgwm-lead mt-4">
                How The GYM of West Milton collects, uses, and protects your personal information when you visit
                thegymofwestmilton.com.
              </p>
            </div>
            <p className="tgwm-plate tgwm-plate--subpage hidden md:inline-flex shrink-0">
              <span>Open</span>
              <span className="tgwm-plate__display">
                <GymHours format="short" />
              </span>
            </p>
          </div>
        </div>
      </section>

      {/* 2. Policy content */}
      <section className="tgwm-section tgwm-section--surface py-12 sm:py-16" aria-label="Privacy policy details">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 sm:px-6 lg:px-8">
          {/* Overview */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8">
            <p className="faq-answer">
              The GYM of West Milton (&ldquo;us&rdquo;, &ldquo;we&rdquo;, or &ldquo;our&rdquo;) operates the
              thegymofwestmilton.com website (the &ldquo;Service&rdquo;).
            </p>
            <p className="faq-answer">
              This page informs you of our policies regarding the collection, use, and disclosure of personal data when
              you use our Service and the choices you have associated with that data.
            </p>
            <p className="faq-answer">
              We use your data to provide and improve the Service. By using the Service, you agree to the collection and
              use of information in accordance with this policy. Unless otherwise defined in this Privacy Policy, terms
              used in this Privacy Policy have the same meanings as in our Terms and Conditions, accessible from
              thegymofwestmilton.com.
            </p>
          </article>

          {/* Information Collection And Use */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="information-collection-and-use">
            <h2 id="information-collection-and-use" className="faq-callout-title">
              Information Collection and Use
            </h2>
            <p className="faq-answer">
              We collect several different types of information for various purposes to provide and improve our Service
              to you.
            </p>

            <h3 id="types-of-data-collected" className="tgwm-card__title mt-2">
              Types of Data Collected
            </h3>

            <h4 id="personal-data" className="text-lg font-bold text-[var(--text-primary)]">
              Personal Data
            </h4>
            <p className="faq-answer">
              While using our Service, we may ask you to provide us with certain personally identifiable information
              that can be used to contact or identify you (&ldquo;Personal Data&rdquo;). Personally identifiable
              information may include, but is not limited to:
            </p>
            <ul className="faq-answer faq-answer-list">
              <li>Email address</li>
              <li>First name and last name</li>
              <li>Phone number</li>
              <li>Cookies and Usage Data</li>
            </ul>

            <h4 id="usage-data" className="mt-2 text-lg font-bold text-[var(--text-primary)]">
              Usage Data
            </h4>
            <p className="faq-answer">
              We may also collect information how the Service is accessed and used (&ldquo;Usage Data&rdquo;). This
              Usage Data may include information such as your computer&apos;s Internet Protocol address (e.g. IP
              address), browser type, browser version, the pages of our Service that you visit, the time and date of
              your visit, the time spent on those pages, unique device identifiers and other diagnostic data.
            </p>

            <h4 id="tracking-cookies-data" className="mt-2 text-lg font-bold text-[var(--text-primary)]">
              Tracking &amp; Cookies Data
            </h4>
            <p className="faq-answer">
              We use cookies and similar tracking technologies to track the activity on our Service and hold certain
              information.
            </p>
            <p className="faq-answer">
              Cookies are files with small amount of data which may include an anonymous unique identifier. Cookies are
              sent to your browser from a website and stored on your device. Tracking technologies also used are
              beacons, tags, and scripts to collect and track information and to improve and analyze our Service.
            </p>
            <p className="faq-answer">
              You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However,
              if you do not accept cookies, you may not be able to use some portions of our Service.
            </p>
            <p className="faq-answer">Examples of Cookies we use:</p>
            <ul className="faq-answer faq-answer-list">
              <li>
                <strong>Session Cookies.</strong> We use Session Cookies to operate our Service.
              </li>
              <li>
                <strong>Preference Cookies.</strong> We use Preference Cookies to remember your preferences and various
                settings.
              </li>
              <li>
                <strong>Security Cookies.</strong> We use Security Cookies for security purposes.
              </li>
            </ul>
          </article>

          {/* Use of Data */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="use-of-data">
            <h2 id="use-of-data" className="faq-callout-title">
              Use of Data
            </h2>
            <p className="faq-answer">The GYM of West Milton uses the collected data for various purposes:</p>
            <ul className="faq-answer faq-answer-list">
              <li>To provide and maintain the Service</li>
              <li>To notify you about changes to our Service</li>
              <li>To allow you to participate in interactive features of our Service when you choose to do so</li>
              <li>To provide customer care and support</li>
              <li>To provide analysis or valuable information so that we can improve the Service</li>
              <li>To monitor the usage of the Service</li>
              <li>To detect, prevent and address technical issues</li>
            </ul>
          </article>

          {/* Transfer Of Data */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="transfer-of-data">
            <h2 id="transfer-of-data" className="faq-callout-title">
              Transfer of Data
            </h2>
            <p className="faq-answer">
              Your information, including Personal Data, may be transferred to &mdash; and maintained on &mdash;
              computers located outside of your state, province, country or other governmental jurisdiction where the
              data protection laws may differ than those from your jurisdiction.
            </p>
            <p className="faq-answer">
              If you are located outside United States and choose to provide information to us, please note that we
              transfer the data, including Personal Data, to United States and process it there.
            </p>
            <p className="faq-answer">
              Your consent to this Privacy Policy followed by your submission of such information represents your
              agreement to that transfer.
            </p>
            <p className="faq-answer">
              The GYM of West Milton will take all steps reasonably necessary to ensure that your data is treated
              securely and in accordance with this Privacy Policy and no transfer of your Personal Data will take place
              to an organization or a country unless there are adequate controls in place including the security of your
              data and other personal information.
            </p>
          </article>

          {/* Disclosure Of Data */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="disclosure-of-data">
            <h2 id="disclosure-of-data" className="faq-callout-title">
              Disclosure of Data
            </h2>
            <h3 id="legal-requirements" className="tgwm-card__title">
              Legal Requirements
            </h3>
            <p className="faq-answer">
              The GYM of West Milton may disclose your Personal Data in the good faith belief that such action is
              necessary to:
            </p>
            <ul className="faq-answer faq-answer-list">
              <li>To comply with a legal obligation</li>
              <li>To protect and defend the rights or property of The GYM of West Milton</li>
              <li>To prevent or investigate possible wrongdoing in connection with the Service</li>
              <li>To protect the personal safety of users of the Service or the public</li>
              <li>To protect against legal liability</li>
            </ul>
          </article>

          {/* Security Of Data */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="security-of-data">
            <h2 id="security-of-data" className="faq-callout-title">
              Security of Data
            </h2>
            <p className="faq-answer">
              The security of your data is important to us, but remember that no method of transmission over the
              Internet, or method of electronic storage is 100% secure. While we strive to use commercially acceptable
              means to protect your Personal Data, we cannot guarantee its absolute security.
            </p>
          </article>

          {/* Service Providers */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="service-providers">
            <h2 id="service-providers" className="faq-callout-title">
              Service Providers
            </h2>
            <p className="faq-answer">
              We may employ third party companies and individuals to facilitate our Service (&ldquo;Service
              Providers&rdquo;), to provide the Service on our behalf, to perform Service-related services or to assist
              us in analyzing how our Service is used.
            </p>
            <p className="faq-answer">
              These third parties have access to your Personal Data only to perform these tasks on our behalf and are
              obligated not to disclose or use it for any other purpose.
            </p>

            <h3 id="analytics" className="tgwm-card__title mt-2">
              Analytics
            </h3>
            <p className="faq-answer">
              We may use third-party Service Providers to monitor and analyze the use of our Service.
            </p>
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
              <p className="faq-answer">
                <strong className="text-[var(--text-primary)]">Google Analytics</strong>
              </p>
              <p className="faq-answer">
                Google Analytics is a web analytics service offered by Google that tracks and reports website traffic.
                Google uses the data collected to track and monitor the use of our Service. This data is shared with
                other Google services. Google may use the collected data to contextualize and personalize the ads of its
                own advertising network.
              </p>
              <p className="faq-answer">
                You can opt-out of having made your activity on the Service available to Google Analytics by installing
                the Google Analytics opt-out browser add-on. The add-on prevents the Google Analytics JavaScript (ga.js,
                analytics.js, and dc.js) from sharing information with Google Analytics about visits activity.
              </p>
              <p className="faq-answer">
                For more information on the privacy practices of Google, please visit the Google Privacy &amp; Terms web
                page:{' '}
                <a
                  href="https://policies.google.com/privacy?hl=en"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="faq-inline-link faq-email"
                >
                  https://policies.google.com/privacy?hl=en
                </a>
              </p>
            </div>
          </article>

          {/* Links To Other Sites */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="links-to-other-sites">
            <h2 id="links-to-other-sites" className="faq-callout-title">
              Links to Other Sites
            </h2>
            <p className="faq-answer">
              Our Service may contain links to other sites that are not operated by us. If you click on a third party
              link, you will be directed to that third party&apos;s site. We strongly advise you to review the Privacy
              Policy of every site you visit.
            </p>
            <p className="faq-answer">
              We have no control over and assume no responsibility for the content, privacy policies or practices of any
              third party sites or services.
            </p>
          </article>

          {/* Children's Privacy */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="childrens-privacy">
            <h2 id="childrens-privacy" className="faq-callout-title">
              Children&apos;s Privacy
            </h2>
            <p className="faq-answer">
              Our Service does not address anyone under the age of 18 (&ldquo;Children&rdquo;).
            </p>
            <p className="faq-answer">
              We do not knowingly collect personally identifiable information from anyone under the age of 18. If you
              are a parent or guardian and you are aware that your Children has provided us with Personal Data, please
              contact us. If we become aware that we have collected Personal Data from children without verification of
              parental consent, we take steps to remove that information from our servers.
            </p>
          </article>

          {/* Changes To This Privacy Policy */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="changes-to-this-privacy-policy">
            <h2 id="changes-to-this-privacy-policy" className="faq-callout-title">
              Changes to This Privacy Policy
            </h2>
            <p className="faq-answer">
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new
              Privacy Policy on this page.
            </p>
            <p className="faq-answer">
              We will let you know via email and/or a prominent notice on our Service, prior to the change becoming
              effective and update the &ldquo;effective date&rdquo; at the top of this Privacy Policy.
            </p>
            <p className="faq-answer">
              You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy
              are effective when they are posted on this page.
            </p>
          </article>

          {/* Contact Us */}
          <article className="faq-card flex flex-col gap-4 p-6 sm:p-8" aria-labelledby="privacy-contact-us">
            <h2 id="privacy-contact-us" className="faq-callout-title">
              Contact Us
            </h2>
            <p className="faq-answer">If you have any questions about this Privacy Policy, please contact us:</p>
            <ul className="faq-answer faq-answer-list">
              <li>
                By email:{' '}
                <a href={`mailto:${EMAIL}`} className="faq-inline-link faq-email">
                  {EMAIL}
                </a>
              </li>
              <li>
                Use our{' '}
                <a href={withBase('/contact#contact-form')} className="faq-inline-link">
                  contact form
                  <ArrowRightIcon size={18} className="faq-inline-link__icon" />
                </a>
              </li>
            </ul>
          </article>
        </div>
      </section>
    </>
  )
}
