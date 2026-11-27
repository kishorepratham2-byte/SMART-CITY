import { ArrowDownRight } from 'lucide-react';
import { HERO_DIORAMA_IMAGE } from '../data/exhibitionData';
import { ExhibitionImage } from './ExhibitionImage';

interface HeroSectionProps {
  onJumpToSimulator: () => void;
}

const HARDWARE_PILLARS = [
  {
    index: '01',
    title: 'Arduino Uno Agriculture',
    spec: 'Hygroscopic Soil Probe · 16×2 LCD · Relay Pump',
    rule: 'Wet soil cuts pump OFF; dry soil activates irrigation automatically.',
  },
  {
    index: '02',
    title: 'Solar-Powered Homes',
    spec: 'Rooftop PV Panels · Battery Charge Bus',
    rule: 'Every house harvests solar energy for clean residential power.',
  },
  {
    index: '03',
    title: 'Arduino Mega Street Lamps',
    spec: 'LDR Photoresistor · Boulevard LED Array',
    rule: 'Night time switches lamps ON; daylight switches lamps OFF.',
  },
  {
    index: '04',
    title: 'Ultrasonic Crosswalk',
    spec: 'HC-SR04 Rangefinder · Red / Green Signal',
    rule: 'Obstacle in crossing turns signal RED and halts oncoming vehicles.',
  },
];

export function HeroSection({ onJumpToSimulator }: HeroSectionProps) {
  return (
    <section id="overview" className="border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12 lg:pt-10 lg:pb-16">
        {/* Institutional Masthead */}
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 pb-7 mb-8 border-b border-slate-200 text-center sm:text-left">
          <img
            src="/assets/aistudio/rkmv_74170cd4.png"
            alt="Ramakrishna Mission Vidyapith, Deoghar emblem"
            referrerPolicy="no-referrer"
            className="w-20 h-20 sm:w-24 sm:h-24 object-contain shrink-0"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              RAMAKRISHNA MISSION VIDYAPITH, DEOGHAR-814112
            </h1>
            <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-600">
              Biennial Educational Exhibition
              <span aria-hidden="true" className="mx-2">·</span>
              Arduino Uno &amp; Mega 2560 Showcase
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-slate-500 tracking-wide mb-3">
                Integrated Exhibition Project
                <span aria-hidden="true" className="mx-2">·</span>
                Smart Agriculture &amp; Solar Urban Systems
              </p>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-[1.15] [text-wrap:balance] max-w-xl">
                Smart Agriculture &amp; Solar City Infrastructure
              </h2>

              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-xl">
                An integrated hardware exhibition model uniting automated crop
                irrigation, solar-powered residential housing, dusk-to-dawn
                street lighting, and ultrasonic crosswalk safety across two
                coordinated Arduino microcontrollers.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onJumpToSimulator}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <span>Explore Interactive Simulator</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <a
                href="#architecture"
                className="inline-flex items-center px-4 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-lg bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Inspect Wiring &amp; Pins
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
              <ExhibitionImage
                src={HERO_DIORAMA_IMAGE}
                alt="Scale exhibition model featuring smart agriculture irrigation, rooftop solar homes, street lamps, and Arduino Uno and Mega controllers"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Biennial Educational Exhibition Scale Model"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent px-5 py-4">
                <p className="text-xs font-medium text-white/95">
                  Physical Exhibition Layout — Smart Crop Irrigation (Left) &amp; Solar Civic Grid (Right)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column hardware strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {HARDWARE_PILLARS.map((item) => (
            <div key={item.index} className="flex flex-col">
              <div className="flex items-baseline gap-2 text-xs font-mono text-slate-400 tabular-nums">
                <span>{item.index}</span>
                <span aria-hidden="true">/</span>
                <span className="text-slate-600 truncate">{item.spec}</span>
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                {item.rule}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
