import { useRef } from 'react'
import { motion, MotionConfig, useScroll, useTransform, type Variants } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  UserPlus,
  LogIn,
  Sparkles,
  Star,
  Heart,
  ShieldCheck,
  Users,
  CheckCircle2,
  Crown,
  Lock,
  BadgeCheck,
  MessageCircleHeart,
  Quote,
  Building2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AnimatedSection, FadeIn } from '@/components/common/AnimatedSection'
import {
  AnimatedCounter,
  AnimatedQuoteText,
  AnimatedStarRating,
  ChatFlowMotion,
  CompatibilityMotionGraph,
  GunaMilanMotionChart,
  HowItWorksFlowchart,
  PartnerFlowchart,
  ProfileChecklistMotion,
  ScrollProgressBar,
} from '@/components/landing/MotionGraphics'

const testimonials = [
  {
    name: 'Meera & Karthik',
    location: 'Hyderabad',
    text: 'We found each other on PelliJodi and the journey has been beautiful. The platform made it so easy to connect.',
    image: '/testimonials/meera-karthik.jpg',
  },
  {
    name: 'Lakshmi & Venkat',
    location: 'Bengaluru',
    text: 'The filters and matching were spot on. We connected within two weeks and never looked back.',
    image: '/testimonials/lakshmi-venkat.jpg',
  },
  {
    name: 'Divya & Suresh',
    location: 'Chennai',
    text: 'PelliJodi felt premium and trustworthy from day one. Our families connected too.',
    image: '/testimonials/divya-suresh.jpg',
  },
]

const heroContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.09, delayChildren: 0.05 },
  },
}

const heroItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
}

