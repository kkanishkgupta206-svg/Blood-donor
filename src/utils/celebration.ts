import confetti from 'canvas-confetti';

/**
 * Triggers a short, high-fidelity celebratory confetti burst in brand colors:
 * Crimson (#B3202F), Warm Coral (#FF6B6B), Fresh Teal (#1FA89A), Gold, and Soft Rose.
 * Automatically respects prefers-reduced-motion.
 */
export function triggerCelebrationConfetti() {
  if (typeof window === 'undefined') return;

  // Check prefers-reduced-motion
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  try {
    // Left burst
    confetti({
      particleCount: 35,
      angle: 60,
      spread: 55,
      origin: { x: 0.2, y: 0.65 },
      colors: ['#B3202F', '#FF6B6B', '#1FA89A', '#FFD166', '#FDECEE'],
      ticks: 200,
      gravity: 1.2,
      scalar: 0.9,
    });

    // Right burst
    confetti({
      particleCount: 35,
      angle: 120,
      spread: 55,
      origin: { x: 0.8, y: 0.65 },
      colors: ['#B3202F', '#FF6B6B', '#1FA89A', '#FFD166', '#FDECEE'],
      ticks: 200,
      gravity: 1.2,
      scalar: 0.9,
    });
  } catch (e) {
    // Non-critical visual effect; silently ignore if canvas-confetti encounters canvas issue
  }
}
