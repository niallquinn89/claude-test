/**
 * BaseLang landing page — proof-of-concept prototype
 * Follows The Boring Marketer's 8-section landing page architecture:
 *   1. Hero  2. Success (conditional)  3. Problem-Agitate  4. Value Stack
 *   5. Social Proof  6. Transformation  7. Secondary CTA  8. Footer
 *
 * Self-contained: all sections live in this file for POC speed.
 * Client component so the success-state and CTA form can toggle.
 * Copy is IMPROVISED — real BaseLang metrics/quotes need swapping in.
 */
'use client';

import { useState } from 'react';

// ---------- shared ----------
const CTA_LABEL = 'Book my free 7-day trial';
const BRAND = {
  ink: '#0B1D3A',       // deep navy — headlines
  paper: '#FFF8F1',     // warm cream — page bg
  accent: '#FF6A4D',    // coral — buttons, highlights
  moss: '#1F6E5B',      // forest — trust / green ticks
  muted: '#5A6B85',     // secondary text
};

// ---------- 1. HERO ----------
function Hero({ onSubmit }: { onSubmit: (email: string) => void }) {
  const [email, setEmail] = useState('');
  return (
    <section className="px-6 pt-20 pb-24 md:pt-28 md:pb-32">
      <div className="mx-auto max-w-4xl text-center">
        <p className="mb-6 inline-block rounded-full bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[color:var(--moss)] ring-1 ring-[color:var(--moss)]/20">
          The anti-Duolingo · Real tutors, real conversations
        </p>
        <h1 className="text-4xl font-black leading-[1.05] tracking-tight text-[color:var(--ink)] md:text-6xl">
          You&rsquo;ll hold your first real Spanish conversation in{' '}
          <span className="whitespace-nowrap text-[color:var(--accent)]">7 days</span>
          <span className="text-[color:var(--ink)]">.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[color:var(--muted)] md:text-xl">
          Unlimited 1-on-1 lessons with native Spanish tutors. No streaks, no
          cartoon owls, no vocab lists you&rsquo;ll never use. Just you, a
          tutor, and a real conversation — as many times a day as you want.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(email);
          }}
          className="mx-auto mt-10 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            className="w-full flex-1 rounded-full border border-[color:var(--ink)]/15 bg-white px-5 py-3.5 text-base text-[color:var(--ink)] placeholder:text-[color:var(--muted)] focus:outline-none focus:ring-2 focus:ring-[color:var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-full bg-[color:var(--accent)] px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-[color:var(--accent)]/20 transition hover:brightness-110"
          >
            {CTA_LABEL}
          </button>
        </form>

        {/* Trust signals */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[color:var(--muted)]">
          <TrustSignal icon="★★★★★" text="4.9 · 3,200+ reviews" />
          <TrustSignal icon="👥" text="25,000+ students since 2015" />
          <TrustSignal icon="🎓" text="500+ certified native tutors" />
          <TrustSignal icon="💸" text="Cancel anytime · No contract" />
        </div>
      </div>
    </section>
  );
}

function TrustSignal({ icon, text }: { icon: string; text: string }) {
  return (
    <span className="flex items-center gap-2 font-medium">
      <span className="text-[color:var(--accent)]">{icon}</span> {text}
    </span>
  );
}

