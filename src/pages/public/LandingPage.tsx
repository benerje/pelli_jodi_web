import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { UserPlus, LogIn } from 'lucide-react'
import {
  Sparkles,
  Star,
  Heart,
  ShieldCheck,
  Users,
  CheckCircle2,
  Crown,
  Lock,
  BadgeCheck,
  Search,
  UserRound,
  MessageCircleHeart,
  Quote,
  Building2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AnimatedSection, FadeIn } from '@/components/common/AnimatedSection'

const testimonials = [
  { name: 'Meera & Karthik', location: 'Hyderabad', text: 'We found each other on PelliJodi and the journey has been beautiful. The platform made it so easy to connect.', image: '/testimonials/meera-karthik.jpg' },
  { name: 'Lakshmi & Venkat', location: 'Bengaluru', text: 'The filters and matching were spot on. We connected within two weeks and never looked back.', image: '/testimonials/lakshmi-venkat.jpg' },
  { name: 'Divya & Suresh', location: 'Chennai', text: 'PelliJodi felt premium and trustworthy from day one. Our families connected too.', image: '/testimonials/divya-suresh.jpg' },
]

function SectionOrnament({ align = 'center' }: { align?: 'center' | 'left' }) {
  return (
    <div className={align === 'center' ? 'mt-5 flex items-center justify-center gap-2' : 'mt-5 flex items-center gap-2'}>
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-primary/40" />
      <Sparkles className="h-3.5 w-3.5 text-accent" />
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-primary/40" />
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(91,33,182,0.12),_transparent_60%),radial-gradient(ellipse_at_bottom_left,_rgba(212,175,55,0.10),_transparent_60%)]" />
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <img src="/brand/logo-mark.svg" alt="" aria-hidden="true" className="pointer-events-none absolute -right-10 top-10 h-72 w-72 object-contain opacity-[0.04] lg:h-96 lg:w-96" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 lg:pt-16 lg:pb-32">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary"
              >
                <Sparkles className="h-4 w-4" />
                Premium Indian Matrimony
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="mt-6 font-serif text-4xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-7xl"
              >
                Find Your
                <span className="block gold-text">Perfect Jodi</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
              >
                PelliJodi brings together verified, like-minded individuals and families.
                Discover compatible matches with trust, elegance, and a modern experience —
                designed for the way you search for love today.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="mt-8 flex flex-col gap-3 sm:flex-row"
              >
                <Button size="xl" variant="gold" onClick={() => navigate('/register')}>
                  <UserPlus className="h-5 w-5" /> Create Profile
                </Button>
                <Button size="xl" variant="outline" onClick={() => navigate('/login')}>
                  <LogIn className="h-5 w-5" /> Explore Matches
                </Button>
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="mt-3 text-xs text-muted-foreground"
              >
                Start free — upgrade anytime. No credit card required.
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-8 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
              >
                <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-white/70 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>Verified profiles</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-white/70 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <span>Privacy first</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-full border border-border/60 bg-white/70 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                  <Heart className="h-4 w-4 text-accent" fill="currentColor" />
                  <span>Trusted by families</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/20 via-accent/10 to-secondary/20 blur-2xl" />
                <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-white shadow-2xl">
                  <img
                    src="/images/landing/hero-couple.jpg"
                    alt="Indian bride and groom holding hands"
                    className="h-[420px] w-full object-cover object-[center_68%] sm:h-[520px] lg:h-[600px]"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-6 text-white">
                    <div className="flex items-center gap-2 text-sm opacity-90">
                      <BadgeCheck className="h-4 w-4 text-accent" />
                      Verified Match
                    </div>
                    <div className="mt-1 text-2xl font-serif font-bold">Priya & Arjun</div>
                    <div className="text-sm opacity-80">Bengaluru · Married 2024</div>
                  </div>
                </div>

                {/* Floating card */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -left-6 top-10 hidden w-44 rounded-2xl border border-border/60 bg-white/90 p-3 shadow-xl backdrop-blur md:block"
                >
                  <div className="flex items-center gap-3">
                    <img src="/images/landing/priya.jpg" className="h-10 w-10 rounded-full object-cover" alt="" />
                    <div>
                      <div className="text-sm font-semibold text-foreground">Priya, 26</div>
                      <div className="text-xs text-muted-foreground">Chennai</div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                    <Sparkles className="h-3 w-3" /> 95% match
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -right-6 bottom-20 hidden w-44 rounded-2xl border border-border/60 bg-white/90 p-3 shadow-xl backdrop-blur md:block"
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Heart className="h-4 w-4 text-accent" fill="currentColor" /> Interest Sent
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">Rahul accepted your interest</div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <AnimatedSection className="border-y border-border/60 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {[
              { v: '2M+', l: 'Registered Profiles', icon: Users },
              { v: '50K+', l: 'Success Stories', icon: Heart },
              { v: '95%', l: 'Match Accuracy', icon: Sparkles },
              { v: '24/7', l: 'Support', icon: MessageCircleHeart },
            ].map((s) => (
              <FadeIn key={s.l} className="text-center">
                <div className="mx-auto mb-3 flex h-9 w-9 items-center justify-center rounded-full bg-primary/5 text-primary ring-1 ring-primary/10">
                  <s.icon className="h-4 w-4" />
                </div>
                <div className="font-serif text-3xl font-bold text-primary sm:text-4xl">{s.v}</div>
                <div className="mx-auto mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-primary/40 to-accent/40" />
                <div className="mt-1.5 text-sm text-muted-foreground">{s.l}</div>
              </FadeIn>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* How it works */}
      <AnimatedSection id="how-it-works" className="mx-auto max-w-7xl px-4 pb-8 pt-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
            <Sparkles className="h-4 w-4" /> Simple Process
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            How PelliJodi Works
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Three simple steps to find your perfect life partner.
          </p>
          <SectionOrnament />
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { icon: UserRound, title: 'Create Profile', desc: 'Build a detailed profile with photos, preferences, and family details in minutes.', detail: 'Takes ~5 minutes' },
            { icon: Search, title: 'Discover Matches', desc: 'Explore compatible profiles filtered by your preferences and community.', detail: 'Smart filters' },
            { icon: MessageCircleHeart, title: 'Connect & Marry', desc: 'Send interests, chat securely, and take the next step together.', detail: 'Private chat' },
          ].map((step, i) => (
            <FadeIn key={step.title} delay={i * 0.1}>
              <div className="group relative h-full rounded-3xl border border-border/60 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl">
                <div className="absolute -top-4 left-8 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white shadow-md">
                  {i + 1}
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <step.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                <span className="mt-4 inline-flex items-center rounded-full bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary">
                  {step.detail}
                </span>
              </div>
            </FadeIn>
          ))}
        </div>
      </AnimatedSection>

      {/* Why choose */}
      <AnimatedSection id="about" className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <ShieldCheck className="h-4 w-4" /> Why PelliJodi
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              Built on trust, designed for families
            </h2>
            <p className="mt-4 text-muted-foreground">
              Every feature is crafted to make your search safe, simple, and successful.
            </p>
            <SectionOrnament align="left" />
            <div className="mt-8 space-y-5">
              {[
                { icon: BadgeCheck, title: 'Verified Profiles', desc: 'Profiles are reviewed and verified for authenticity.' },
                { icon: Lock, title: 'Privacy Controls', desc: 'You decide who sees your photos and contact details.' },
                { icon: Users, title: 'Family-Friendly', desc: 'Designed for both individuals and families to use together.' },
                { icon: Crown, title: 'Premium Experience', desc: 'Elegant design with dedicated support for premium members.' },
              ].map((f) => (
                <FadeIn key={f.title}>
                  <div className="group -m-2 flex gap-4 rounded-2xl p-2 transition-colors duration-300 hover:bg-white/70">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10 transition-transform duration-300 group-hover:scale-105">
                      <f.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-foreground">{f.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/15 to-accent/15 blur-2xl" />
            <img
              src="/images/landing/why-choose-aesthetic.jpg"
              alt="Indian wedding couple"
              className="relative rounded-[2rem] shadow-2xl"
            />
            <div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-2xl border border-white/60 bg-white/90 px-4 py-2.5 text-xs font-semibold text-foreground shadow-lg backdrop-blur">
              <ShieldCheck className="h-4 w-4 text-primary" /> Your privacy, your control
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Horoscope Matching */}
      <AnimatedSection className="bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div className="relative">
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-accent/20 to-primary/20 blur-2xl" />
              <img
                src="/images/landing/horoscope-matching-aesthetic.jpg"
                alt="Horoscope matching"
                className="relative rounded-[2rem] shadow-2xl"
              />
              <div className="absolute right-5 top-5 flex items-center gap-2 rounded-2xl border border-white/60 bg-white/90 px-4 py-2.5 text-xs font-semibold text-foreground shadow-lg backdrop-blur">
                <Star className="h-4 w-4 text-accent" fill="currentColor" /> Guna Milan · 36 points
              </div>
            </div>
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" /> Horoscope Matching
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                Match made in the stars
              </h2>
              <p className="mt-4 text-muted-foreground">
                PelliJodi brings traditional horoscope compatibility together with modern
                matchmaking — so families can trust both heart and heritage.
              </p>
              <SectionOrnament align="left" />
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { title: 'Kundali Matching', desc: 'Compare birth charts for compatibility.' },
                  { title: 'Guna Milan', desc: 'Ashtakoota score out of 36.' },
                  { title: 'Dosha Analysis', desc: 'Mangal & other dosha insights.' },
                  { title: 'Family Alignment', desc: 'Shared values and traditions.' },
                ].map((f) => (
                  <FadeIn key={f.title}>
                    <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
                      <div className="flex items-center gap-2">
                        <Star className="h-5 w-5 text-accent" fill="currentColor" />
                        <h3 className="font-serif text-base font-bold text-foreground">{f.title}</h3>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                    </div>
                  </FadeIn>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Success stories */}
      <AnimatedSection id="success" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
            <Heart className="h-4 w-4" fill="currentColor" /> Success Stories
          </span>
          <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
            Real couples, real love
          </h2>
          <SectionOrnament />
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <FadeIn key={t.name} delay={i * 0.1}>
              <div className="h-full rounded-3xl border border-border/60 bg-gradient-to-br from-white to-primary/[0.03] p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <Quote className="h-8 w-8 text-accent/60" />
                  <div className="flex items-center gap-0.5 text-accent">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <Star key={star} className="h-3.5 w-3.5" fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground/80">“{t.text}”</p>
                <div className="mt-6 flex items-center gap-3">
                  <img src={t.image} alt={t.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-accent/30" />
                  <div>
                    <div className="flex items-center gap-1.5 font-serif text-sm font-bold text-foreground">
                      {t.name} <BadgeCheck className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="text-xs text-muted-foreground">{t.location}</div>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </AnimatedSection>

      {/* Partner login */}
      <AnimatedSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-border/60 bg-gradient-to-br from-white via-white to-primary/[0.04] p-6 text-center shadow-sm transition-shadow duration-300 hover:shadow-md sm:flex-row sm:items-center sm:p-8 sm:text-left">
          <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Building2 className="h-6 w-6" />
            </div>
            <div className="w-full min-w-0">
              <div className="mb-2 flex justify-center sm:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/5 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  <Sparkles className="h-3 w-3" /> Free plan available
                </span>
              </div>
              <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">
                Are you a marriage bureau or matchmaker?
              </h2>
              <p className="mx-auto mt-1 max-w-2xl text-sm text-muted-foreground sm:mx-0">
                Sign in to the partner portal to manage client profiles, publish your business page and stories, and respond to member interests.
              </p>
              <div className="mt-4 grid w-full gap-3 text-left sm:grid-cols-3">
                {[
                  {
                    title: 'Partner login',
                    desc: 'Use your registered business email or mobile number and password. Partner and member sessions stay separate.',
                  },
                  {
                    title: 'Business profile',
                    desc: 'Add your logo, description, address, contact details, WhatsApp, website and social links for your public page.',
                  },
                  {
                    title: 'Client profiles',
                    desc: 'Create profiles with education, family, horoscope, preferences and photos, then handle interests from one dashboard.',
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-2xl border border-border/60 bg-background/60 p-3 transition-colors hover:border-primary/25 hover:bg-white">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> {item.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                New partner? Register your business and get listed in the public directory. Forgot your password? Use the reset link on the partner login page.
              </p>
            </div>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <Button variant="outline" size="sm" onClick={() => navigate('/partner/login')}>
              <LogIn className="h-4 w-4" /> Partner Login
            </Button>
            <Button variant="gold" size="sm" onClick={() => navigate('/partner/register')}>
              <Building2 className="h-4 w-4" /> List Your Business
            </Button>
          </div>
        </div>
      </AnimatedSection>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-gradient-to-b from-white to-[#FBF8FC]">
        <div className="h-0.5 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center">
                <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-10 w-auto" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                Premium matrimonial platform connecting hearts across India.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-semibold">
                <Link to="/partner/login" className="text-primary hover:underline">Partner Login</Link>
                <Link to="/partner/register" className="text-muted-foreground transition-colors hover:text-primary">List Your Business</Link>
              </div>
            </div>
            {[
              { title: 'Company', links: ['About Us', 'How It Works', 'Membership', 'Contact'] },
              { title: 'Support', links: ['Help Center', 'Privacy Policy', 'Terms', 'Safety Tips'] },
              { title: 'Community', links: ['Success Stories', 'Blog', 'FAQ', 'Careers'] },
            ].map((col) => (
              <div key={col.title}>
                <div className="text-sm font-semibold text-foreground">{col.title}</div>
                <ul className="mt-3 space-y-2">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-primary">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 border-t border-border/60 pt-6 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} PelliJodi. All rights reserved. Made with ❤️ in India.
          </div>
        </div>
      </footer>
    </div>
  )
}
