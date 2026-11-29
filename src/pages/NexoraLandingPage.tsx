import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Bot, BookOpen, BriefcaseBusiness, ChartNoAxesCombined,
  Check, FileText, GraduationCap, Layers3, MessageCircle, Package, ShieldCheck,
  ShoppingBag, Sparkles, Users, Workflow, Zap,
} from 'lucide-react';

const capabilities = [
  { icon: Bot, title: 'Assistants IA personnalisés', description: 'Créez un assistant qui connaît votre activité, votre ton et vos offres.' },
  { icon: FileText, title: 'Base de connaissances', description: 'Centralisez vos documents, livres, catalogues, procédures et ressources.' },
  { icon: ShoppingBag, title: 'Vitrine et commerce', description: 'Présentez vos produits, services, formations et abonnements.' },
  { icon: Users, title: 'Clients et prospects', description: 'Retrouvez les demandes et les conversations dans un espace organisé.' },
  { icon: Workflow, title: 'Automatisations', description: 'Préparez des parcours de réponse, de qualification et de suivi.' },
  { icon: ChartNoAxesCombined, title: 'Pilotage', description: 'Suivez l’activité et les indicateurs utiles à votre développement.' },
];

const audiences = [
  { icon: ShoppingBag, label: 'Commerçants et boutiques' },
  { icon: GraduationCap, label: 'Formateurs et créateurs' },
  { icon: BriefcaseBusiness, label: 'Entreprises et indépendants' },
  { icon: BookOpen, label: 'Auteurs et éditeurs' },
  { icon: MessageCircle, label: 'Conseillers et réseaux' },
  { icon: Package, label: 'Vendeurs de produits et services' },
];

const modules = ['Mon assistant IA', 'Mes connaissances', 'Mon catalogue', 'Mes clients', 'Mes conversations', 'Mes automatisations'];