function SectionOrnament({ align = 'center' }: { align?: 'center' | 'left' }) {
  return (
    <div
      className={
        align === 'center'
          ? 'mt-5 flex items-center justify-center gap-2'
          : 'mt-5 flex items-center gap-2'
      }
    >
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="h-px w-10 origin-right bg-gradient-to-r from-transparent to-primary/40"
      />
      <Sparkles className="h-3.5 w-3.5 text-accent" />
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="h-px w-10 origin-left bg-gradient-to-l from-transparent to-primary/40"
      />
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const heroRef = useRef<HTMLElement | null>(null)
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const heroImageY = useTransform(heroScroll, [0, 1], [0, 48])
  const heroGlowScale = useTransform(heroScroll, [0, 1], [1, 1.15])

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
        <ScrollProgressBar />

        {/* Hero */}
        <section ref={heroRef} className="relative overflow-hidden">
          <motion.img
            src="/brand/logo-mark.svg"
            alt=""
            aria-hidden="true"
            style={{ y: heroImageY }}
            className="pointer-events-none absolute -right-10 top-10 h-64 w-64 object-contain opacity-[0.045] sm:h-80 sm:w-80 lg:h-96 lg:w-96"
          />

          <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-6 sm:px-6 sm:pb-12 sm:pt-8 lg:px-8 lg:pb-14 lg:pt-10">
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <motion.div variants={heroContainer} initial="hidden" animate="visible">
                <motion.div
                  variants={heroItem}
                  className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-1.5 text-xs font-medium text-primary shadow-sm backdrop-blur sm:text-sm"
                >
                  <Sparkles className="h-4 w-4 text-accent" />
                  Premium Indian Matrimony
                </motion.div>

                <motion.h1
                  variants={heroItem}
                  className="mt-5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:mt-6 sm:text-5xl lg:text-6xl xl:text-7xl"
                >
                  Find Your
                  <span className="block gold-text">Perfect Jodi</span>
                </motion.h1>

                <motion.p
                  variants={heroItem}
                  className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-6 sm:text-lg"
                >
                  PelliJodi brings together verified, like-minded individuals and families.
                  Discover compatible matches with trust, elegance, and a modern experience —
                  designed for the way you search for love today.
                </motion.p>

                <motion.div
                  variants={heroItem}
                  className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row"
                >
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="default"
                      variant="gold"
                      className="w-full border-0 px-6 text-sm font-semibold shadow-md shadow-primary/15 hover:shadow-lg hover:shadow-primary/20 sm:w-auto"
                      onClick={() => navigate('/register')}
                    >
                      <UserPlus className="h-4 w-4" /> Create Profile
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="default"
                      variant="outline"
                      className="w-full border-0 bg-white/90 px-6 text-sm font-semibold shadow-sm backdrop-blur sm:w-auto"
                      onClick={() => navigate('/login')}
                    >
                      <LogIn className="h-4 w-4" /> Explore Matches
                    </Button>
                  </motion.div>
                </motion.div>

                <motion.p variants={heroItem} className="mt-3 text-xs text-muted-foreground">
                  Start free — upgrade anytime. No credit card required.
                </motion.p>

                <div className="mt-7 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:mt-8 sm:text-sm">
                  {[
                    { icon: CheckCircle2, label: 'Verified profiles', color: 'text-green-600' },
                    { icon: ShieldCheck, label: 'Privacy first', color: 'text-primary' },
                    { icon: Heart, label: 'Trusted by families', color: 'text-accent', fill: true },
                  ].map((pill, idx) => (
                    <motion.div
                      key={pill.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.45 + idx * 0.18,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -2, scale: 1.02 }}
                      className="flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 shadow-sm backdrop-blur-sm"
                    >
                      <pill.icon
                        className={`h-4 w-4 ${pill.color}`}
                        fill={pill.fill ? 'currentColor' : 'none'}
                      />
                      <span>{pill.label}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative hidden md:block"
              >
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <motion.div
                    style={{ scale: heroGlowScale }}
                    className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/25 via-accent/15 to-secondary/25 blur-2xl"
                  />
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                    className="relative overflow-hidden rounded-[2rem] bg-white shadow-2xl"
                  >
                    <img
                      src="/images/landing/hero-couple.jpg"
                      alt="Indian bride and groom"
                      className="h-[380px] w-full bg-white object-contain object-top pt-2 sm:h-[500px] lg:h-[580px]"
                    />
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white sm:p-6">
                      <div className="flex items-center gap-2 text-xs opacity-90 sm:text-sm">
                        <BadgeCheck className="h-4 w-4 text-accent" />
                        Verified Match
                      </div>
                      <div className="mt-1 font-serif text-xl font-bold sm:text-2xl">
                        Priya & Arjun
                      </div>
                      <div className="text-xs opacity-85 sm:text-sm">Bengaluru · Married 2024</div>
                    </div>
                  </motion.div>

                  {/* Floating compatibility card */}
                  <motion.div
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0, y: [0, -8, 0] }}
                    transition={{
                      opacity: { duration: 0.6, delay: 0.45 },
                      x: { duration: 0.6, delay: 0.45 },
                      y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
                    }}
                    className="absolute -left-6 top-8 hidden w-44 rounded-2xl bg-white/92 p-3 shadow-xl backdrop-blur md:block"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <img
                        src="/images/landing/priya.jpg"
                        className="h-9 w-9 rounded-full object-cover ring-2 ring-primary/15 sm:h-10 sm:w-10"
                        alt="Priya"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-foreground sm:text-sm">
                          Priya, 26
                        </div>
                        <div className="text-[11px] text-muted-foreground sm:text-xs">Chennai</div>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px] font-medium text-primary sm:text-xs">
                      <span className="inline-flex items-center gap-1">
                        <Sparkles className="h-3 w-3 text-accent" /> 95% match
                      </span>
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                    </div>
                  </motion.div>

                  {/* Floating interest card */}
                  <motion.div
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0, y: [0, 8, 0] }}
                    transition={{
                      opacity: { duration: 0.6, delay: 0.6 },
                      x: { duration: 0.6, delay: 0.6 },
                      y: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
                    }}
                    className="absolute -right-6 bottom-20 hidden w-48 rounded-2xl bg-white/92 p-3 shadow-xl backdrop-blur md:block"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground sm:text-sm">
                      <Heart className="h-4 w-4 text-accent" fill="currentColor" /> Interest Sent
                    </div>
                    <div className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
                      Rahul accepted your interest
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats + Motion Graph */}
        <AnimatedSection>
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="grid grid-cols-2 gap-6 lg:col-span-5">
                {[
                  { value: 2, suffix: 'M+', label: 'Registered Profiles', icon: Users },
                  { value: 50, suffix: 'K+', label: 'Success Stories', icon: Heart },
                  { value: 95, suffix: '%', label: 'Match Accuracy', icon: Sparkles },
                  { value: 24, suffix: '/7', label: 'Dedicated Support', icon: MessageCircleHeart },
                ].map((s, idx) => (
                  <FadeIn key={s.label} delay={idx * 0.08}>
                    <motion.div
                      whileHover={{ y: -3 }}
                      className="rounded-2xl bg-white p-5 text-center shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-primary/15">
                        <s.icon className="h-4 w-4" />
                      </div>
                      <div className="font-serif text-3xl font-bold text-primary sm:text-4xl">
                        <AnimatedCounter to={s.value} suffix={s.suffix} />
                      </div>
                      <div className="mx-auto mt-2 h-0.5 w-8 rounded-full bg-gradient-to-r from-primary/40 to-accent/60" />
                      <div className="mt-1.5 text-xs font-medium text-muted-foreground sm:text-sm">
                        {s.label}
                      </div>
                    </motion.div>
                  </FadeIn>
                ))}
              </div>

              <div className="lg:col-span-7">
                <CompatibilityMotionGraph />
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* How it works */}
        <AnimatedSection
          id="how-it-works"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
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

          <div className="mt-12 grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              <HowItWorksFlowchart />
            </div>
            <div className="lg:col-span-5">
              <ProfileChecklistMotion />
            </div>
          </div>
        </AnimatedSection>

        {/* Why choose */}
        <AnimatedSection
          id="about"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
                <ShieldCheck className="h-4 w-4" /> Why PelliJodi
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                Built on trust, designed for families
              </h2>
              <p className="mt-4 text-muted-foreground">
                Every feature is crafted to make your search safe, simple, and successful.
              </p>
              <SectionOrnament align="left" />
              <div className="mt-8 space-y-4">
                {[
                  {
                    icon: BadgeCheck,
                    title: 'Verified Profiles',
                    desc: 'Profiles are reviewed and verified for authenticity.',
                  },
                  {
                    icon: Lock,
                    title: 'Privacy Controls',
                    desc: 'You decide who sees your photos and contact details.',
                  },
                  {
                    icon: Users,
                    title: 'Family-Friendly',
                    desc: 'Designed for both individuals and families to use together.',
                  },
                  {
                    icon: Crown,
                    title: 'Premium Experience',
                    desc: 'Elegant design with dedicated support for premium members.',
                  },
                ].map((f, idx) => (
                  <FadeIn key={f.title} delay={idx * 0.08}>
                    <motion.div
                      whileHover={{ x: 4 }}
                      className="group flex gap-4 rounded-2xl p-3 transition-colors duration-300 hover:bg-white/85 hover:shadow-sm"
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/10 transition-transform duration-300 group-hover:scale-105">
                        <f.icon className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg font-bold text-foreground">{f.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                      </div>
                    </motion.div>
                  </FadeIn>
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative hidden md:block"
            >
              <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-primary/15 to-accent/15 blur-2xl" />
              <img
                src="/images/landing/why-choose-aesthetic.jpg"
                alt="Indian wedding couple"
                className="relative w-full rounded-[2rem] object-cover shadow-2xl"
              />
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-5 left-5 flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 text-xs font-semibold text-foreground shadow-lg backdrop-blur"
              >
                <ShieldCheck className="h-4 w-4 text-primary" /> Your privacy, your control
              </motion.div>
            </motion.div>
          </div>
        </AnimatedSection>

        {/* Horoscope Matching + Guna Milan Motion Graph */}
        <AnimatedSection className="py-10 lg:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="relative hidden md:block"
              >
                <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-accent/20 to-primary/20 blur-2xl" />
                <img
                  src="/images/landing/horoscope-matching-aesthetic.jpg"
                  alt="Horoscope matching"
                  className="relative w-full rounded-[2rem] object-cover shadow-2xl"
                />
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute right-5 top-5 flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2.5 text-xs font-semibold text-foreground shadow-lg backdrop-blur"
                >
                  <motion.span
                    animate={{ scale: [1, 1.25, 1], rotate: [0, 18, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-flex"
                  >
                    <Star className="h-4 w-4 text-accent" fill="currentColor" />
                  </motion.span>{' '}
                  Guna Milan · 36 points
                </motion.div>
              </motion.div>

              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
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

                <GunaMilanMotionChart />
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Private Chat */}
        <AnimatedSection className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
                <MessageCircleHeart className="h-4 w-4" /> Private Messaging
              </span>
              <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
                Connect & chat with confidence
              </h2>
              <p className="mt-4 text-muted-foreground">
                Once both sides accept an interest, start a real-time private conversation inside
                PelliJodi — no need to share personal phone numbers until you’re ready.
              </p>
              <SectionOrnament align="left" />
              <div className="mt-8 space-y-3">
                {[
                  {
                    icon: Lock,
                    title: 'Interest-gated privacy',
                    desc: 'Only mutually accepted matches can message each other.',
                  },
                  {
                    icon: MessageCircleHeart,
                    title: 'Real-time conversations',
                    desc: 'Instant delivery, typing status, and read receipts.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Safe for individuals & families',
                    desc: 'Get to know each other comfortably before scheduling a family call.',
                  },
                ].map((item, idx) => (
                  <FadeIn key={item.title} delay={idx * 0.08}>
                    <div className="flex gap-3.5 rounded-2xl bg-white p-4 shadow-sm">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-foreground">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                          {item.desc}
                        </p>
                      </div>
                    </div>
                  </FadeIn>
                ))}
              </div>
              <div className="mt-7">
                <Button size="lg" variant="gold" className="border-0" onClick={() => navigate('/register')}>
                  <MessageCircleHeart className="h-4 w-4" /> Start Chatting Free
                </Button>
              </div>
            </div>

            <div>
              <ChatFlowMotion />
            </div>
          </div>
        </AnimatedSection>

        {/* Success stories */}
        <AnimatedSection
          id="success"
          className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12"
        >
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <Heart className="h-4 w-4 text-accent" fill="currentColor" />
              Success Stories
            </span>
            <h2 className="mt-4 font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
              Real couples, real love
            </h2>
            <SectionOrnament />
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <FadeIn key={t.name} delay={i * 0.1}>
                <div className="h-full rounded-3xl bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="flex items-center justify-between">
                    <Quote className="h-8 w-8 text-accent/60" />
                    <AnimatedStarRating offset={i} />
                  </div>
                  <AnimatedQuoteText text={t.text} delay={i * 0.12} />
                  <div className="mt-6 flex items-center gap-3">
                    <img
                      src={t.image}
                      alt={t.name}
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-accent/30"
                    />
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
        <AnimatedSection className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <motion.div
            whileHover={{ y: -2 }}
            className="rounded-3xl bg-white p-6 shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-8"
          >
            <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:items-start sm:text-left">
              <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Building2 className="h-6 w-6" />
                </div>
                <div className="w-full min-w-0">
                  <div className="mb-2 flex justify-center sm:justify-start">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                      <Sparkles className="h-3 w-3" /> Free plan available
                    </span>
                  </div>
                  <h2 className="font-serif text-xl font-bold text-foreground sm:text-2xl">
                    Are you a marriage bureau or matchmaker?
                  </h2>
                  <p className="mx-auto mt-1 max-w-2xl text-sm text-muted-foreground sm:mx-0">
                    Sign in to the partner portal to manage client profiles, publish your business
                    page and stories, and respond to member interests.
                  </p>
                </div>
              </div>
              <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
                <Button variant="outline" size="sm" className="border-0 bg-primary/5 shadow-sm hover:bg-primary/10" onClick={() => navigate('/partner/login')}>
                  <LogIn className="h-4 w-4" /> Partner Login
                </Button>
                <Button variant="gold" size="sm" className="border-0" onClick={() => navigate('/partner/register')}>
                  <Building2 className="h-4 w-4" /> List Your Business
                </Button>
              </div>
            </div>

            <PartnerFlowchart />

            <p className="mt-4 text-center text-xs text-muted-foreground sm:text-left">
              New partner? Register your business and get listed in the public directory. Forgot
              your password? Use the reset link on the partner login page.
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Footer */}
        <footer className="border-t border-border/60 bg-background">
          <div className="h-0.5 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="flex items-center">
                  <img src="/brand/pellijodi-logo.png" alt="PelliJodi" className="h-10 w-auto" />
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  Premium matrimonial platform connecting hearts across India.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-semibold">
                  <Link to="/partner/login" className="text-primary hover:underline">
                    Partner Login
                  </Link>
                  <Link
                    to="/partner/register"
                    className="text-muted-foreground transition-colors hover:text-primary"
                  >
                    List Your Business
                  </Link>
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
                        {l === 'Privacy Policy' ? (
                          <Link
                            to="/privacy-policy"
                            className="text-sm text-muted-foreground transition-colors hover:text-primary"
                          >
                            {l}
                          </Link>
                        ) : (
                          <a
                            href="#"
                            className="text-sm text-muted-foreground transition-colors hover:text-primary"
                          >
                            {l}
                          </a>
                        )}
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
    </MotionConfig>
  )
}
