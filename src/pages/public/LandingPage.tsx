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
  ChevronDown,
  BadgeCheck,
  Lock,
  Search,
  UserRound,
  MessageCircleHeart,
  Quote,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AnimatedSection, FadeIn } from '@/components/common/AnimatedSection'

const testimonials = [
  { name: 'Meera & Karthik', location: 'Hyderabad', text: 'We found each other on PelliJodi and the journey has been beautiful. The platform made it so easy to connect.', image: '/testimonials/meera-karthik.jpg' },
  { name: 'Lakshmi & Venkat', location: 'Bengaluru', text: 'The filters and matching were spot on. We connected within two weeks and never looked back.', image: '/testimonials/lakshmi-venkat.jpg' },
  { name: 'Divya & Suresh', location: 'Chennai', text: 'PelliJodi felt premium and trustworthy from day one. Our families connected too.', image: '/testimonials/divya-suresh.jpg' },
]

const faqs = [
  { q: 'How does PelliJodi work?', a: 'Create your profile, browse matches, send interests, and connect. Our smart matching helps you find compatible partners faster.' },
  { q: 'Is my profile information safe?', a: 'Yes. We use secure storage, privacy controls, and verification. You control what others see.' },
  { q: 'Can I use PelliJodi for free?', a: 'Yes, you can create a profile and explore basic matches for free. Upgrade for unlimited features.' },
  { q: 'How are matches recommended?', a: 'Based on your preferences, community, location, education, and partner expectations.' },
  { q: 'Can I hide my profile?', a: 'Yes, you can control profile visibility from your settings at any time.' },
]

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

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-10 flex items-center gap-6 text-sm text-muted-foreground"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Verified profiles</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <span>Privacy first</span>
                </div>
                <div className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-accent" fill="currentColor" />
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
                    alt="Happy Indian couple"
                    className="h-[420px] w-full object-cover sm:h-[520px] lg:h-[600px]"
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
              { v: '2M+', l: 'Registered Profiles' },
              { v: '50K+', l: 'Success Stories' },
              { v: '95%', l: 'Match Accuracy' },
              { v: '24/7', l: 'Support' },
            ].map((s) => (
              <FadeIn key={s.l} className="text-center">
                <div className="font-serif text-3xl font-bold text-primary sm:text-4xl">{s.v}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.l}</div>
              </FadeIn>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* How it works */}
      <AnimatedSection id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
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
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            { icon: UserRound, title: 'Create Profile', desc: 'Build a detailed profile with photos, preferences, and family details in minutes.' },
            { icon: Search, title: 'Discover Matches', desc: 'Explore compatible profiles filtered by your preferences and community.' },
            { icon: MessageCircleHeart, title: 'Connect & Marry', desc: 'Send interests, chat securely, and take the next step together.' },
          ].map((step, i) => (
            <FadeIn key={step.title} delay={i * 0.1}>
              <div className="group relative h-full rounded-3xl border border-border/60 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="absolute -top-4 left-8 flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white shadow-md">
                  {i + 1}
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <step.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-5 font-serif text-xl font-bold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </AnimatedSection>

      {/* Why choose */}
      <AnimatedSection id="about" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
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
            <div className="mt-8 space-y-5">
              {[
                { icon: BadgeCheck, title: 'Verified Profiles', desc: 'Profiles are reviewed and verified for authenticity.' },
                { icon: Lock, title: 'Privacy Controls', desc: 'You decide who sees your photos and contact details.' },
                { icon: Users, title: 'Family-Friendly', desc: 'Designed for both individuals and families to use together.' },
                { icon: Crown, title: 'Premium Experience', desc: 'Elegant design with dedicated support for premium members.' },
              ].map((f) => (
                <FadeIn key={f.title}>
                  <div className="flex gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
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
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { title: 'Kundali Matching', desc: 'Compare birth charts for compatibility.' },
                  { title: 'Guna Milan', desc: 'Ashtakoota score out of 36.' },
                  { title: 'Dosha Analysis', desc: 'Mangal & other dosha insights.' },
                  { title: 'Family Alignment', desc: 'Shared values and traditions.' },
                ].map((f) => (
                  <FadeIn key={f.title}>
                    <div className="rounded-2xl border border-border/60 bg-white p-5 shadow-sm">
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
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <FadeIn key={t.name} delay={i * 0.1}>
              <div className="h-full rounded-3xl border border-border/60 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                <Quote className="h-8 w-8 text-accent/60" />
                <p className="mt-3 text-sm leading-relaxed text-foreground/80">“{t.text}”</p>
                <div className="mt-6 flex items-center gap-3">
                  <img src={t.image} alt={t.name} className="h-12 w-12 rounded-full object-cover ring-2 ring-accent/30" />
                  <div>
                    <div className="font-serif text-sm font-bold text-foreground">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.location}</div>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </AnimatedSection>

      {/* FAQ */}
      <AnimatedSection className="bg-muted/40 py-20 lg:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">Frequently Asked Questions</h2>
          </div>
          <div className="mt-10 space-y-3">
            {faqs.map((f, i) => (
              <details key={i} className="group rounded-2xl border border-border/60 bg-white p-5 shadow-sm transition-all open:shadow-md">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-foreground">
                  {f.q}
                  <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* CTA */}
      <AnimatedSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-8 py-16 text-center text-white shadow-2xl lg:px-16 lg:py-20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,255,255,0.12),_transparent_60%),radial-gradient(ellipse_at_bottom_left,_rgba(212,175,55,0.15),_transparent_60%)]" />
          <div className="relative">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">Your perfect match is waiting</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/80">
              Join thousands of families who found their perfect Jodi on PelliJodi.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="xl" variant="gold" onClick={() => navigate('/register')}>
                <UserPlus className="h-5 w-5" /> Create Free Profile
              </Button>
              <Button size="xl" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20" onClick={() => navigate('/login')}>
                <LogIn className="h-5 w-5" /> Sign In
              </Button>
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-white">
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
