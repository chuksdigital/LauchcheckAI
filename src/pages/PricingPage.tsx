import { Link } from "react-router-dom";
import { Check, CheckCircle2, Minus, XCircle } from "lucide-react";
import { PageHeader } from "../components/ui";
import { COMPARISON_ROWS, PLANS, PRICING_FAQS } from "../lib/plans";
import type { Plan, PlanId } from "../lib/plans";
import { useStore } from "../lib/store";

const PLAN_ORDER: PlanId[] = ["free", "basic", "pro", "agency"];

function PlanCard({ plan, publicView, currentPlan, onChoose }: {
  plan: Plan;
  publicView: boolean;
  currentPlan?: PlanId;
  onChoose?: (id: PlanId) => void;
}) {
  const isCurrent = !publicView && currentPlan === plan.id;
  const btnClass = plan.popular ? "btn-brand" : "btn-secondary";
  return (
    <div className={`card p-6 relative flex flex-col ${plan.popular ? "ring-2 ring-brand-500 shadow-lift" : ""}`}>
      {plan.popular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white whitespace-nowrap">
          MOST POPULAR
        </span>
      )}
      <h3 className="font-bold text-navy-900">{plan.name}</h3>
      <div className="mt-2 text-4xl font-extrabold text-navy-900">
        ${plan.price}
        <span className="text-base font-medium text-slate-400">/month</span>
      </div>
      <p className="mt-2 text-sm text-slate-500 leading-relaxed min-h-[40px]">{plan.description}</p>
      {plan.featureHeading && (
        <p className="mt-5 text-[13px] font-bold text-navy-900">{plan.featureHeading}</p>
      )}
      <ul className={`${plan.featureHeading ? "mt-2.5" : "mt-5"} space-y-2.5 flex-1`}>
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-slate-600">
            <CheckCircle2 className="h-4 w-4 text-accent-500 shrink-0 mt-0.5" /> {f}
          </li>
        ))}
        {plan.limitations?.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-slate-400">
            <XCircle className="h-4 w-4 text-slate-300 shrink-0 mt-0.5" /> {f}
          </li>
        ))}
      </ul>
      {publicView ? (
        <Link to="/signup" className={`${btnClass} w-full mt-6`}>
          {plan.cta}
        </Link>
      ) : isCurrent ? (
        <button disabled className="btn-secondary w-full mt-6 !text-accent-700 !border-accent-300 !bg-accent-50">
          Current plan
        </button>
      ) : (
        <button onClick={() => onChoose?.(plan.id)} className={`${btnClass} w-full mt-6`}>
          {plan.cta}
        </button>
      )}
    </div>
  );
}

function ComparisonCell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="h-4 w-4 text-accent-500 mx-auto" />;
  if (value === false) return <Minus className="h-4 w-4 text-slate-300 mx-auto" />;
  return <span className="text-xs font-semibold text-slate-600">{value}</span>;
}

export default function PricingPage({ publicView = false }: { publicView?: boolean }) {
  const { state, setPlan, toast } = useStore();
  const currentPlan = state.user?.plan;

  const choosePlan = (id: PlanId) => {
    const plan = PLANS.find((p) => p.id === id)!;
    setPlan(id);
    toast(`You're now on the ${plan.name} plan. Billing simulation only — no card charged.`);
  };

  const content = (
    <>
      {/* Plan cards */}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4 max-w-6xl mx-auto items-stretch">
        {PLANS.map((p) => (
          <PlanCard key={p.id} plan={p} publicView={publicView} currentPlan={currentPlan} onChoose={choosePlan} />
        ))}
      </div>

      {/* Comparison table */}
      <div className="max-w-5xl mx-auto mt-16">
        <h2 className="text-xl font-bold text-navy-900 text-center mb-6">Compare every plan</h2>
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wide text-slate-400">Feature</th>
                  {PLAN_ORDER.map((id) => {
                    const p = PLANS.find((x) => x.id === id)!;
                    return (
                      <th key={id} className={`px-4 py-3.5 text-center ${p.popular ? "bg-brand-50" : ""}`}>
                        <div className="text-sm font-bold text-navy-900">{p.name}</div>
                        <div className="text-xs text-slate-400 font-medium">${p.price}/mo</div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.label} className="border-b border-slate-50 last:border-0">
                    <td className="px-5 py-3 font-medium text-slate-700">{row.label}</td>
                    {PLAN_ORDER.map((id) => (
                      <td key={id} className={`px-4 py-3 text-center ${PLANS.find((x) => x.id === id)!.popular ? "bg-brand-50/50" : ""}`}>
                        <ComparisonCell value={row.values[id]} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto mt-16">
        <h2 className="text-xl font-bold text-navy-900 text-center mb-8">Pricing FAQ</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {PRICING_FAQS.map(([q, a]) => (
            <div key={q} className="card p-5">
              <h3 className="font-bold text-navy-900 text-sm">{q}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  if (publicView) {
    return (
      <div className="bg-slate-50">
        <main className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-extrabold tracking-tight text-navy-900">Simple pricing for smarter campaign launches.</h1>
            <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
              Choose the plan that fits how often you audit campaigns, generate reports, and prepare paid media launches.
            </p>
            <p className="mt-2 text-sm font-semibold text-brand-600">Start free, upgrade when your campaign workload grows.</p>
          </div>
          {content}
        </main>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Simple pricing for smarter campaign launches."
        subtitle="Choose the plan that fits how often you audit campaigns, generate reports, and prepare paid media launches. Start free, upgrade when your campaign workload grows. Plan changes in this demo are simulated — no billing occurs."
      />
      {content}
    </div>
  );
}
