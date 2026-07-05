import { PublicHero } from "../../components/PublicLayout";

function LegalShell({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <>
      <PublicHero eyebrow={eyebrow} title={title} sub={`Last updated: ${updated}`} />
      <section className="mx-auto max-w-2xl px-4 sm:px-6 py-16">
        <div className="space-y-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-navy-900 [&_h2]:mb-2 [&_p]:text-[15px] [&_p]:text-slate-600 [&_p]:leading-relaxed [&_li]:text-[15px] [&_li]:text-slate-600 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5">
          {children}
        </div>
        <p className="mt-12 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs text-slate-400 leading-relaxed">
          This document is provided as part of a product demonstration and is not legal advice. Before a commercial
          launch, have your policies reviewed by qualified counsel for the markets you operate in.
        </p>
      </section>
    </>
  );
}

export function Privacy() {
  return (
    <LegalShell eyebrow="Legal" title="Privacy Policy" updated="July 5, 2026">
      <div>
        <h2>What we collect</h2>
        <p>
          LaunchCheck AI collects the information you provide when you create an account (name, email, company) and
          the campaign data you enter into audits — URLs, checklist answers, notes, and generated scores. We collect
          standard usage analytics (pages viewed, features used) to improve the product.
        </p>
      </div>
      <div>
        <h2>How we use it</h2>
        <ul>
          <li>To provide the service: run audits, store history, and generate reports.</li>
          <li>To send transactional messages about your account, billing, and audit activity.</li>
          <li>To improve audit logic in aggregate — never by exposing one customer's campaign data to another.</li>
        </ul>
      </div>
      <div>
        <h2>What we never do</h2>
        <p>
          We do not sell your data. We do not share client campaign information with third parties for advertising.
          Reports you generate are private to your workspace unless you explicitly share a report link.
        </p>
      </div>
      <div>
        <h2>Your rights</h2>
        <p>
          You can export or delete your workspace data at any time from Settings, or by emailing
          privacy@launchcheck.ai. We honour deletion requests within 30 days, including backups.
        </p>
      </div>
    </LegalShell>
  );
}

export function Terms() {
  return (
    <LegalShell eyebrow="Legal" title="Terms of Service" updated="July 5, 2026">
      <div>
        <h2>The service</h2>
        <p>
          LaunchCheck AI provides campaign readiness auditing, UTM building, and reporting tools. Readiness scores
          and recommendations are decision-support, not guarantees of campaign performance — final launch decisions
          and ad spend remain your responsibility.
        </p>
      </div>
      <div>
        <h2>Accounts and plans</h2>
        <ul>
          <li>Plans are billed monthly (Free $0, Basic $39, Pro $99, Agency $249) and renew automatically.</li>
          <li>You can upgrade, downgrade, or cancel at any time; changes are prorated to the day.</li>
          <li>Monthly audit quotas reset on your billing date and unused audits do not roll over.</li>
        </ul>
      </div>
      <div>
        <h2>Acceptable use</h2>
        <p>
          You agree not to abuse the service — including reselling access without an Agency agreement, attempting to
          breach other workspaces, or using the platform to audit campaigns for illegal products or deceptive
          advertising practices.
        </p>
      </div>
      <div>
        <h2>Liability</h2>
        <p>
          The service is provided "as is." To the maximum extent permitted by law, our liability is limited to the
          fees you paid in the twelve months preceding a claim. We are not liable for ad spend outcomes, platform
          policy decisions, or third-party tracking failures.
        </p>
      </div>
    </LegalShell>
  );
}

export function Security() {
  return (
    <LegalShell eyebrow="Legal" title="Security" updated="July 5, 2026">
      <div>
        <h2>Data protection</h2>
        <p>
          All traffic is encrypted in transit (TLS 1.2+) and customer data is encrypted at rest. Workspaces are
          logically isolated — one customer's audits, UTMs, and reports are never visible to another.
        </p>
      </div>
      <div>
        <h2>Access control</h2>
        <ul>
          <li>Role-based access (Owner, Admin, Marketer, Viewer) on team plans.</li>
          <li>Report links are unguessable and can be revoked by regenerating the report.</li>
          <li>Internal access to production data is limited, logged, and reviewed.</li>
        </ul>
      </div>
      <div>
        <h2>Continuity</h2>
        <p>
          Data is backed up daily with point-in-time recovery. We target 99.9% availability and publish incident
          notices for any disruption affecting customer data.
        </p>
      </div>
      <div>
        <h2>Reporting a vulnerability</h2>
        <p>
          Found something? Email security@launchcheck.ai. We acknowledge reports within 48 hours and do not pursue
          good-faith researchers.
        </p>
      </div>
    </LegalShell>
  );
}
