import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { BrainCircuit, Check, ChevronLeft, ChevronRight, CloudCog, Globe, Smartphone } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import servicesData from '../../../Mockdata/Services';
import { aiServices, platformServices, type ServiceDetail } from '../../../Mockdata/Brochure';
import appsImage from '../../../assets/optimized/service-apps.webp';
import cloudImage from '../../../assets/optimized/service-cloud.webp';
import devopsImage from '../../../assets/optimized/service-devops.webp';
import genaiImage from '../../../assets/optimized/service-genai.webp';
import webImage from '../../../assets/optimized/service-web.webp';
import splitList from '../../../utils/splitList';
import useDocumentTitle from '../../../hooks/useDocumentTitle';

const meta = [
  { id: 'ai-solution', icon: BrainCircuit },
  { id: 'mobile-apps', icon: Smartphone },
  { id: 'web-design', icon: Globe },
  { id: 'cloud-devops', icon: CloudCog },
];

/** The copy is "Intro sentence. item,item,item" with commas inside brackets left alone. */
const splitContent = (content: string) => {
  const text = content.replace(/\s+/g, ' ').trim();
  const at = text.search(/\.\s?(?=[A-Z])/);
  return {
    intro: text.slice(0, at + 1),
    items: splitList(text.slice(at + 1)),
  };
};

const existing: ServiceDetail[] = servicesData.map((item, i) => ({ ...meta[i], title: item.title, ...splitContent(item.content) }));
const allServices = [existing[0], ...aiServices, ...existing.slice(1), ...platformServices];
const illustrations: Record<string, string> = {
  'ai-solution': genaiImage,
  'ai-automation': genaiImage,
  'ai-agents': genaiImage,
  'mobile-apps': appsImage,
  'web-design': webImage,
  'cloud-devops': devopsImage,
  'data-databases': cloudImage,
  'security-compliance': devopsImage,
};

const controlClass = 'absolute top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-ink-200 bg-white text-brand-700 shadow-soft transition-colors hover:border-brand-500 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600';

const Services = () => {
  useDocumentTitle('Services');
  const { hash } = useLocation();
  const linkedIndex = allServices.findIndex(({ id }) => hash === '#' + id);
  const [active, setActive] = useState(Math.max(linkedIndex, 0));
  const [hovered, setHovered] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActive(Math.max(linkedIndex, 0));
  }, [linkedIndex]);

  useEffect(() => {
    if (hovered) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % allServices.length), 5000);
    return () => window.clearTimeout(timer);
  }, [active, hovered]);

  const move = (step: number) => setActive((index) => (index + step + allServices.length) % allServices.length);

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
    <div className="page py-6 sm:py-8">
      <h1 className="sr-only">Our AI & Technology Services</h1>
      <section
        aria-label="Our AI & Technology Services"
        aria-roledescription="carousel"
        className="-mx-3 max-w-6xl sm:mx-auto"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="relative px-12 sm:px-14 min-[1320px]:px-0">
          <div
            className="grid min-w-0 touch-pan-y"
            onTouchStart={(event) => {
              const touch = event.touches[0];
              touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
            }}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={() => { touchStart.current = null; }}
          >
            {allServices.map(({ id, icon: Icon, title, intro, items }, index) => (
              <section
                key={id}
                id={id}
                aria-label={title}
                aria-roledescription="slide"
                aria-hidden={index !== active}
                className={'service-panel card-glow col-start-1 row-start-1 grid min-w-0 content-start gap-4 rounded-3xl border border-ink-200 p-4 shadow-soft transition-opacity duration-500 motion-reduce:transition-none sm:gap-5 sm:p-5 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:gap-6 ' + (index === active ? 'z-10 opacity-100' : 'pointer-events-none opacity-0')}
              >
                <div className="min-w-0">
                  <span className="icon-tile h-11 w-11"><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></span>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
                  <p className="mt-3 text-base leading-relaxed text-ink-600 sm:text-lg">{intro}</p>
                  <img
                    src={illustrations[id]}
                    alt=""
                    draggable={false}
                    className="mt-4 h-32 w-full rounded-2xl border border-ink-200 object-cover object-center sm:h-40"
                  />
                </div>
                <ul className="card min-w-0 divide-y divide-ink-200 px-4">
                  {items.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 py-2.5 text-base font-medium text-ink-800">
                      <Check size={20} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <button
            type="button"
            aria-label="Previous service"
            className={controlClass + ' left-0 min-[1320px]:left-auto min-[1320px]:right-full min-[1320px]:mr-3'}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next service"
            className={controlClass + ' right-0 min-[1320px]:left-full min-[1320px]:right-auto min-[1320px]:ml-3'}
            onClick={() => move(1)}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default Services;