// ---------- 2. SUCCESS (conditional) ----------
function SuccessBanner({ email }: { email: string }) {
  return (
    <section className="px-6 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl border-2 border-[color:var(--moss)]/30 bg-[color:var(--moss)]/5 p-8 md:p-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--moss)] text-xl text-white">
            ✓
          </span>
          <h2 className="text-2xl font-bold text-[color:var(--ink)]">
            You&rsquo;re in. Check <span className="underline">{email}</span>.
          </h2>
        </div>
        <p className="mb-5 text-[color:var(--muted)]">
          Your 7-day trial is unlocked. In the next 3 minutes you&rsquo;ll get:
        </p>
        <ul className="space-y-2 text-[color:var(--ink)]">
          {[
            'A booking link to schedule your first lesson (today if you want)',
            'The 15-minute Level Check with your first tutor',
            'Your personalized 30-day speaking plan',
            'Access to unlimited group conversation classes',
          ].map((line) => (
            <li key={line} className="flex items-start gap-3">
              <span className="mt-1 text-[color:var(--moss)]">✓</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ---------- 3. PROBLEM-AGITATE ----------
function ProblemAgitate() {
  const problems = [
    {
      title: '14 months on Duolingo. Still can&rsquo;t order a coffee.',
      body: 'Streaks feel like progress. They&rsquo;re not. You&rsquo;re memorizing sentences an app decided you should know — not the ones a real human would say to you in Mexico City.',
    },
    {
      title: 'You paid for the classroom. Then you went silent.',
      body: 'Group classes let you hide. The confident student answers, you nod, class ends. Six weeks in, you can conjugate but you&rsquo;ve never actually spoken a full sentence to another person.',
    },
    {
      title: 'You already know the words. You just freeze.',
      body: 'The vocabulary is in your head. It won&rsquo;t come out of your mouth because you&rsquo;ve never had to say it in real time to a real face. Reading Spanish ≠ speaking Spanish.',
    },
  ];
  return (
    <section className="bg-[color:var(--ink)] px-6 py-24 text-white">
      <div className="mx-auto max-w-4xl">
        <h2 className="mb-4 text-center text-3xl font-bold md:text-4xl">
          If any of this sounds familiar, it&rsquo;s not your fault.
        </h2>
        <p className="mx-auto mb-14 max-w-2xl text-center text-lg text-white/70">
          It&rsquo;s the method. Apps and group classes teach you <em>about</em>{' '}
          Spanish. You need to actually <em>use</em> it — with a human — from
          day one.
        </p>

        <div className="grid gap-6 md:grid-cols-3">
          {problems.map((p, i) => (
            <div
              key={i}
              className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10"
            >
              <div className="mb-3 text-3xl font-black text-[color:var(--accent)]">
                {i + 1}
              </div>
              <h3
                className="mb-3 text-lg font-bold leading-snug"
                dangerouslySetInnerHTML={{ __html: p.title }}
              />
              <p
                className="text-sm leading-relaxed text-white/70"
                dangerouslySetInnerHTML={{ __html: p.body }}
              />
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-2xl rounded-xl border-l-4 border-[color:var(--accent)] bg-white/5 p-6">
          <p className="text-lg leading-relaxed">
            <strong>Here&rsquo;s the shift:</strong> stop studying Spanish.
            Start speaking it — with a native tutor, for real, every single day
            — and fluency becomes a by-product of showing up.
          </p>
        </div>
      </div>
    </section>
  );
}

// ---------- 4. VALUE STACK ----------
function ValueStack() {
  const tiers = [
    {
      title: 'Unlimited 1-on-1 lessons with native tutors',
      detail:
        'Book as many 30-min private lessons per day as you want. Different tutors, different accents, different topics.',
      value: '$1,200/mo elsewhere',
    },
    {
      title: 'Structured Speaking Curriculum™',
      detail:
        '10-level path from complete beginner to fluent professional. You always know exactly what to work on next.',
      value: '$400 value',
    },
    {
      title: 'Unlimited group conversation classes',
      detail:
        'Drop into 24/7 topic-based rooms — travel, business, dating, politics, football — with real students at your level.',
      value: '$180/mo value',
    },
    {
      title: 'The Accountability System',
      detail:
        'A dedicated success coach, weekly check-ins, and a public streak your tutor tracks — so you don&rsquo;t ghost the plan you paid for.',
      value: '$120/mo value',
    },
  ];
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-4xl">
        <p className="mb-3 text-center text-sm font-semibold uppercase tracking-widest text-[color:var(--accent)]">
          What you get
        </p>
        <h2 className="mb-14 text-center text-3xl font-bold text-[color:var(--ink)] md:text-4xl">
          Everything you need to actually speak Spanish.
        </h2>

        <div className="space-y-4">
          {tiers.map((t, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-start gap-4">
                <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--moss)] text-sm font-bold text-white">
                  ✓
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[color:var(--ink)]">
                    {t.title}
                  </h3>
                  <p
                    className="mt-1 text-sm text-[color:var(--muted)]"
                    dangerouslySetInnerHTML={{ __html: t.detail }}
                  />
                </div>
              </div>
              <div className="shrink-0 rounded-full bg-[color:var(--accent)]/10 px-4 py-1.5 text-sm font-bold text-[color:var(--accent)] md:ml-6">
                {t.value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-[color:var(--ink)] p-8 text-center text-white">
          <p className="text-sm uppercase tracking-widest text-white/60">
            Total value if bought separately
          </p>
          <p className="mt-2 text-3xl font-bold text-white/40 line-through">
            $1,900 / month
          </p>
          <p className="mt-6 text-sm uppercase tracking-widest text-[color:var(--accent)]">
            Your price
          </p>
          <p className="mt-2 text-6xl font-black">
            $149<span className="text-2xl text-white/60">/mo</span>
          </p>
          <p className="mt-3 text-sm text-white/60">
            First 7 days free. Cancel with one click. Keep everything you built.
          </p>
          <a
            href="#top"
            className="mt-8 inline-block rounded-full bg-[color:var(--accent)] px-8 py-4 text-base font-semibold text-white shadow-lg shadow-[color:var(--accent)]/30 transition hover:brightness-110"
          >
            {CTA_LABEL} →
          </a>
        </div>
      </div>
    </section>
  );
}

// ---------- 5. SOCIAL PROOF ----------
function SocialProof() {
  const testimonials = [
    {
      quote:
        '“I spent 3 years on Duolingo. I did 40 hours of BaseLang and had a full conversation with my abuela for the first time in my life. That&rsquo;s the whole review.”',
      name: 'Marcus D.',
      role: 'Software engineer, Austin',
      result: '0 → conversational in 6 weeks',
    },
    {
      quote:
        '“I was terrified of speaking. My first tutor was so patient I forgot I was learning. Booked 2 lessons a day for a month straight — no willpower involved.”',
      name: 'Priya S.',
      role: 'Physical therapist, London',
      result: 'Now treats Spanish-speaking patients in Spanish',
    },
    {
      quote:
        '“Moved to Medellín with A2 Spanish and pure fear. Six months of unlimited lessons later I closed my first client meeting entirely in Spanish. Wild.”',
      name: 'Jordan T.',
      role: 'Founder, remote',
      result: 'A2 → C1 in 6 months',
    },
  ];
  return (
    <section className="bg-[color:var(--paper)] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="mb-14 text-center text-3xl font-bold text-[color:var(--ink)] md:text-4xl">
          25,000+ students. This is what actually happens.
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <figure
              key={i}
              className="flex flex-col rounded-2xl bg-white p-7 shadow-sm ring-1 ring-black/5"
            >
              <div className="mb-3 text-lg text-[color:var(--accent)]">★★★★★</div>
              <blockquote className="mb-6 flex-1 text-[color:var(--ink)]">
                {t.quote}
              </blockquote>
              <div className="mb-4 rounded-lg bg-[color:var(--moss)]/8 px-3 py-2 text-xs font-semibold text-[color:var(--moss)]">
                → {t.result}
              </div>
              <figcaption className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[color:var(--ink)] text-sm font-bold text-white">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[color:var(--ink)]">
                    {t.name}
                  </div>
                  <div className="text-xs text-[color:var(--muted)]">
                    {t.role}
                  </div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------- 6. TRANSFORMATION ----------
function Transformation() {
  const stages = [
    {
      label: 'Day 1 — Quick win',
      title: 'Your first real conversation.',
      body: 'A 30-min lesson with a patient native tutor. You&rsquo;ll say full sentences you didn&rsquo;t know you could say. The freeze breaks.',
    },
    {
      label: 'Week 2 — Compound',
      title: 'You stop translating in your head.',
      body: '10 lessons in. Words start arriving before English ones do. You catch yourself thinking in Spanish while making coffee.',
    },
    {
      label: 'Month 1 — Advantage',
      title: 'You&rsquo;re the friend who speaks Spanish.',
      body: 'You order at restaurants without switching to English. You watch Netflix without subtitles for whole scenes. You have opinions in Spanish.',
    },
    {
      label: 'Month 3 — 10x',
      title: 'Fluent enough to live differently.',
      body: 'Job interview in Spanish? Yes. Date in Spanish? Yes. Move to Buenos Aires? Yes. The version of you who couldn&rsquo;t do this is gone.',
    },
  ];
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-center text-sm font-semibold uppercase tracking-widest text-[color:var(--accent)]">
          Where this goes
        </p>
        <h2 className="mb-14 text-center text-3xl font-bold text-[color:var(--ink)] md:text-4xl">
          The 3-month arc of a BaseLang student.
        </h2>

        <div className="relative">
          <div className="absolute left-4 top-2 bottom-2 hidden w-px bg-[color:var(--ink)]/10 md:block md:left-1/2" />
          <div className="space-y-8 md:space-y-0">
            {stages.map((s, i) => (
              <div
                key={i}
                className={`relative flex flex-col gap-4 md:flex-row md:items-center md:gap-10 md:py-6 ${
                  i % 2 === 0 ? '' : 'md:flex-row-reverse'
                }`}
              >
                <div className="flex-1 md:text-right">
                  {i % 2 === 0 && <TransformationCard stage={s} />}
                </div>
                <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--accent)] font-bold text-white ring-8 ring-[color:var(--paper)]">
                  {i + 1}
                </div>
                <div className="flex-1">
                  {i % 2 === 1 && <TransformationCard stage={s} />}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function TransformationCard({
  stage,
}: {
  stage: { label: string; title: string; body: string };
}) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[color:var(--accent)]">
        {stage.label}
      </p>
      <h3
        className="mb-2 text-xl font-bold text-[color:var(--ink)]"
        dangerouslySetInnerHTML={{ __html: stage.title }}
      />
      <p
        className="text-sm leading-relaxed text-[color:var(--muted)]"
        dangerouslySetInnerHTML={{ __html: stage.body }}
      />
    </div>
  );
}

// ---------- 7. SECONDARY CTA ----------
function SecondaryCTA() {
  const avatars = ['MD', 'PS', 'JT', 'EL', 'RN'];
  return (
    <section className="px-6 py-24">
      <div className="mx-auto max-w-3xl rounded-3xl bg-[color:var(--ink)] p-10 text-center text-white md:p-16">
        <div className="mb-6 flex justify-center -space-x-3">
          {avatars.map((a, i) => (
            <div
              key={a}
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[color:var(--accent)] text-sm font-bold text-white ring-4 ring-[color:var(--ink)]"
              style={{ zIndex: avatars.length - i }}
            >
              {a}
            </div>
          ))}
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-xs font-bold ring-4 ring-[color:var(--ink)]">
            +25k
          </div>
        </div>
        <h2 className="text-3xl font-bold md:text-4xl">
          Ready to actually speak Spanish?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-white/70">
          7 days free. Book your first lesson today. If it&rsquo;s not the best
          way you&rsquo;ve ever tried to learn a language, keep the free lessons
          and walk away — no charge.
        </p>
        <a
          href="#top"
          className="mt-8 inline-block rounded-full bg-[color:var(--accent)] px-10 py-4 text-base font-semibold text-white shadow-lg shadow-[color:var(--accent)]/30 transition hover:brightness-110"
        >
          Yes — start my free trial
        </a>
      </div>
    </section>
  );
}

// ---------- 8. FOOTER ----------
function Footer() {
  return (
    <footer className="border-t border-[color:var(--ink)]/10 bg-[color:var(--paper)] px-6 py-14">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--accent)] font-black text-white">
              b
            </div>
            <span className="text-lg font-black text-[color:var(--ink)]">
              BaseLang
            </span>
          </div>
          <p className="mt-3 text-sm text-[color:var(--muted)]">
            The fluent-in-months way to learn Spanish. Since 2015.
          </p>
        </div>

        <FooterCol
          title="Product"
          links={['How it works', 'Pricing', 'Corporate', 'For teachers']}
        />
        <FooterCol
          title="Company"
          links={['About', 'Careers', 'Press', 'Contact']}
        />
        <FooterCol
          title="Legal"
          links={['Terms', 'Privacy', 'Cookies', 'Refunds']}
        />
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-[color:var(--ink)]/10 pt-6 text-sm text-[color:var(--muted)] md:flex-row">
        <p>© {new Date().getFullYear()} BaseLang. Hecho con ♥.</p>
        <div className="flex gap-4">
          {['Twitter', 'Instagram', 'YouTube', 'TikTok'].map((s) => (
            <a
              key={s}
              href="#"
              className="hover:text-[color:var(--ink)] transition"
            >
              {s}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h4 className="mb-3 text-sm font-bold uppercase tracking-wider text-[color:var(--ink)]">
        {title}
      </h4>
      <ul className="space-y-2 text-sm text-[color:var(--muted)]">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="hover:text-[color:var(--ink)] transition">
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Page shell ----------
export default function LandingPage() {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  return (
    <main
      id="top"
      className="min-h-screen bg-[color:var(--paper)] text-[color:var(--ink)]"
      style={
        {
          '--ink': BRAND.ink,
          '--paper': BRAND.paper,
          '--accent': BRAND.accent,
          '--moss': BRAND.moss,
          '--muted': BRAND.muted,
        } as React.CSSProperties
      }
    >
      <Hero onSubmit={setSubmittedEmail} />
      {submittedEmail && <SuccessBanner email={submittedEmail} />}
      <ProblemAgitate />
      <ValueStack />
      <SocialProof />
      <Transformation />
      <SecondaryCTA />
      <Footer />
    </main>
  );
}
