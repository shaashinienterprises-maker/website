import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { SchoolKidIllustration } from "@/components/SchoolKidIllustration";

const slides = [
  {
    eyebrow: "A new school year starts here",
    title: "Everything for their big ideas.",
    description: "Pens, notebooks and creative essentials to make learning a little brighter.",
    href: "/products?section=stationery",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=85",
    background: "linear-gradient(125deg, #ff8296 0%, #ffc080 44%, #ffe994 100%)",
    ink: "text-[#63233F]",
    eyebrowColor: "text-[#9B3158]",
  },
  {
    eyebrow: "Small surprises, big smiles",
    title: "Find a little joy in every day.",
    description: "Thoughtful toys, cheerful gifts and favorite treats for the people you love.",
    href: "/products?section=toys",
    image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=1400&q=85",
    background: "linear-gradient(125deg, #f8a6da 0%, #e0b7ff 47%, #a9d8ff 100%)",
    ink: "text-[#412768]",
    eyebrowColor: "text-[#743F8C]",
  },
  {
    eyebrow: "A treat for your next order",
    title: "Good things are better together.",
    description: "Shop cheerful snacks, stationery and little surprises for every day.",
    href: "/offers",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1400&q=85",
    background: "linear-gradient(125deg, #88ded0 0%, #c3edb3 48%, #fff09d 100%)",
    ink: "text-[#164F50]",
    eyebrowColor: "text-[#247368]",
  },
];

export function HeroCarousel() {
  const [active, setActive] = useState(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], [-38, 38]);
  const decorationY = useTransform(scrollYProgress, [0, 1], [30, -55]);
  const slide = slides[active];
  const move = (step: number) => setActive((current) => (current + step + slides.length) % slides.length);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5 lg:px-6" aria-roledescription="carousel" aria-label="Store highlights">
      <div
        ref={heroRef}
        data-testid="hero-banner"
        className="relative min-h-[610px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-rose-300 via-amber-200 to-yellow-100 shadow-[0_24px_65px_-34px_rgba(190,54,104,0.55)] sm:min-h-[510px] sm:rounded-[2.5rem]"
        style={{ background: slide.background }}
      >
        <motion.div style={{ y: reduceMotion ? 0 : imageY }} className="absolute -right-[8%] top-[-15%] h-[82%] w-[66%] overflow-hidden rounded-bl-[45%] opacity-25 mix-blend-multiply sm:h-[125%] sm:w-[62%]">
          <img src={slide.image} alt="" className="size-full object-cover" />
        </motion.div>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_16%,rgba(255,255,255,0.62),transparent_30%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,0.42),transparent_35%)]" />
        <motion.div style={{ y: reduceMotion ? 0 : decorationY }} className="pointer-events-none absolute right-[39%] top-[12%] hidden size-24 rounded-full bg-white/25 blur-xl sm:block" />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute right-[42%] top-[14%] hidden text-3xl text-white drop-shadow sm:block"
          animate={{ y: [0, -10, 0], rotate: [0, 14, -8, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ✨
        </motion.span>
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[17%] right-[37%] hidden text-3xl drop-shadow sm:block"
          animate={{ y: [0, 9, 0], rotate: [0, -12, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        >
          🌈
        </motion.span>
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/15 via-transparent to-white/10" />
            <div className="absolute inset-0 flex items-start px-6 pb-44 pt-9 sm:items-center sm:px-12 sm:pb-16 sm:pt-12 lg:px-16">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 }}
                className="relative z-10 max-w-2xl sm:max-w-[58%]"
              >
                <span className={`inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.14em] shadow-sm backdrop-blur sm:text-sm ${slide.eyebrowColor}`}>
                  <Sparkles className="size-4 text-[#F19B19]" />
                  {active === 0 ? "Back to school · big fun starts here" : slide.eyebrow}
                </span>
                <h1 className={`mt-4 font-heading text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl ${slide.ink}`}>
                  {active === 0 ? <>Hey, bright star!<br />Ready for a <span className="text-[#E24A73]">colorful</span> school year?</> : slide.title}
                </h1>
                <p className={`mt-4 max-w-lg text-base font-semibold leading-7 sm:text-lg ${slide.ink} opacity-80`}>
                  {active === 0 ? "Your next big idea starts with the perfect pencil, a little imagination and a whole lot of fun!" : slide.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link to={slide.href} className="group inline-flex items-center gap-2 rounded-full bg-[#E83D68] px-6 py-3 font-extrabold text-white shadow-[0_10px_26px_-10px_rgba(173,32,77,0.75)] transition-[color,background-color,transform,box-shadow] hover:-translate-y-1 hover:bg-[#C92D57] hover:shadow-lg motion-reduce:transform-none">
                    Let&apos;s explore! <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transform-none" />
                  </Link>
                  <span className={`hidden rounded-full border border-white/80 bg-white/55 px-4 py-3 text-sm font-bold backdrop-blur sm:inline-flex ${slide.ink}`}>
                    ✨ Little finds, big smiles
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
        {active === 0 ? (
          <div className="pointer-events-none absolute bottom-12 right-1 z-10 w-[43%] max-w-[250px] sm:bottom-8 sm:right-[4%] sm:w-[38%] sm:max-w-[340px]">
            <SchoolKidIllustration />
            <motion.div
              className="absolute -right-0 top-[17%] rounded-2xl rounded-bl-sm border-2 border-white/90 bg-white px-3 py-2 text-center font-heading text-xs font-extrabold text-[#874264] shadow-lg sm:-right-4 sm:-top-1 sm:px-4 sm:py-3 sm:text-sm"
              animate={{ y: [0, -5, 0], rotate: [2, -2, 2] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            >
              Hi, superstar! <span className="text-[#E83D68]">👋</span>
            </motion.div>
          </div>
        ) : (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-14 right-7 hidden gap-3 text-5xl drop-shadow-md sm:flex"
            animate={{ y: [0, -10, 0], rotate: [0, 5, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {active === 1 ? "🧸 🎁 🪁" : "🍫 🍪 🥤"}
          </motion.div>
        )}
        <div className="absolute bottom-4 left-5 z-20 flex items-center gap-2 sm:bottom-5 sm:left-8">
          <button type="button" aria-label="Previous slide" onClick={() => move(-1)} className="flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-ink shadow backdrop-blur transition hover:scale-105 hover:bg-white sm:size-10"><ArrowLeft className="size-4" /></button>
          {slides.map((item, index) => (
            <button key={item.title} type="button" aria-label={`Show slide ${index + 1}`} aria-current={index === active} onClick={() => setActive(index)} className={`rounded-full transition-all ${index === active ? "h-2.5 w-7 bg-[#E83D68]" : "size-2.5 bg-white/80 hover:bg-white"}`} />
          ))}
          <button type="button" aria-label="Next slide" onClick={() => move(1)} className="flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/75 text-ink shadow backdrop-blur transition hover:scale-105 hover:bg-white sm:size-10"><ArrowRight className="size-4" /></button>
        </div>
      </div>
    </section>
  );
}
