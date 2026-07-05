import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown, MessageCircle } from "lucide-react";
import { PublicHero } from "../../components/PublicLayout";
import { FAQ_CATEGORIES } from "../../lib/faqs";

export default function FaqPage() {
  return (
    <>
      <PublicHero
        eyebrow="FAQ"
        title="Everything teams ask before their first audit."
        sub="Product, scoring, pricing, reports, and data — answered plainly. Still unsure? Contact us and a human replies within one business day."
      />
      <section className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="space-y-12">
          {FAQ_CATEGORIES.map((cat) => (
            <div key={cat.category}>
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-brand-600 mb-4">{cat.category}</h2>
              <div className="space-y-3">
                {cat.items.map(([q, a]) => (
                  <details key={q} className="card group open:shadow-lift transition-shadow">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="text-sm font-bold text-navy-900">{q}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-5 pb-5 -mt-1">
                      <p className="text-sm text-slate-600 leading-relaxed">{a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-navy-950 p-8 text-center">
          <MessageCircle className="h-6 w-6 text-brand-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">Didn't find your answer?</h2>
          <p className="mt-2 text-sm text-navy-100/70">Tell us about your campaigns and we'll point you in the right direction.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/contact" className="btn bg-white text-navy-900 hover:bg-brand-50">Contact us</Link>
            <Link to="/signup" className="btn bg-brand-500 text-white hover:bg-brand-600">Run a Free Audit <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
