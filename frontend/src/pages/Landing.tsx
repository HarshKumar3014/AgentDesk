import { Link } from "react-router-dom";
import {
  Cpu, Search, Wrench, ShieldCheck, ArrowRight, Terminal,
  Database, GitBranch, Lock, Gauge, CircleCheck, AlertTriangle,
} from "lucide-react";

const AGENTS = [
  {
    icon: Cpu,
    name: "Intake & Classification",
    desc: "Reads the ticket, predicts category, urgency and assignment group.",
    out: "category · urgency · group",
  },
  {
    icon: Search,
    name: "Knowledge Retrieval",
    desc: "Vector-searches 25k historical incidents for the closest precedents.",
    out: "top-5 similar incidents",
  },
  {
    icon: Wrench,
    name: "Resolution & Action",
    desc: "Drafts a root-cause + fix grounded strictly in retrieved evidence.",
    out: "draft resolution",
  },
  {
    icon: ShieldCheck,
    name: "Governance & Escalation",
    desc: "Scores grounding, then auto-resolves or escalates to a human.",
    out: "decision · grounding score",
  },
];

function Nav() {
  return (
    <nav className="fixed top-4 inset-x-4 z-50 max-w-6xl mx-auto">
      <div className="glass-dark px-5 h-14 flex items-center gap-3">
        <Terminal size={18} className="text-run" />
        <span className="font-mono font-semibold text-ink-200 text-sm tracking-tight">
          agentic<span className="text-run">·</span>itsm
        </span>
        <div className="ml-auto flex items-center gap-1">
          <a href="#pipeline" className="hidden sm:block btn-outline border-0 px-3 py-1.5 text-ink-400 hover:text-ink-200">
            Pipeline
          </a>
          <a href="#grounding" className="hidden sm:block btn-outline border-0 px-3 py-1.5 text-ink-400 hover:text-ink-200">
            Grounding
          </a>
          <Link to="/triage" className="btn-run px-4 py-1.5">
            Try it <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  return (
    <section className="relative pt-40 pb-24 px-6 overflow-hidden">
      <div className="absolute inset-0 grid-glow [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-3xl opacity-20"
        style={{ background: "radial-gradient(circle, #22c55e 0%, transparent 70%)" }}
      />
      <div className="relative max-w-5xl mx-auto text-center">
        <div className="chip mx-auto mb-6 animate-fade-up">
          <span className="w-1.5 h-1.5 rounded-full bg-run animate-pulse-dot" />
          4 agents · LangGraph · runs fully local
        </div>
        <h1 className="font-display text-5xl md:text-6xl font-bold leading-[1.05] tracking-tight text-ink-200 animate-fade-up">
          ITSM triage that
          <br />
          <span className="text-gradient-run">resolves before it escalates.</span>
        </h1>
        <p className="mt-6 text-lg text-ink-400 max-w-2xl mx-auto leading-relaxed animate-fade-up">
          A multi-agent pipeline classifies every incident, retrieves precedent from
          25k past resolutions, drafts a grounded fix, and only auto-resolves when the
          evidence backs it. ServiceNow-shaped, end to end.
        </p>
        <div className="mt-9 flex items-center justify-center gap-3 animate-fade-up">
          <Link to="/triage" className="btn-run px-6 py-3 text-base">
            Triage an incident <ArrowRight size={16} />
          </Link>
          <Link to="/console" className="btn-outline px-6 py-3 text-base">
            Open the console
          </Link>
        </div>
      </div>

      {/* Terminal-style pipeline preview */}
      <div className="relative max-w-3xl mx-auto mt-16 animate-fade-up">
        <div className="glass-dark overflow-hidden">
          <div className="flex items-center gap-2 px-4 h-9 border-b border-ink-700/70 bg-ink-900/60">
            <span className="w-2.5 h-2.5 rounded-full bg-ink-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-ink-600" />
            <span className="w-2.5 h-2.5 rounded-full bg-ink-600" />
            <span className="ml-2 font-mono text-xs text-ink-500">pipeline.run(INC0098)</span>
          </div>
          <div className="p-5 font-mono text-[13px] space-y-2 text-left">
            <p className="text-ink-500"><span className="text-run">→</span> intake     <span className="text-ink-300">category=network urgency=2 group="Network Ops"</span></p>
            <p className="text-ink-500"><span className="text-run">→</span> retrieval  <span className="text-ink-300">5 precedents · top score 0.91</span></p>
            <p className="text-ink-500"><span className="text-run">→</span> resolution <span className="text-ink-300">draft ready · grounding 0.81</span></p>
            <p className="text-ink-500"><span className="text-run">→</span> governance <span className="text-run font-semibold">AUTO_RESOLVE ✓</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Pipeline() {
  return (
    <section id="pipeline" className="relative px-6 py-24 border-t border-ink-800">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl">
          <p className="chip mb-4"><GitBranch size={13} /> the graph</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-200 tracking-tight">
            Four agents, one append-only trace.
          </h2>
          <p className="mt-4 text-ink-400 leading-relaxed">
            Every incident flows through the same deterministic LangGraph. Each node
            logs its input, reasoning and output — so every decision is auditable, not a
            black box.
          </p>
        </div>

        <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {AGENTS.map((a, i) => {
            const Icon = a.icon;
            return (
              <div
                key={a.name}
                className="glass-dark p-5 hover:border-run/40 transition-colors duration-200 group relative"
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="w-10 h-10 rounded-lg bg-ink-900 border border-ink-700 flex items-center justify-center text-run group-hover:shadow-glow transition-shadow">
                    <Icon size={18} />
                  </span>
                  <span className="font-mono text-xs text-ink-600">0{i + 1}</span>
                </div>
                <h3 className="font-display font-semibold text-ink-200 text-[15px]">{a.name}</h3>
                <p className="mt-2 text-sm text-ink-400 leading-relaxed">{a.desc}</p>
                <p className="mt-4 chip text-run border-run/30 bg-run/5">{a.out}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Grounding() {
  return (
    <section id="grounding" className="relative px-6 py-24 border-t border-ink-800">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="chip mb-4"><ShieldCheck size={13} /> anti-hallucination</p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-200 tracking-tight">
            It won't auto-resolve on a guess.
          </h2>
          <p className="mt-4 text-ink-400 leading-relaxed">
            Before any answer is trusted, the platform scores how well the draft is
            actually supported by retrieved evidence — combining retrieval similarity
            with an LLM self-critique. Below threshold, it escalates to a human instead
            of inventing a fix.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              ["Retrieval similarity", "How close the draft sits to real precedent."],
              ["LLM self-critique", "Model scores its own answer against the evidence."],
              ["Governance threshold", "Only grounded, low-urgency tickets auto-close."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <CircleCheck size={18} className="text-run shrink-0 mt-0.5" />
                <span className="text-sm text-ink-300">
                  <span className="font-medium text-ink-200">{t}.</span> {d}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Grounding gauge mock */}
        <div className="glass-dark p-6">
          <div className="flex items-center justify-between mb-5">
            <span className="font-mono text-xs text-ink-500">grounding_score</span>
            <span className="chip text-run border-run/30 bg-run/5">
              <CircleCheck size={12} /> grounded
            </span>
          </div>
          <div className="flex items-end gap-3 mb-2">
            <span className="font-mono text-5xl font-bold text-ink-200 tabular-nums">0.81</span>
            <span className="font-mono text-sm text-ink-500 mb-2">/ thr 0.60</span>
          </div>
          <div className="h-2 rounded-full bg-ink-900 overflow-hidden mb-6">
            <div className="h-full rounded-full bg-run animate-flow"
              style={{ width: "81%", backgroundImage: "linear-gradient(90deg,#16a34a,#22c55e,#16a34a)", backgroundSize: "200% 100%" }} />
          </div>
          <div className="space-y-3 font-mono text-xs">
            <Row label="retrieval_similarity" val="0.73" />
            <Row label="llm_critique_score" val="0.90" />
            <div className="border-t border-ink-800 pt-3 flex items-center justify-between">
              <span className="text-ink-400">decision</span>
              <span className="text-run font-semibold">auto_resolve</span>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs text-ink-500">
            <AlertTriangle size={13} className="text-high" />
            Below 0.60 → escalate, leave open, write a human work note.
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ label, val }: { label: string; val: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-ink-500">{label}</span>
      <span className="text-ink-300 tabular-nums">{val}</span>
    </div>
  );
}

function Stats() {
  const items = [
    { icon: Database, k: "25,000", v: "incidents indexed for retrieval" },
    { icon: GitBranch, k: "4", v: "agents in the LangGraph pipeline" },
    { icon: Lock, k: "100%", v: "local — Ollama or Groq, no paid API" },
    { icon: Gauge, k: "0.60", v: "default grounding threshold" },
  ];
  return (
    <section className="px-6 py-20 border-t border-ink-800">
      <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-px bg-ink-800 rounded-xl overflow-hidden border border-ink-800">
        {items.map(({ icon: Icon, k, v }) => (
          <div key={k} className="bg-ink-950 p-7">
            <Icon size={18} className="text-run mb-3" />
            <p className="font-mono text-3xl font-bold text-ink-200 tabular-nums">{k}</p>
            <p className="mt-1 text-sm text-ink-500 leading-snug">{v}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    ["Describe the issue", "Type a short description like you would in a real ITSM form."],
    ["Agents run live", "Classification, retrieval, drafting and governance execute in order."],
    ["Get a grounded answer", "See the recommendation, the evidence, and whether it's trusted."],
  ];
  return (
    <section className="px-6 py-24 border-t border-ink-800">
      <div className="max-w-6xl mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-ink-200 tracking-tight text-center">
          From symptom to resolution in one pass.
        </h2>
        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {steps.map(([t, d], i) => (
            <div key={t} className="relative">
              <span className="font-mono text-run text-sm">step 0{i + 1}</span>
              <h3 className="font-display font-semibold text-ink-200 text-lg mt-2">{t}</h3>
              <p className="mt-2 text-sm text-ink-400 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link to="/triage" className="btn-run px-6 py-3 text-base">
            Run your first triage <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="px-6 py-10 border-t border-ink-800">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center gap-3 justify-between">
        <div className="flex items-center gap-2 font-mono text-sm text-ink-500">
          <Terminal size={16} className="text-run" />
          agentic·itsm
        </div>
        <p className="text-xs text-ink-600 text-center sm:text-right">
          PoC on a synthetic dataset (HugBor/servicenow_incidents_25k_slm4). Metrics are
          benchmark-only, not generalizable.
        </p>
      </div>
    </footer>
  );
}

export function Landing() {
  return (
    <div className="min-h-screen bg-ink-950 text-ink-300 font-sans selection:bg-run/30">
      <Nav />
      <Hero />
      <Pipeline />
      <Grounding />
      <Stats />
      <HowItWorks />
      <Footer />
    </div>
  );
}