export default function NexoraLandingPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      <section className="relative isolate">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100 via-white to-white" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:pb-28 lg:pt-24">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-700 shadow-sm">
              <Sparkles className="h-4 w-4" /> L'intelligence au service de votre activité
            </div>
            <h1 className="max-w-3xl text-5xl font-black leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl">
              Votre activité mérite un assistant <span className="text-blue-600">à son image.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-slate-600">
              Créez votre assistant IA, donnez-lui vos connaissances et présentez vos offres.
              NEXORA réunit vos outils professionnels dans un espace simple à piloter.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link to="/login" className="inline-flex items-center justify-center gap-3 rounded-2xl bg-slate-950 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-slate-900/10 transition hover:-translate-y-0.5 hover:bg-blue-700">
                Créer mon espace <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#demonstration" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-7 py-4 text-sm font-extrabold text-slate-700 transition hover:border-blue-200 hover:text-blue-700">
                Voir la démonstration
              </a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Multi-activités</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Espace personnalisé</span>
              <span className="inline-flex items-center gap-2"><Check className="h-4 w-4 text-emerald-600" /> Évolution progressive</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl" id="demonstration">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-blue-200/40 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-7">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white"><Layers3 className="h-5 w-5" /></div>
                  <div><div className="font-black">NEXORA</div><div className="text-xs text-slate-500">Aperçu de l'espace professionnel</div></div>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-700">DÉMONSTRATION</span>
              </div>
              <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr]">
                <aside className="border-r border-slate-100 bg-slate-50 p-3 sm:p-4">
                  <div className="mb-4 text-[9px] font-black uppercase tracking-widest text-slate-400">Mon espace</div>
                  {modules.map((item, i) => (
                    <div key={item} className={`mb-1 rounded-lg px-2 py-2 text-[10px] font-bold ${i === 0 ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>{item}</div>
                  ))}
                </aside>
                <div className="min-w-0 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <div><div className="text-sm font-black">Bonjour !</div><div className="text-[10px] text-slate-500">Voici votre activité</div></div>
                    <div className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">Espace démo</div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {[['Assistants','1'],['Documents','12'],['Produits','8'],['Messages','36']].map(([label,value]) => (
                      <div key={label} className="rounded-xl border border-slate-100 p-3"><div className="text-[9px] text-slate-500">{label}</div><div className="mt-1 text-xl font-black">{value}</div></div>
                    ))}
                  </div>
                  <div className="mt-3 rounded-xl border border-slate-100 p-3">
                    <div className="flex items-center gap-2 text-xs font-black"><Bot className="h-4 w-4 text-blue-600" /> Assistant commercial</div>
                    <div className="mt-3 space-y-2 text-[10px] leading-4">
                      <div className="ml-auto max-w-[88%] rounded-xl rounded-tr-sm bg-blue-600 p-3 text-white">Bonjour, pouvez-vous me présenter votre offre ?</div>
                      <div className="max-w-[92%] rounded-xl rounded-tl-sm bg-slate-100 p-3 text-slate-700">Avec plaisir. Je peux vous présenter nos produits, services ou formations à partir des informations de notre espace.</div>
                    </div>
                    <div className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-[9px] text-slate-400">Écrire un message…</div>
                  </div>
                </div>
              </div>
              <div className="border-t border-slate-100 px-5 py-3 text-center text-[9px] font-medium text-slate-400">
                Maquette illustrative — données fictives, modules en cours de réalisation
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="fonctionnalites" className="border-y border-slate-100 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Une plateforme ouverte</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Tous vos outils, un seul espace.</h2>
            <p className="mt-4 leading-7 text-slate-600">Chaque professionnel configure son assistant et ses outils selon son activité. NEXORA a vocation à servir plusieurs secteurs, sans dépendre d'un seul catalogue ou réseau.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><Icon className="h-5 w-5" /></div>
                <h3 className="text-base font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl"><p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Pour plusieurs métiers</p><h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Votre métier. Vos contenus. Votre assistant.</h2></div>
          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {audiences.map(({ icon: Icon, label }) => <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-5"><Icon className="h-5 w-5 shrink-0 text-blue-600" /><span className="text-sm font-bold text-slate-700">{label}</span></div>)}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_.8fr] lg:items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-300">Un écosystème, des applications autonomes</p>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Coach José conserve son espace spécialisé.</h2>
            <p className="mt-4 max-w-2xl leading-7 text-slate-300">Coach José reste une application métier autonome de l'écosystème NDSA, dédiée notamment à NeoLife International, à la nutrition cellulaire et à l'accompagnement commercial. NEXORA ne le remplace pas et ne le fusionne pas.</p>
            <a href="https://gmbcoreos.com/s/coachjose/" target="_blank" rel="noreferrer" className="mt-7 inline-flex items-center gap-3 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white hover:bg-white/10">Découvrir Coach José <ArrowUpRight className="h-4 w-4" /></a>
          </div>
          <div className="rounded-3xl border border-white/10 bg-white/5 p-7">
            <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500"><Zap className="h-5 w-5" /></div><div><div className="font-black">NEXORA</div><div className="text-xs text-slate-400">Connect. Create. Grow.</div></div></div>
            <div className="mt-6 space-y-3">{['Créer un assistant', 'Ajouter ses connaissances', 'Présenter ses offres', 'Suivre ses échanges'].map((step,i)=><div key={step} className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/20 text-xs font-black text-blue-200">{i+1}</span>{step}</div>)}</div>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white"><Bot className="h-7 w-7" /></div>
          <h2 className="mt-6 text-3xl font-black tracking-tight sm:text-5xl">Prêt à donner une nouvelle dimension à votre activité ?</h2>
          <p className="mx-auto mt-5 max-w-2xl leading-7 text-slate-600">Commencez par votre espace professionnel. Les fonctionnalités seront activées progressivement et leur disponibilité sera indiquée clairement.</p>
          <Link to="/login" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-blue-600 px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">Accéder à NEXORA <ArrowRight className="h-4 w-4" /></Link>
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
