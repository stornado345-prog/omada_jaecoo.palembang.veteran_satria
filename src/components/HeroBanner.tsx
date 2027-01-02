import { motion } from 'framer-motion';
import { ASSETS } from '../data/seedCatalog';
import { withBasePath } from '../lib/assets';
import { PREMIUM_EASE } from './motion/MotionPrimitives';

const headlineVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.08,
      staggerChildren: 0.12,
    },
  },
};

const textRevealVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: PREMIUM_EASE },
  },
};

const HERO_TEXT_SHADOW =
  '0 1px 3px rgba(6, 23, 47, 0.9), 0 0 1px rgba(6, 23, 47, 0.95)';

export function HeroBanner() {
  return (
    <section
      aria-labelledby="home-hero-title"
      data-navbar-tone="light"
      className="group relative isolate overflow-hidden bg-[#06172f] text-white"
    >
      <motion.img
        src={withBasePath(ASSETS.heroBannerPrimary)}
        alt="Showroom OMODA dan JAECOO Veteran Palembang dengan deretan kendaraan."
        width={1024}
        height={768}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        initial={{ opacity: 0, scale: 1.06 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 1.1, ease: PREMIUM_EASE }}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_38%] transition-transform duration-700 group-hover:scale-[1.035] group-active:scale-[1.015] md:object-[center_43%]"
      />

      <div className="relative mx-auto flex min-h-[641px] max-w-[1493px] flex-col px-5 pt-[5.5rem] pb-4 md:min-h-[516px] md:px-7 md:pb-4 lg:min-h-[704px] lg:px-[4%]">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={headlineVariants}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.35, ease: PREMIUM_EASE }}
          className="max-w-2xl pt-6 md:pt-14 lg:pt-12"
        >
          <motion.p
            variants={textRevealVariants}
            className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[11px]"
            style={{ color: '#fff', textShadow: HERO_TEXT_SHADOW }}
          >
            <span
              aria-hidden="true"
              className="h-[2px] w-4 shrink-0 bg-[#ff5364]"
            />
            Pengalaman showroom
          </motion.p>
          <motion.h1
            id="home-hero-title"
            className="mt-3 w-full"
            style={{ color: '#fff' }}
          >
            <motion.img
              src={withBasePath(ASSETS.heroLogo)}
              alt="OMODA | JAECOO Veteran Palembang"
              width={2079}
              height={372}
              loading="eager"
              decoding="async"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, ease: PREMIUM_EASE }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="block h-auto w-full max-w-[672px] origin-left"
            />
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.18, ease: PREMIUM_EASE }}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="mt-5 max-w-lg"
          >
            <p
              className="text-sm font-bold sm:text-base"
              style={{ color: '#fff', textShadow: HERO_TEXT_SHADOW }}
            >
              Jelajahi lini OMODA | JAECOO.
            </p>
            <p
              className="mt-1 text-sm sm:text-base"
              style={{ color: '#fff', textShadow: HERO_TEXT_SHADOW }}
            >
              Kunjungi showroom Veteran Palembang.
            </p>
          </motion.div>
        </motion.div>

        <motion.footer
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, delay: 0.3, ease: PREMIUM_EASE }}
          className="relative mt-auto flex items-center justify-between border-t border-white/20 pt-3 text-[9px] font-medium uppercase tracking-[0.18em] text-white"
          style={{ textShadow: HERO_TEXT_SHADOW }}
        >
          <span>OMODA / JAECOO</span>
          <span>SHOWROOM VETERAN</span>
        </motion.footer>
      </div>
    </section>
  );
}
