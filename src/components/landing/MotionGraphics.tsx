import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useScroll, useSpring } from 'framer-motion'
import {
  ArrowRight,
  CheckCheck,
  Heart,
  Lock,
  MessageCircleHeart,
  Search,
  Send,
  Sparkles,
  Star,
  TrendingUp,
  UserRound,
} from 'lucide-react'

/** Fixed top scroll progress indicator powered by useScroll + useSpring. */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  })

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-primary via-accent to-secondary"
    />
  )
}

/** Smoothly counts up to `to` when the element enters the viewport. */
export function AnimatedCounter({
  to,
  suffix = '',
  duration = 1.6,
}: {
  to: number
  suffix?: string
  duration?: number
}) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, to, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    })
    return () => controls.stop()
  }, [inView, to, duration])

  return (
    <span ref={ref}>
      {display.toLocaleString()}
      {suffix}
    </span>
  )
}

const COMPATIBILITY_POINTS = [
  { x: 20, y: 128, label: 'Day 1', score: '64%' },
  { x: 96, y: 108, label: 'Week 1', score: '76%' },
  { x: 172, y: 84, label: 'Week 2', score: '85%' },
  { x: 248, y: 58, label: 'Week 3', score: '91%' },
  { x: 324, y: 36, label: 'Week 4', score: '95%' },
  { x: 388, y: 24, label: 'Match', score: '98%' },
]

const LINE_PATH = 'M 20 128 C 58 122, 70 112, 96 108 C 128 102, 144 90, 172 84 C 206 76, 220 64, 248 58 C 280 50, 298 40, 324 36 C 350 32, 368 26, 388 24'
const AREA_PATH = `${LINE_PATH} L 388 152 L 20 152 Z`

