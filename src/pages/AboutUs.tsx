import { ArrowRight, BriefcaseBusiness, Heart, Lightbulb, Target, Users } from "lucide-react";
import { Link } from "react-router-dom";

const values = [
  {
    icon: Target,
    title: "Make the search clearer",
    description: "Useful details and focused tools help people find roles that fit their skills and goals.",
  },
  {
    icon: Heart,
    title: "Put people first",
    description: "A good career connection starts with a respectful experience for candidates and employers.",
  },
  {
    icon: Lightbulb,
    title: "Help companies grow",
    description: "We help employers share opportunities and connect with people ready to make an impact.",
  },
];

export default function AboutUs() {
  return (
    <main className="min-h-screen bg-white">
      <section className="border-b border-slate-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em]">About JobPortal</p>
          <div className="mt-5 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                Better connections make better careers.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                JobPortal brings job seekers and employers together in one place. Explore opportunities,
                learn about companies, and take the next step in your career.
              </p>
            </div>
            <div className="rounded-3xl border border-indigo-100 bg-white p-7 shadow-xl shadow-indigo-100/50 sm:p-9">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white">
                <BriefcaseBusiness className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="mt-6 text-xl font-bold">A place for the next opportunity</h2>
              <p className="mt-3 leading-7 text-slate-600">
                Whether you are looking for your next role or building a team, JobPortal makes it easier
                to find the right people and possibilities.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-600">What guides us</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Built around meaningful work</h2>
          <p className="mt-4 leading-7 text-slate-600">
            We believe finding work and finding talent should feel straightforward, welcoming, and worth the effort.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {values.map(({ icon: Icon, title, description }) => (
            <article key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-7 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-start gap-4">
            <Users className="mt-1 h-7 w-7 shrink-0 text-indigo-600" aria-hidden="true" />
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Find your next step</h2>
              <p className="mt-2 text-slate-600">Explore open roles or discover the companies behind them.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/" className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-white hover:bg-indigo-500">
              Explore Jobs <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/companies" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 hover:bg-slate-50">
              Explore Companies <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
