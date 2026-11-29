import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  BriefcaseBusiness,
  GraduationCap,
  Layers3,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Workflow,
} from 'lucide-react';

const capabilities = [
  {
    icon: Bot,
    title: 'Assistants IA personnalisés',
    description: 'Concevez des assistants adaptés à votre métier, à vos offres et à votre manière de communiquer.',
  },
  {
    icon: ShoppingBag,
    title: 'Offres et commerce',
    description: 'Présentez vos produits, services, livres, formations et abonnements dans un espace cohérent.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Clients et activité',
    description: 'Centralisez les demandes, les prospects et le suivi de votre activité professionnelle.',
  },
  {
    icon: Workflow,
    title: 'Automatisations',
    description: 'Préparez des parcours de réponse et de suivi pour réduire les tâches répétitives.',
  },
];

const audiences = [
  { icon: ShoppingBag, label: 'Commerçants et boutiques' },
  { icon: GraduationCap, label: 'Formateurs et créateurs' },
  { icon: BriefcaseBusiness, label: 'Entreprises et indépendants' },
  { icon: MessageCircle, label: 'Conseillers et réseaux' },
];

export default function NexoraLandingPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100 via-white to-white" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-20 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-32 lg:pt-28">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700 shadow-sm">
              <Sparkles className="h-4 w-4" />
              L'intelligence au service de votre activité
            </div>
            <h1 className="max-w-3xl text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Votre activité mérite un assistant <span className="text-blue-600">à son image.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              NEXORA est la plateforme en évolution de NDSA pour concevoir et piloter des assistants IA
              adaptés aux entreprises, aux commerces, aux services et aux créateurs.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-3 rounded-2xl bg-slate-950 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-blue-700"
              >
                Accéder à mon espace <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#fonctionnalites"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 text-sm font-extrabold text-slate-700 transition hover:border-blue-200 hover:text-blue-700"
              >
                Découvrir NEXORA
              </a>
            </div>
            <p className="mt-5 text-xs font-medium text-slate-500">
              Les fonctionnalités SaaS sont activées progressivement. Les services déjà existants restent préservés.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-blue-200/40 blur-3xl" />
            <div className="relative rounded-[2rem] border border-slate-200 bg-white p-5 shadow-2xl shadow-slate-900/10 sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white">
                    <Layers3 className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-lg font-black tracking-tight">NEXORA</div>
                    <div className="text-xs font-medium text-slate-500">Espace professionnel</div>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  Évolution progressive
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 py-6">
                {capabilities.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h2 className="text-sm font-extrabold">{title}</h2>
                    <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl bg-slate-950 p-5 text-white">
                <div className="flex items-center gap-2 text-sm font-bold">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Vos espaces, vos données, vos règles
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-300">
                  L'architecture cible prévoit des espaces professionnels séparés et des accès contrôlés.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="border-y border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Une plateforme ouverte</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Un même socle, plusieurs métiers.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              NEXORA n'est pas réservé à un secteur. Chaque professionnel doit pouvoir configurer ses assistants
              et ses outils selon son activité.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiences.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
                <Icon className="h-5 w-5 shrink-0 text-blue-600" />
                <span className="text-sm font-bold text-slate-700">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Un assistant déjà identifié</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight">Coach José conserve son espace.</h2>
            <p className="mt-4 leading-7 text-slate-600">
              Coach José reste une application métier autonome de l'écosystème NDSA. Il ne sera ni supprimé ni
              fusionné avec NEXORA. Son intégration future se fera uniquement si elle apporte une valeur concrète.
            </p>
          </div>
          <a
            href="https://gmbcoreos.com/s/coachjose/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-3 rounded-2xl border border-slate-200 px-6 py-4 text-sm font-extrabold text-slate-800 transition hover:border-blue-300 hover:text-blue-700"
          >
            Ouvrir Coach José <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </section>

      <footer className="bg-slate-950 px-5 py-8 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <div className="text-lg font-black tracking-tight">NEXORA</div>
          <div className="text-xs text-slate-400">Connect. Create. Grow.</div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Powered by NDSA</div>
        </div>
      </footer>
    </main>
  );
}