/** Animated SVG compatibility & match velocity curve. */
export function CompatibilityMotionGraph() {
  const [activeIdx, setActiveIdx] = useState(4)

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl bg-white p-5 shadow-lg sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/8 px-3 py-1 text-xs font-semibold text-primary">
            <TrendingUp className="h-3.5 w-3.5" /> Match Compatibility Curve
          </div>
          <h3 className="mt-2 font-serif text-lg font-bold text-foreground sm:text-xl">
            Smarter Preferences, Higher Match Quality
          </h3>
        </div>
        <motion.div
          key={activeIdx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-accent/10 px-3.5 py-2 text-right"
        >
          <div className="text-[11px] font-medium text-muted-foreground">
            {COMPATIBILITY_POINTS[activeIdx].label}
          </div>
          <div className="font-serif text-lg font-bold text-primary">
            {COMPATIBILITY_POINTS[activeIdx].score}
          </div>
        </motion.div>
      </div>

      <div className="mt-5 w-full">
        <svg
          viewBox="0 0 410 165"
          className="h-44 w-full overflow-visible sm:h-52"
          role="img"
          aria-label="Compatibility growth over four weeks reaching 98% match accuracy"
        >
          <defs>
            <linearGradient id="pjCurveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5B21B6" />
              <stop offset="60%" stopColor="#9333EA" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
            <linearGradient id="pjCurveArea" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5B21B6" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {[36, 74, 112, 150].map((y) => (
            <line
              key={y}
              x1="16"
              y1={y}
              x2="396"
              y2={y}
              stroke="currentColor"
              className="text-border/70"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          ))}

          <motion.path
            d={AREA_PATH}
            fill="url(#pjCurveArea)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.35 }}
          />

          <motion.path
            d={LINE_PATH}
            fill="none"
            stroke="url(#pjCurveStroke)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />

          {COMPATIBILITY_POINTS.map((pt, idx) => {
            const isActive = idx === activeIdx
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
              >
                {isActive && (
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="#D4AF37"
                    initial={{ scale: 0.6, opacity: 0.45 }}
                    animate={{ scale: [1, 1.45, 1], opacity: [0.45, 0.1, 0.45] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  />
                )}
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 4.5}
                  fill={isActive ? '#D4AF37' : '#ffffff'}
                  stroke="#5B21B6"
                  strokeWidth="2.5"
                  initial={{ scale: 0, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.25 + idx * 0.12, type: 'spring', stiffness: 260, damping: 18 }}
                />
                <text
                  x={pt.x}
                  y="162"
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px] font-medium"
                >
                  {pt.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </motion.div>
  )
}

/** Animated Guna Milan summary card: everything appears together and loops the ring/score fill. */
export function GunaMilanMotionChart() {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: '-40px' })
  const [filled, setFilled] = useState(true)

  useEffect(() => {
    if (!inView) return
    const timer = window.setTimeout(
      () => setFilled((prev) => !prev),
      filled ? 2400 : 350
    )
    return () => window.clearTimeout(timer)
  }, [inView, filled])

  const radius = 42
  const circumference = 2 * Math.PI * radius
  const gunas = 32
  const maxGunas = 36
  const percentage = Math.round((gunas / maxGunas) * 100)
  const ratio = gunas / maxGunas

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="mt-6 max-w-lg rounded-3xl bg-white p-5 shadow-md"
    >
      {/* Ananya ♥ Roshan */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-background/50 px-4 py-3">
        <motion.div
          animate={{ opacity: filled ? 1 : 0, y: filled ? 0 : 12 }}
          transition={{ duration: filled ? 0.45 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2.5"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="font-serif text-sm font-bold text-foreground">Ananya</div>
            <div className="text-[11px] text-muted-foreground">Rohini</div>
          </div>
        </motion.div>

        <motion.div
          animate={{ opacity: [1, 0.45, 1], scale: [1, 1.15, 1] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-accent shadow-sm"
        >
          <Heart className="h-4 w-4" fill="currentColor" />
        </motion.div>

        <motion.div
          animate={{ opacity: filled ? 1 : 0, y: filled ? 0 : 12 }}
          transition={{ duration: filled ? 0.45 : 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2.5"
        >
          <div className="text-right">
            <div className="font-serif text-sm font-bold text-foreground">Roshan</div>
            <div className="text-[11px] text-muted-foreground">Mrigashira</div>
          </div>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="h-4.5 w-4.5" />
          </div>
        </motion.div>
      </div>

      {/* Gunas + Percentage + Excellent Match */}
      <div className="mt-4 flex items-center justify-between gap-4 px-2">
        <div className="relative flex h-22 w-22 shrink-0 items-center justify-center">
          <svg viewBox="0 0 112 112" className="h-22 w-22 -rotate-90">
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="currentColor"
              className="text-primary/12"
              strokeWidth="9"
            />
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="#C4B5FD"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{
                strokeDashoffset: filled ? circumference * (1 - ratio) : circumference,
              }}
              transition={{ duration: filled ? 1.0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-serif text-lg font-bold text-foreground">
              {filled ? <AnimatedCounter to={percentage} suffix="%" duration={1.0} /> : '0%'}
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-wider text-muted-foreground">
              Match
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col items-end text-right">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" /> Excellent Match
          </span>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-serif text-3xl font-bold text-foreground">
              {filled ? <AnimatedCounter to={gunas} duration={1.0} /> : 0}
              <span className="text-base font-medium text-muted-foreground"> / {maxGunas}</span>
            </span>
            <span className="text-sm font-semibold text-primary">Gunas</span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const PARTNER_STEPS = [
  {
    step: '01',
    title: 'Partner login',
    desc: 'Use your registered business email or mobile number and password. Partner and member sessions stay separate.',
  },
  {
    step: '02',
    title: 'Business profile',
    desc: 'Add your logo, description, address, contact details, WhatsApp, website and social links for your public page.',
  },
  {
    step: '03',
    title: 'Client profiles',
    desc: 'Create profiles with education, family, horoscope, preferences and photos, then handle interests from one dashboard.',
  },
]

function CircuitFlowLines({
  active = true,
  index = 0,
}: {
  active?: boolean
  index?: number
}) {
  return (
    <>
      {/* Desktop horizontal single-line pulse flow (no arrowheads) */}
      <div aria-hidden="true" className="hidden shrink-0 items-center justify-center md:flex">
        <motion.svg
          viewBox="0 0 44 16"
          className="h-4 w-11 overflow-visible"
          animate={{ opacity: active ? 1 : 0.3 }}
          transition={{ duration: 0.25 }}
        >
          <path d="M 0 8 L 44 8" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />
          {active && (
            <>
              <circle r="2.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.9">
                <animateMotion dur="1.3s" begin={`${index * 0.2}s`} repeatCount="indefinite" path="M 0 8 L 44 8" />
              </circle>
              <circle r="2.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.9">
                <animateMotion dur="1.3s" begin={`${0.65 + index * 0.2}s`} repeatCount="indefinite" path="M 0 8 L 44 8" />
              </circle>
            </>
          )}
        </motion.svg>
      </div>

      {/* Mobile vertical single-line pulse flow (no arrowheads) */}
      <div aria-hidden="true" className="flex items-center justify-center py-1 md:hidden">
        <motion.svg
          viewBox="0 0 16 32"
          className="h-8 w-4 overflow-visible"
          animate={{ opacity: active ? 1 : 0.3 }}
          transition={{ duration: 0.25 }}
        >
          <path d="M 8 0 L 8 32" fill="none" stroke="#8B5CF6" strokeOpacity="0.45" strokeWidth="1.5" />
          {active && (
            <>
              <circle r="2.3" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.9">
                <animateMotion dur="1.3s" begin={`${index * 0.2}s`} repeatCount="indefinite" path="M 8 0 L 8 32" />
              </circle>
              <circle r="2.3" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="0.9">
                <animateMotion dur="1.3s" begin={`${0.65 + index * 0.2}s`} repeatCount="indefinite" path="M 8 0 L 8 32" />
              </circle>
            </>
          )}
        </motion.svg>
      </div>
    </>
  )
}

export function FlowConnector({ index }: { index: number }) {
  return <CircuitFlowLines active index={index} />
}

/** Sequential animated tickmark SVG that draws when `ticked` is true. */
export function AnimatedTickMark({ ticked }: { ticked: boolean }) {
  return (
    <span className="relative inline-flex h-5 w-5 shrink-0 items-center justify-center">
      {ticked && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.7, opacity: 0.5 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0 rounded-full bg-green-500/35"
        />
      )}
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" aria-hidden="true">
        <motion.circle
          cx="12"
          cy="12"
          r="9.5"
          animate={{
            fill: ticked ? '#DCFCE7' : '#F8FAFC',
            stroke: ticked ? '#16A34A' : '#CBD5E1',
          }}
          transition={{ duration: 0.2 }}
          strokeWidth="1.8"
        />
        <motion.path
          d="M 8 12.4 L 10.8 15.2 L 16.4 9.2"
          fill="none"
          stroke="#16A34A"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: ticked ? 1 : 0, opacity: ticked ? 1 : 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
    </span>
  )
}

/** Animated 3-step flowchart for the Partner Portal section with looping sequential tickmarks. */
export function PartnerFlowchart() {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: '-40px' })
  // Phases: 0=none, 1=step1, 2=step2, 3=step3 (hold)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!inView) return
    const delayMs = phase === 3 ? 1600 : phase === 0 ? 350 : 600
    const timer = window.setTimeout(() => {
      setPhase((prev) => (prev + 1) % 4)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [inView, phase])

  return (
    <div ref={ref} className="mt-5 flex w-full flex-col items-stretch md:flex-row md:items-center">
      {PARTNER_STEPS.map((item, idx) => {
        const ticked = phase >= idx + 1
        return (
          <div key={item.title} className="contents">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.55, delay: idx * 0.15, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -4 }}
              className="relative flex-1 rounded-2xl bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <AnimatedTickMark ticked={ticked} />
                  <span>{item.title}</span>
                </div>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  {item.step}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{item.desc}</p>
            </motion.div>
            {idx < PARTNER_STEPS.length - 1 && <FlowConnector index={idx} />}
          </div>
        )
      })}
    </div>
  )
}

const HOW_IT_WORKS_STEPS = [
  {
    icon: UserRound,
    title: 'Create Profile',
    desc: 'Build a detailed profile with photos, preferences, and family details in minutes.',
    detail: 'Takes ~5 minutes',
  },
  {
    icon: Search,
    title: 'Discover Matches',
    desc: 'Explore compatible profiles filtered by your preferences and community.',
    detail: 'Smart filters',
  },
  {
    icon: MessageCircleHeart,
    title: 'Connect & Marry',
    desc: 'Send interests, chat securely, and take the next step together.',
    detail: 'Private chat',
  },
]

function SequentialConnector({ active, index }: { active: boolean; index: number }) {
  return <CircuitFlowLines active={active} index={index} />
}

/**
 * Fast sequential flowchart for "How PelliJodi Works":
 * Card 1 -> Line 1 -> Card 2 -> Line 2 -> Card 3, then loops.
 */
export function HowItWorksFlowchart() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const inView = useInView(containerRef, { margin: '-80px' })
  // Phases: 0=card1, 1=line1, 2=card2, 3=line2, 4=card3, 5=hold
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!inView) return
    const delayMs = phase === 5 ? 900 : 380
    const timer = window.setTimeout(() => {
      setPhase((prev) => (prev + 1) % 6)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [inView, phase])

  return (
    <div
      ref={containerRef}
      className="flex flex-col items-stretch md:flex-row md:items-center"
    >
      {HOW_IT_WORKS_STEPS.map((step, i) => {
        const isCurrent = phase === i * 2 || phase === i * 2 + 1
        const lineActive = phase >= i * 2 + 1

        return (
          <div key={step.title} className="contents">
            <motion.div
              whileHover={{ y: -4 }}
              animate={{
                y: isCurrent ? -3 : 0,
              }}
              transition={{ duration: 0.2 }}
              className="group relative flex-1 self-stretch rounded-2xl bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-lg"
            >
              <div className="absolute -top-3 left-5 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-xs font-bold text-white shadow-md">
                {i + 1}
              </div>
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-200 ${
                  isCurrent
                    ? 'bg-primary text-white'
                    : 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white'
                }`}
              >
                <step.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 font-serif text-base font-bold text-foreground">
                {step.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{step.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary/5 px-2 py-0.5 text-[10px] font-medium text-primary">
                {step.detail} <ArrowRight className="h-2.5 w-2.5" />
              </span>
            </motion.div>
            {i < HOW_IT_WORKS_STEPS.length - 1 && (
              <SequentialConnector active={lineActive} index={i} />
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Sequentially highlights stars from 1 to 5 in a smooth loop. */
export function AnimatedStarRating({ offset = 0 }: { offset?: number }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: '-40px' })
  const [litCount, setLitCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    const timer = window.setTimeout(
      () => {
        setLitCount((prev) => (prev >= 5 ? 1 : prev + 1))
      },
      litCount === 5 ? 1400 : 280
    )
    return () => window.clearTimeout(timer)
  }, [inView, litCount])

  useEffect(() => {
    if (inView && litCount === 0) {
      const start = window.setTimeout(() => setLitCount(1), offset * 150)
      return () => window.clearTimeout(start)
    }
  }, [inView, litCount, offset])

  return (
    <div ref={ref} className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, idx) => {
        const isLit = idx < litCount
        return (
          <motion.span
            key={idx}
            animate={{
              scale: isLit ? [1, 1.25, 1] : 0.9,
              opacity: isLit ? 1 : 0.25,
            }}
            transition={{ duration: 0.25 }}
            className={isLit ? 'inline-flex text-accent' : 'inline-flex text-muted-foreground/40'}
          >
            <Star className="h-3.5 w-3.5" fill="currentColor" />
          </motion.span>
        )
      })}
    </div>
  )
}

/** Word-by-word text reveal for testimonial quotes. */
export function AnimatedQuoteText({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(' ')
  return (
    <p className="mt-3 text-sm leading-relaxed text-foreground/80">
      “
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 6 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{
            duration: 0.28,
            delay: delay + idx * 0.03,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
      ”
    </p>
  )
}

const CHAT_MESSAGES = [
  {
    sender: 'ananya',
    text: 'Hi Roshan! Our families really liked your profile.',
    time: '7:42 PM',
  },
  {
    sender: 'roshan',
    text: 'Thank you Ananya! Happy to connect and get to know each other.',
    time: '7:43 PM',
  },
  {
    sender: 'ananya',
    text: 'Would your family be free for a quick call this weekend?',
    time: '7:44 PM',
  },
  {
    sender: 'roshan',
    text: 'Yes, Saturday evening works great for us!',
    time: '7:45 PM',
  },
] as const

function TypingDots() {
  return (
    <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm bg-primary/[0.05] px-3.5 py-2.5">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.7, delay: dot * 0.14, repeat: Infinity, ease: 'easeInOut' }}
          className="h-1.5 w-1.5 rounded-full bg-primary/70"
        />
      ))}
    </div>
  )
}

/** Animated live chat mockup showing Ananya & Roshan conversing in real time. */
export function ChatFlowMotion() {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: '-60px' })
  // Phases: 0=msg1, 1=typing Roshan, 2=msg2, 3=typing Ananya, 4=msg3, 5=msg4, 6=hold, 7=reset
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (!inView) return
    const timings = [850, 750, 900, 750, 900, 2200, 450]
    const delayMs = timings[phase] ?? 850
    const timer = window.setTimeout(() => {
      setPhase((prev) => (prev + 1) % 7)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [inView, phase])

  const visibleCount =
    phase === 0 ? 1 : phase <= 2 ? 2 : phase <= 4 ? 3 : phase === 5 ? 4 : 0
  const showTypingRoshan = phase === 1
  const showTypingAnanya = phase === 3

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl bg-white shadow-xl"
    >
      {/* Chat header */}
      <div className="flex items-center justify-between px-5 py-4 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary/12 text-primary ring-2 ring-primary/15">
            <UserRound className="h-5 w-5" />
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white" />
          </div>
          <div>
            <div className="font-serif text-sm font-bold text-foreground">Ananya</div>
            <div className="text-[11px] font-medium text-green-600">Online · Verified Match</div>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary">
          <Lock className="h-3 w-3" /> Private Chat
        </span>
      </div>

      {/* Messages area */}
      <div className="flex min-h-[270px] flex-col justify-end space-y-3 p-5">
        {CHAT_MESSAGES.slice(0, visibleCount).map((msg, idx) => {
          const isRoshan = msg.sender === 'roshan'
          return (
            <motion.div
              key={`${msg.time}-${idx}`}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`flex ${isRoshan ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                  isRoshan
                    ? 'rounded-br-sm bg-primary text-white shadow-sm'
                    : 'rounded-bl-sm bg-primary/[0.05] text-foreground'
                }`}
              >
                <p>{msg.text}</p>
                <div
                  className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${
                    isRoshan ? 'text-white/75' : 'text-muted-foreground'
                  }`}
                >
                  <span>{msg.time}</span>
                  {isRoshan && <CheckCheck className="h-3 w-3 text-accent" />}
                </div>
              </div>
            </motion.div>
          )
        })}

        {showTypingRoshan && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-end"
          >
            <TypingDots />
          </motion.div>
        )}

        {showTypingAnanya && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <TypingDots />
          </motion.div>
        )}
      </div>

      {/* Input bar */}
      <div className="flex items-center gap-2 bg-background/40 px-4 py-3">
        <div className="flex-1 rounded-full bg-white px-4 py-2 text-xs text-muted-foreground shadow-sm">
          Write a message to Ananya...
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-sm">
          <Send className="h-3.5 w-3.5" />
        </div>
      </div>
    </motion.div>
  )
}

const MANDATORY_PROFILE_ITEMS = [
  'Full name, Gender & Date of birth',
  'Height, Marital status & Mother tongue',
  'State & City location',
  'Education & Career details',
] as const

const CONFETTI_PARTICLES = [
  { x: -64, y: -46, color: '#D4AF37', rotate: -35, size: 7 },
  { x: -38, y: -62, color: '#5B21B6', rotate: 25, size: 6 },
  { x: 0, y: -68, color: '#10B981', rotate: 45, size: 7 },
  { x: 40, y: -60, color: '#D4AF37', rotate: -20, size: 6 },
  { x: 66, y: -44, color: '#9333EA', rotate: 40, size: 7 },
  { x: -72, y: 12, color: '#10B981', rotate: 15, size: 5 },
  { x: 72, y: 10, color: '#D4AF37', rotate: -45, size: 6 },
  { x: -44, y: 48, color: '#9333EA', rotate: 30, size: 5 },
  { x: 46, y: 46, color: '#10B981', rotate: -25, size: 6 },
]

/**
 * Animated mandatory profile checklist for "How PelliJodi Works":
 * Ticks & strikes each mandatory item -> increments percentage (25%..100%) ->
 * clicks Publish -> shows celebration popup "Profile successfully created", then loops.
 */
export function ProfileChecklistMotion() {
  const ref = useRef<HTMLDivElement | null>(null)
  const inView = useInView(ref, { margin: '-60px' })
  // Steps: 0=0%, 1..4=25%..100%, 5=clicking Publish button, 6=celebration popup
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (!inView) return
    const delayMs = step === 6 ? 2400 : step === 5 ? 650 : step === 0 ? 450 : 600
    const timer = window.setTimeout(() => {
      setStep((prev) => (prev + 1) % 7)
    }, delayMs)
    return () => window.clearTimeout(timer)
  }, [inView, step])

  const percent = Math.min(step, MANDATORY_PROFILE_ITEMS.length) * 25
  const readyToPublish = step >= 4
  const isClickingPublish = step === 5
  const isPublished = step === 6

  const ringRadius = 19
  const ringCircumference = 2 * Math.PI * ringRadius

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full overflow-hidden rounded-2xl bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-primary">
            Mandatory Checklist
          </span>
          <h3 className="font-serif text-base font-bold text-foreground">
            What you need to go live
          </h3>
        </div>
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
          <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90" aria-hidden="true">
            <circle
              cx="24"
              cy="24"
              r={ringRadius}
              fill="none"
              stroke="currentColor"
              className="text-primary/12"
              strokeWidth="4.5"
            />
            <motion.circle
              cx="24"
              cy="24"
              r={ringRadius}
              fill="none"
              stroke="#C4B5FD"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              animate={{
                strokeDashoffset: ringCircumference * (1 - percent / 100),
              }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>
          <span className="absolute font-serif text-[11px] font-bold text-primary">
            {percent}%
          </span>
        </div>
      </div>

      {/* Checklist items */}
      <ul className="mt-3.5 space-y-2">
        {MANDATORY_PROFILE_ITEMS.map((label, idx) => {
          const done = step >= idx + 1
          const isLoading = step === idx
          return (
            <li
              key={label}
              className="flex items-center gap-2.5 rounded-xl bg-background/40 px-3 py-2 transition-colors duration-200"
            >
              <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                {isLoading ? (
                  <motion.svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.75, repeat: Infinity, ease: 'linear' }}
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="8.5"
                      fill="none"
                      stroke="#E9D5FF"
                      strokeWidth="2.4"
                    />
                    <path
                      d="M 12 3.5 A 8.5 8.5 0 0 1 20.5 12"
                      fill="none"
                      stroke="#8B5CF6"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                    <motion.rect
                      x="2.5"
                      y="2.5"
                      width="19"
                      height="19"
                      rx="5"
                      animate={{
                        fill: done ? '#8B5CF6' : '#FFFFFF',
                        stroke: done ? '#8B5CF6' : '#CBD5E1',
                      }}
                      transition={{ duration: 0.2 }}
                      strokeWidth="1.8"
                    />
                    <motion.path
                      d="M 7.5 12.2 L 10.6 15.3 L 16.5 8.8"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
                      transition={{ duration: 0.25 }}
                    />
                  </svg>
                )}
              </span>

              <span
                className={`truncate text-xs font-medium transition-colors duration-200 ${
                  done ? 'text-muted-foreground' : 'text-foreground'
                }`}
              >
                {label}
              </span>

              <span className="ml-auto shrink-0 text-[10px] font-semibold">
                {done ? (
                  <span className="text-primary/70">Done</span>
                ) : (
                  <span className="text-destructive/80">* Required</span>
                )}
              </span>
            </li>
          )
        })}
      </ul>

      {/* Publish button -> transforms into "Profile Created!" with celebration */}
      <div className="mt-3.5 flex justify-end">
        <div className="relative inline-flex">
          {isPublished &&
            CONFETTI_PARTICLES.map((p, idx) => (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.x * 0.75,
                  y: p.y * 0.65,
                  scale: [0, 1.15, 0.85],
                  opacity: [1, 1, 0],
                  rotate: p.rotate,
                }}
                transition={{ duration: 0.95, delay: idx * 0.025, ease: 'easeOut' }}
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                }}
                className="pointer-events-none absolute left-1/2 top-1/2 rounded-sm"
              />
            ))}

          <motion.div
            animate={{
              scale: isClickingPublish ? 0.92 : isPublished ? [1, 1.05, 1] : readyToPublish ? 1 : 0.98,
              opacity: readyToPublish ? 1 : 0.45,
            }}
            transition={{ duration: 0.25 }}
            className={`relative inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold shadow-sm transition-colors duration-200 ${
              isPublished
                ? 'bg-emerald-50 text-emerald-700'
                : readyToPublish
                  ? 'bg-primary/10 text-primary'
                  : 'bg-primary/5 text-primary/70'
            }`}
          >
            {isClickingPublish && (
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.6, opacity: 0.7 }}
                animate={{ scale: 1.7, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 rounded-full bg-primary/25"
              />
            )}
            <Sparkles className="h-3.5 w-3.5" />
            {isPublished
              ? 'Profile Created!'
              : isClickingPublish
                ? 'Publishing...'
                : 'Publish Profile'}
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}
