import { Link } from "react-router-dom";
import {
  ShieldCheck,
  LockKeyhole,
  Database,
  UserCheck,
  FileText,
  Mail,
  ArrowLeft,
} from "lucide-react";

import "../styles/PrivacyPolicy.css";

const policySections = [
  {
    id: "introduction",
    title: "1. Introduction",
    content: (
      <>
        <p>
          Welcome to JN CareerFlow. We value your privacy and are committed to
          handling your personal information responsibly.
        </p>
        <p>
          This Privacy Policy explains what information may be collected when
          you use JN CareerFlow, how that information is used, and the choices
          available to you.
        </p>
        <p>
          By creating an account or using the platform, you acknowledge that you
          have read this Privacy Policy.
        </p>
      </>
    ),
  },
  {
    id: "information-collected",
    title: "2. Information We Collect",
    content: (
      <>
        <p>
          JN CareerFlow may collect the following categories of information:
        </p>

        <h4>Account Information</h4>
        <ul>
          <li>Email address and password.</li>
          <li>First and last name.</li>
          <li>Email verification and account information.</li>
        </ul>

        <h4>Profile Information</h4>
        <ul>
          <li>Professional title and location.</li>
          <li>Phone number.</li>
          <li>LinkedIn and GitHub profile links.</li>
          <li>Professional summary.</li>
        </ul>

        <h4>Job Application Information</h4>
        <ul>
          <li>Job titles and company names.</li>
          <li>Application status and application dates.</li>
          <li>Job descriptions, links, location, and work arrangements.</li>
          <li>Salary information you choose to provide.</li>
        </ul>

        <h4>Interview Information</h4>
        <ul>
          <li>Interview dates, times, and types.</li>
          <li>Meeting links, locations, and interviewer details.</li>
          <li>Interview notes and status.</li>
        </ul>

        <h4>Notes and Notifications</h4>
        <ul>
          <li>Notes, titles, and content you create.</li>
          <li>Notification records and read status.</li>
        </ul>

        <h4>Technical Information</h4>
        <p>
          Our hosting provider or other technical service providers may process
          information such as IP addresses, browser details, device information,
          and server logs when you access the platform. The information
          collected depends on the services and infrastructure used to operate
          JN CareerFlow.
        </p>
      </>
    ),
  },
  {
    id: "how-information-is-used",
    title: "3. How We Use Your Information",
    content: (
      <>
        <p>Your information may be used to:</p>
        <ul>
          <li>Create and manage your account.</li>
          <li>Authenticate your identity and verify your email address.</li>
          <li>Store and organize your job applications and interviews.</li>
          <li>Manage your personal notes and profile.</li>
          <li>Generate dashboard statistics and application summaries.</li>
          <li>Provide relevant notifications and application updates.</li>
          <li>Maintain, troubleshoot, and improve the platform.</li>
          <li>Protect the platform against unauthorized access and misuse.</li>
          <li>Respond to privacy requests and other user inquiries.</li>
        </ul>
        <p>
          JN CareerFlow is designed to help users organize their career
          activities. Your information is not intended to be used for purposes
          unrelated to operating and maintaining the service.
        </p>
      </>
    ),
  },
  {
    id: "data-storage-security",
    title: "4. Data Storage and Security",
    content: (
      <>
        <p>
          JN CareerFlow uses account authentication and user-specific data
          access controls to help protect information stored in the platform.
        </p>
        <p>
          We take reasonable measures appropriate to the platform's
          implementation and hosting environment to reduce the risk of
          unauthorized access, alteration, disclosure, or loss of information.
        </p>
        <p>
          However, no website, application, or method of electronic storage and
          transmission can be guaranteed to be completely secure.
        </p>
        <p>
          Users are responsible for maintaining the confidentiality of their
          login credentials and should avoid sharing their passwords.
        </p>
      </>
    ),
  },
  {
    id: "information-sharing",
    title: "5. Information Sharing",
    content: (
      <>
        <p>
          Your job applications, interviews, notes, and profile information are
          intended for your personal use within your account.
        </p>
        <p>
          Information may be processed or disclosed when reasonably necessary
          for the following purposes:
        </p>
        <ul>
          <li>
            Providing services through hosting, database, email, or other
            infrastructure providers.
          </li>
          <li>Maintaining and protecting the platform.</li>
          <li>Complying with applicable laws or valid legal requests.</li>
          <li>Addressing security incidents, fraud, or misuse.</li>
        </ul>
        <p>
          We do not intend to sell users' personal information. Any third-party
          services used to operate the platform should handle information
          according to their applicable privacy terms and our service
          requirements.
        </p>
      </>
    ),
  },
  {
    id: "data-retention",
    title: "6. Data Retention and Deletion",
    content: (
      <>
        <p>
          Your information may be retained while your account remains active and
          for as long as reasonably necessary to operate the platform, meet
          applicable legal obligations, resolve disputes, and maintain
          appropriate records.
        </p>
        <p>
          If you wish to delete your account or request the removal of your
          personal information, you may contact the platform operator using the
          contact information provided on the official JN CareerFlow website or
          registration page.
        </p>
        <p>
          Some information may need to be retained for legitimate legal or
          security purposes where permitted or required by applicable law.
        </p>
      </>
    ),
  },
  {
    id: "privacy-rights",
    title: "7. Your Privacy Rights",
    content: (
      <>
        <p>
          Depending on applicable privacy laws, including the Philippine Data
          Privacy Act of 2012 (Republic Act No. 10173), you may have rights
          regarding your personal information, including:
        </p>
        <ul>
          <li>
            The right to be informed about how your information is processed.
          </li>
          <li>The right to access your personal information.</li>
          <li>The right to request correction of inaccurate information.</li>
          <li>
            The right to request blocking, deletion, or destruction where
            legally applicable.
          </li>
          <li>
            The right to object to certain forms of processing where applicable.
          </li>
          <li>
            The right to seek remedies for violations of your privacy rights.
          </li>
        </ul>
        <p>
          Requests may be subject to identity verification and applicable legal
          requirements.
        </p>
      </>
    ),
  },
  {
    id: "cookies-authentication",
    title: "8. Cookies and Authentication",
    content: (
      <>
        <p>
          JN CareerFlow uses authentication mechanisms to maintain your
          signed-in session and protect access to account features.
        </p>
        <p>
          Authentication tokens may be stored in browser storage as part of the
          sign-in process. You can sign out to end your authenticated session on
          the current browser.
        </p>
        <p>
          Browser settings may allow you to control certain cookies or stored
          site data. Disabling required storage may affect your ability to sign
          in or use some platform features.
        </p>
      </>
    ),
  },
  {
    id: "policy-changes",
    title: "9. Changes to This Privacy Policy",
    content: (
      <>
        <p>
          This Privacy Policy may be updated as JN CareerFlow develops,
          introduces new features, or responds to changes in applicable laws and
          requirements.
        </p>
        <p>
          Updates will be reflected on this page together with a revised "Last
          Updated" date. Users are encouraged to review this page periodically.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    title: "10. Contact Information",
    content: (
      <>
        <p>
          If you have questions about this Privacy Policy or wish to make a
          request concerning your personal information, please contact the JN
          CareerFlow platform operator using the official contact details
          published on the service.
        </p>
        <p>
          Please do not include your password or other sensitive login
          credentials in privacy-related inquiries.
        </p>
      </>
    ),
  },
];

function PrivacyPolicyPage() {
  return (
    <div className="privacy-page">
      <header className="privacy-header">
        <Link to="/dashboard" className="privacy-back-link">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <Link to="/dashboard" className="privacy-brand">
          <span className="privacy-brand-icon">JN</span>
          <span>CareerFlow</span>
        </Link>
      </header>

      <main className="privacy-container">
        <section className="privacy-hero">
          <div className="privacy-hero-icon">
            <ShieldCheck size={34} strokeWidth={1.7} />
          </div>

          <span className="privacy-eyebrow">YOUR PRIVACY MATTERS</span>

          <h1>Privacy Policy</h1>

          <p>
            Learn how JN CareerFlow collects, uses, and handles your information
            when you use our platform.
          </p>

          <span className="privacy-updated">
            Last Updated: December 17, 2026
          </span>
        </section>

        <section className="privacy-intro-cards">
          <div className="privacy-intro-card">
            <LockKeyhole size={22} />
            <div>
              <h3>Your Information</h3>
              <p>Understand what information may be collected.</p>
            </div>
          </div>

          <div className="privacy-intro-card">
            <Database size={22} />
            <div>
              <h3>Responsible Use</h3>
              <p>Learn how your information supports the service.</p>
            </div>
          </div>

          <div className="privacy-intro-card">
            <UserCheck size={22} />
            <div>
              <h3>Your Rights</h3>
              <p>Know your choices regarding personal information.</p>
            </div>
          </div>
        </section>

        <div className="privacy-content-layout">
          <aside className="privacy-toc">
            <div className="privacy-toc-heading">
              <FileText size={18} />
              <h2>On This Page</h2>
            </div>

            <nav aria-label="Privacy Policy sections">
              {policySections.map((section) => (
                <a key={section.id} href={`#${section.id}`}>
                  {section.title}
                </a>
              ))}
            </nav>
          </aside>

          <article className="privacy-document">
            <div className="privacy-document-intro">
              <h2>Our Commitment to Your Privacy</h2>
              <p>
                We believe you should understand how your information is
                handled. This policy is intended to provide transparency about
                the information associated with your JN CareerFlow account.
              </p>
            </div>

            {policySections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="privacy-section"
              >
                <h2>{section.title}</h2>
                <div className="privacy-section-content">{section.content}</div>
              </section>
            ))}

            <div className="privacy-document-footer">
              <Mail size={20} />
              <div>
                <h3>Questions about your privacy?</h3>
                <p>
                  Please use the official JN CareerFlow contact information for
                  privacy-related inquiries.
                </p>
              </div>
            </div>
          </article>
        </div>
      </main>

      <footer className="privacy-footer">
        <span>© {new Date().getFullYear()} JN CareerFlow</span>
        <span>Your career journey, organized.</span>
        <Link to="/dashboard">Return to Dashboard</Link>
      </footer>
    </div>
  );
}

export default PrivacyPolicyPage;
