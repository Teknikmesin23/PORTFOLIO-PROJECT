export const motionTokens = {
  ease: {
    enter: [0.16, 1, 0.3, 1] as const,
    standard: [0.22, 1, 0.36, 1] as const,
  },
  blur: {
    subtle: 2,
    soft: 6,
  },
  duration: {
    instant: 0.12,
    fast: 0.16,
    standard: 0.24,
  },
  spring: {
    snappy: {
      type: "spring",
      stiffness: 520,
      damping: 32,
      mass: 0.8,
    },
    morph: {
      type: "spring",
      stiffness: 440,
      damping: 34,
      mass: 0.9,
    },
    smooth: {
      type: "spring",
      stiffness: 320,
      damping: 30,
      mass: 1,
    },
  },
  stagger: {
    item: 0.035,
  },
} as const;
