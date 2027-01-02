import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { ASSETS } from '../data/seedCatalog';
import { withBasePath } from '../lib/assets';
import { PREMIUM_EASE } from './motion/MotionPrimitives';

const VIDEO_SLIDES = [
  { id: 'jaecoo-j5', title: 'JAECOO J5', src: ASSETS.jaecooJ5Video },
  { id: 'omoda-o4', title: 'OMODA O4', src: ASSETS.omodaO4Video },
  { id: 'jaecoo-j7-j8', title: 'JAECOO J7 & J8', src: ASSETS.jaecooJ7J8Video },
];

export function VideoShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasVideoError, setHasVideoError] = useState(false);
  const activeSlide = VIDEO_SLIDES[activeIndex];

  const goToSlide = (index: number) => {
    setHasVideoError(false);
    setActiveIndex((index + VIDEO_SLIDES.length) % VIDEO_SLIDES.length);
  };

  const showNextSlide = () => goToSlide(activeIndex + 1);

  return (
    <section
      aria-label="Video OMODA dan JAECOO"
      className="overflow-hidden bg-[#06172f] text-white"
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.7, ease: PREMIUM_EASE }}
        className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <motion.h2
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.25, ease: PREMIUM_EASE }}
              className="font-display text-balance text-3xl font-extrabold tracking-tight sm:text-4xl"
            >
              Lihat lebih dekat OMODA &amp; JAECOO
            </motion.h2>
          </div>
          <p className="text-sm text-slate-300">
            Geser video atau gunakan tombol navigasi
          </p>
        </div>

        <div className="relative mx-auto mt-8 max-w-5xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.45, ease: PREMIUM_EASE }}
              className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl shadow-black/30"
            >
              {hasVideoError ? (
                <div
                  role="alert"
                  className="flex h-full items-center justify-center px-8 text-center text-sm text-slate-200"
                >
                  Video {activeSlide.title} tidak dapat diputar. Silakan pilih
                  video lainnya.
                </div>
              ) : (
                <motion.video
                  src={withBasePath(activeSlide.src)}
                  aria-label={`Video ${activeSlide.title}`}
                  autoPlay
                  muted
                  playsInline
                  preload="metadata"
                  onEnded={showNextSlide}
                  onError={() => setHasVideoError(true)}
                  whileHover={{ scale: 1.025 }}
                  whileTap={{ scale: 1.01 }}
                  transition={{ duration: 0.4, ease: PREMIUM_EASE }}
                  className="h-full w-full object-contain"
                />
              )}

              <motion.button
                type="button"
                aria-label="Video sebelumnya"
                onClick={() => goToSlide(activeIndex - 1)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                className="absolute left-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#06172f]/75 text-white shadow-lg backdrop-blur-sm hover:bg-[#0755b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5 sm:h-12 sm:w-12"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                aria-label="Video berikutnya"
                onClick={showNextSlide}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ duration: 0.2, ease: PREMIUM_EASE }}
                className="absolute right-3 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#06172f]/75 text-white shadow-lg backdrop-blur-sm hover:bg-[#0755b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:h-12 sm:w-12"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mx-auto mt-5 flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <div aria-live="polite" aria-atomic="true">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7db4ff]">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(VIDEO_SLIDES.length).padStart(2, '0')}
            </p>
            <motion.h3
              key={activeSlide.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: PREMIUM_EASE }}
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              className="mt-1 font-display text-xl font-bold"
            >
              {activeSlide.title}
            </motion.h3>
          </div>

          <div className="flex items-center gap-2" aria-label="Pilih video">
            {VIDEO_SLIDES.map((slide, index) => (
              <motion.button
                key={slide.id}
                type="button"
                aria-label={`Putar video ${slide.title}`}
                aria-pressed={index === activeIndex}
                onClick={() => goToSlide(index)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.85 }}
                className={`h-2.5 rounded-full transition-[width,background-color] ${
                  index === activeIndex
                    ? 'w-8 bg-[#7db4ff]'
                    : 'w-2.5 bg-white/35 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
