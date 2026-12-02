import { useEffect, useRef, useState, useSyncExternalStore, type TouchEvent } from 'react';
import { Bot, ChevronLeft, ChevronRight, CloudCog, Database, ShieldCheck, Smartphone, type LucideIcon } from 'lucide-react';
import Cards from '../../../components/Cards/Cards.component';
import { aiServices, platformServices } from '../../../Mockdata/Brochure';
import services from '../../../Mockdata/MockData';
import serviceDetails from '../../../Mockdata/Services';

function existingIntro(title: string) {
  const content = serviceDetails.find((service) => service.title === title)?.content;
  return content?.match(/^.+?\.(?=\s*[A-Z]|$)/)?.[0];
}

const cardDetails: Record<string, { icon: LucideIcon; description?: string }> = {
  'Artificial Intelligence & Automation': { icon: Bot, description: aiServices.find(({ id }) => id === 'ai-automation')?.intro },
  'Web & Mobile Applications': { icon: Smartphone, description: existingIntro('App Development (Web & Mobile)') },
  'Cloud & DevOps': { icon: CloudCog, description: existingIntro('Cloud & DevOps Consulting') },
  'Data & Databases': { icon: Database, description: platformServices.find(({ id }) => id === 'data-databases')?.intro },
  'Security & Compliance': { icon: ShieldCheck, description: platformServices.find(({ id }) => id === 'security-compliance')?.intro },
};
const desktopQuery = '(min-width: 768px)'; // Tailwind's md breakpoint
const controlClass = 'absolute top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-ink-200 bg-white text-brand-700 shadow-soft transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';

function subscribeToDesktop(onChange: () => void) {
  const query = window.matchMedia?.(desktopQuery);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

const isDesktop = () => window.matchMedia?.(desktopQuery).matches ?? false;

export default function HomeServicesCarousel() {
  const desktop = useSyncExternalStore(subscribeToDesktop, isDesktop);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const step = desktop ? 2 : 1;
  const nextCard = (active + 1) % services.length;

  useEffect(() => {
    if (hovered) return;
    const timer = window.setTimeout(() => setActive((index) => (index + step) % services.length), 5000);
    return () => window.clearTimeout(timer);
  }, [active, hovered, step]);

  const move = (direction: number) => {
    setActive((index) => (index + direction * step + services.length) % services.length);
  };

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0];
    if (!start || !end) return;
    const dx = end.clientX - start.x;
    const dy = end.clientY - start.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  return (
    <div
      role="group"
      aria-label="Our AI & Technology Services"
      aria-roledescription="carousel"
      className="relative -mx-3 mt-5 px-12 sm:mx-0 sm:px-14"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="grid min-w-0 touch-pan-y grid-cols-1 gap-5 md:grid-cols-2"
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        {services.map((service, index) => {
          const details = cardDetails[service.title];
          const second = desktop && index === nextCard;
          const visible = index === active || second;
          return (
            <div
              key={service.title}
              role="group"
              aria-roledescription="slide"
              aria-label={service.title}
              aria-hidden={!visible}
              className={`row-start-1 min-w-0 transition-opacity duration-500 motion-reduce:transition-none ${second ? 'col-start-2' : 'col-start-1'} ${visible ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              <Cards title={service.title} content={service.content} icon={details?.icon} description={details?.description} />
            </div>
          );
        })}
      </div>
      <button type="button" aria-label="Previous service" className={controlClass + ' left-0'} onClick={() => move(-1)}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Next service" className={controlClass + ' right-0'} onClick={() => move(1)}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
