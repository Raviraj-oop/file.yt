import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// The source images are 4:3, but the frame they fill is wider than that on desktop and close to 4:3 on stacked layouts,
// so each slide sets its own focal point (CSS object-position) per layout to keep its subject in frame:
// `stacked` below the lg breakpoint, `wide` from lg up.
const slides = [
  {
    file: 'quantum-ai-core-hd.webp', alt: 'A glowing quantum processor in a cryogenic computer', stacked: '50% 58%', wide: '50% 66%',
    heading: 'Unlock the Power of', emphasis: 'Quantum AI',
    description: 'Explore next-generation computing and intelligent technologies that transform complex business challenges into opportunities.',
  },
  {
    file: 'ai-smart-city-hd.webp', alt: 'An illuminated city and its connected transport network', stacked: '50% 50%', wide: '50% 38%',
    heading: 'Building a Smarter', emphasis: 'Digital World',
    description: 'Connect systems, automate operations and create smarter digital experiences for modern businesses.',
  },
  {
    file: 'ai-human-interaction-hd.webp', alt: 'An engineer interacting with a humanoid robot', stacked: '50% 30%', wide: '50% 16%',
    heading: 'Human Innovation Meets', emphasis: 'Artificial Intelligence',
    description: 'Empower people and businesses with intelligent AI solutions, automation and next-generation applications.',
  },
];

const arrowClass = 'pointer-events-auto absolute top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-ink-200 bg-white text-brand-700 shadow-soft transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';

export type HeroCarousel = ReturnType<typeof useHeroCarousel>;

/** State, autoplay and hover/swipe handlers for the hero background carousel. Spread `sectionProps` on the hero section. */
export function useHeroCarousel() {
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (hovered) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % slides.length), 5000);
    return () => window.clearTimeout(timer);
  }, [active, hovered]);

  const move = (step: number) => setActive((index) => (index + step + slides.length) % slides.length);

  function onTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  const sectionProps = {
    'aria-roledescription': 'carousel',
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onTouchStart: (event: TouchEvent<HTMLElement>) => {
      const touch = event.touches[0];
      touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
    },
    onTouchEnd,
    onTouchCancel: () => { touchStart.current = null; },
  };

  return { active, slide: slides[active], move, failed, setFailed, sectionProps };
}

/**
 * Slide images, kept clear of the text so they need no darkening overlay. Place first inside a `relative isolate` hero section.
 * - lg and up: the right 62% of the hero, fading into the navy background on its left edge.
 * - Below lg: a near-4:3 image area under the text, fading in at the top and ending at the hero's bottom.
 */
export function HeroBackdrop({ carousel }: { carousel: HeroCarousel }) {
  const { active, failed, setFailed } = carousel;
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[calc((100vw_-_2rem)*0.742_+_3.5rem)] sm:h-[27.25rem] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[62%]"
    >
      <div
        className="absolute inset-0 -z-10 [-webkit-mask-image:linear-gradient(to_bottom,transparent,#000_28%)] [mask-image:linear-gradient(to_bottom,transparent,#000_28%)] lg:[-webkit-mask-image:linear-gradient(to_right,transparent,#000_36%)] lg:[mask-image:linear-gradient(to_right,transparent,#000_36%)]"
        aria-hidden="true"
      >
        {slides.map((slide, index) =>
          failed[index] ? null : (
            <img
              key={slide.file}
              src={process.env.PUBLIC_URL + '/images/hero/' + slide.file}
              alt=""
              draggable={false}
              decoding="async"
              onError={() => setFailed((prev) => ({ ...prev, [index]: true }))}
              style={{ '--pos-stacked': slide.stacked, '--pos-wide': slide.wide } as CSSProperties}
              className={'absolute inset-0 h-full w-full object-cover [object-position:var(--pos-stacked)] lg:[object-position:var(--pos-wide)] transition-opacity duration-700 motion-reduce:transition-none ' + (index === active ? 'opacity-100' : 'opacity-0')}
            />
          ),
        )}
      </div>
    </div>
  );
}

/** Render directly inside the positioned hero section, alongside the image and copy. */
export function HeroCarouselArrows({ carousel }: { carousel: HeroCarousel }) {
  return (
    <>
      <button type="button" aria-label="Previous image" className={arrowClass + ' left-6'} onClick={() => carousel.move(-1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Next image" className={arrowClass + ' right-6'} onClick={() => carousel.move(1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </>
  );
}

