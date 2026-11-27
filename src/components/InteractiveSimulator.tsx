import { useEffect, useRef, useState } from 'react';
import {
  Droplets,
  Lightbulb,
  OctagonAlert,
  RotateCcw,
  Sun,
  Thermometer,
  UserCheck,
  Waves,
} from 'lucide-react';

interface Preset {
  id: string;
  label: string;
  moisture: number;
  temperature: number;
  ambientLux: number;
  obstacleCm: number;
}

const PRESETS: Preset[] = [
  {
    id: 'dry-day',
    label: 'Dry Soil · Day',
    moisture: 24,
    temperature: 31.5,
    ambientLux: 840,
    obstacleCm: 65,
  },
  {
    id: 'wet-day',
    label: 'Wet Soil · Day',
    moisture: 72,
    temperature: 25.0,
    ambientLux: 790,
    obstacleCm: 65,
  },
  {
    id: 'night-clear',
    label: 'Night · Clear Road',
    moisture: 62,
    temperature: 20.5,
    ambientLux: 110,
    obstacleCm: 70,
  },
  {
    id: 'night-pedestrian',
    label: 'Night · Pedestrian',
    moisture: 32,
    temperature: 19.8,
    ambientLux: 95,
    obstacleCm: 16,
  },
];

const DRY_THRESHOLD = 45;
const NIGHT_THRESHOLD_LUX = 350;
const OBSTACLE_THRESHOLD_CM = 30;

export function InteractiveSimulator() {
  const [moisture, setMoisture] = useState<number>(28);
  const [temperature, setTemperature] = useState<number>(28.4);
  const [ambientLux, setAmbientLux] = useState<number>(820);
  const [obstacleCm, setObstacleCm] = useState<number>(64);
  const [activePreset, setActivePreset] = useState<string>('dry-day');

  // Animated vehicle position (0..960 SVG coordinate loop)
  const [car1X, setCar1X] = useState<number>(420);
  const [car2X, setCar2X] = useState<number>(840);
  const [waterTick, setWaterTick] = useState<number>(0);

  // Derived hardware states matching exact Arduino Uno & Mega logic
  const isSoilDry = moisture < DRY_THRESHOLD;
  const pumpOn = isSoilDry;
  const isNight = ambientLux < NIGHT_THRESHOLD_LUX;
  const streetLampsOn = isNight;
  const obstacleDetected = obstacleCm <= OBSTACLE_THRESHOLD_CM;
  const trafficLightState: 'RED' | 'GREEN' = obstacleDetected ? 'RED' : 'GREEN';

  // Solar power generation scales smoothly with daylight lux
  const solarWatts =
    ambientLux >= 120 ? Number((((ambientLux - 100) / 900) * 18.6).toFixed(1)) : 0.0;
  const solarBatteryPct = Math.round(48 + (ambientLux / 1000) * 50);

  // Sky darkness interpolation (0 = bright day, 1 = deep night)
  const nightFactor = Math.max(0, Math.min(1, (550 - ambientLux) / 450));

  const obstacleRef = useRef(obstacleDetected);
  obstacleRef.current = obstacleDetected;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let frameId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Car 1 moves left-to-right on lower lane (road starts x=395 to x=935; crosswalk at x=625..680)
      setCar1X((prev) => {
        const speed = 78;
        const stopLine = 562;
        const isRed = obstacleRef.current;
        // If light is red and car is approaching stop line, halt cleanly before crosswalk
        if (isRed && prev >= stopLine - 18 && prev <= stopLine + 2) {
          return stopLine;
        }
        const next = prev + speed * dt;
        return next > 945 ? 385 : next;
      });

      // Car 2 moves right-to-left on upper lane (crosswalk right stop line at x=695)
      setCar2X((prev) => {
        const speed = 70;
        const stopLine = 696;
        const isRed = obstacleRef.current;
        if (isRed && prev <= stopLine + 18 && prev >= stopLine - 2) {
          return stopLine;
        }
        const next = prev - speed * dt;
        return next < 385 ? 945 : next;
      });

      setWaterTick((t) => (t + dt * 60) % 100);
      frameId = requestAnimationFrame(step);
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const applyPreset = (preset: Preset) => {
    setActivePreset(preset.id);
    setMoisture(preset.moisture);
    setTemperature(preset.temperature);
    setAmbientLux(preset.ambientLux);
    setObstacleCm(preset.obstacleCm);
  };

  const resetDefaults = () => {
    applyPreset(PRESETS[0]);
  };

  // Authentic 16-char LCD lines
  const lcdLine1 = `TEMP:${temperature.toFixed(1)}C ${isSoilDry ? 'DRY' : 'WET'}`.padEnd(16, ' ');
  const lcdLine2 = `PUMP:${pumpOn ? 'ON [ACTIVE]' : 'OFF [OK]   '}`.slice(0, 16).padEnd(16, ' ');

  // Sky colors based on LDR ambient light
  const skyTop = isNight ? '#0B132B' : '#BAE6FD';
  const skyBottom = isNight ? '#1E293B' : '#E0F2FE';

  // Soil color transitions from cracked dry ochre-brown to rich dark hydrated loam
  const soilFill = isSoilDry ? '#9A6B42' : '#4A3222';
  const soilAccent = isSoilDry ? '#B98354' : '#322015';

  return (
    <section
      id="simulator"
      className="py-12 lg:py-16 border-b border-slate-200 bg-slate-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Preset Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Interactive Exhibition Twin
              <span aria-hidden="true" className="mx-2">·</span>
              Real-Time Sensor Feedback
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Test Every Sensor &amp; Automated Response
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Adjust soil moisture, temperature, ambient light, and crosswalk
              distance below to observe how the Arduino Uno and Arduino Mega
              control the physical exhibition model in real time.
            </p>
          </div>

          {/* Preset Scenario Segmented Control */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/80 rounded-lg self-start lg:self-auto">
            {PRESETS.map((preset) => {
              const selected = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Two-Zone Sandbox Layout (64% Stage / 36% Controls & Telemetry) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* LEFT ZONE: Interactive SVG Exhibition Diorama */}
          <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200 overflow-hidden">
            {/* Stage Toolbar */}
            <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
              <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                <span>Live Exhibition Board</span>
                <span aria-hidden="true" className="text-slate-300">|</span>
                <span className="font-mono tabular-nums text-slate-700">
                  {isNight ? 'Mode: Night Time' : 'Mode: Day Time'}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    pumpOn ? 'text-sky-700' : 'text-emerald-700'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  {pumpOn ? 'Pump: ON' : 'Pump: OFF'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    streetLampsOn ? 'text-amber-600' : 'text-slate-500'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {streetLampsOn ? 'Lamps: ON' : 'Lamps: OFF'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    trafficLightState === 'RED'
                      ? 'text-red-600'
                      : 'text-emerald-700'
                  }`}
                >
                  <OctagonAlert className="w-3.5 h-3.5" />
                  {trafficLightState === 'RED' ? 'Signal: RED' : 'Signal: GREEN'}
                </span>
              </div>
            </div>

            {/* Interactive SVG Canvas */}
            <div className="relative w-full aspect-[16/10] bg-slate-900 select-none">
              <svg
                viewBox="0 0 960 600"
                className="w-full h-full block"
                role="img"
                aria-label="Interactive simulation of smart agriculture with Arduino Uno, solar-powered houses, and Arduino Mega street lamps and ultrasonic crosswalk traffic light"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={skyTop} />
                    <stop offset="100%" stopColor={skyBottom} />
                  </linearGradient>
                  <radialGradient id="lampGlow" cx="50%" cy="15%" r="80%">
                    <stop offset="0%" stopColor="#FDE047" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#FACC15" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="solarPanelGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                </defs>

                {/* SKY BACKGROUND */}
                <rect x="0" y="0" width="960" height="360" fill="url(#skyGrad)" />

                {/* Stars visible at night */}
                {nightFactor > 0.35 && (
                  <g fill="#F8FAFC" opacity={nightFactor * 0.85}>
                    <circle cx="95" cy="48" r="1.5" />
                    <circle cx="170" cy="88" r="1.2" />
                    <circle cx="290" cy="42" r="1.8" />
                    <circle cx="430" cy="70" r="1.4" />
                    <circle cx="560" cy="38" r="1.6" />
                    <circle cx="710" cy="82" r="1.3" />
                    <circle cx="885" cy="54" r="1.7" />
                  </g>
                )}

                {/* Sun or Moon based on LDR ambient light */}
                {!isNight ? (
                  <g transform="translate(835, 68)">
                    <circle
                      r="34"
                      fill="#FDE047"
                      opacity={0.25 + (ambientLux / 1000) * 0.25}
                    />
                    <circle r="22" fill="#FACC15" />
                    {/* Sun rays toward solar panels */}
                    <g stroke="#FDE047" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.55">
                      <line x1="-28" y1="24" x2="-340" y2="128" />
                      <line x1="-22" y1="30" x2="-210" y2="128" />
                      <line x1="-14" y1="34" x2="-85" y2="128" />
                    </g>
                  </g>
                ) : (
                  <g transform="translate(835, 68)">
                    <circle r="20" fill="#E2E8F0" />
                    <circle cx="7" cy="-4" r="17" fill={skyTop} />
                  </g>
                )}

                {/* Exhibition Base Table / Ground */}
                <rect x="0" y="340" width="960" height="260" fill="#E2E8F0" />
                {/* Grass / Campus Strip */}
                <rect x="0" y="335" width="960" height="72" fill={isNight ? '#1E3A2F' : '#86EFAC'} />

                {/* ===================================================== */}
                {/* ZONE 1 (LEFT): SMART AGRICULTURE & ARDUINO UNO (x=25..365) */}
                {/* ===================================================== */}

                {/* Agricultural Raised Soil Bed */}
                <rect
                  x="28"
                  y="368"
                  width="320"
                  height="112"
                  rx="8"
                  fill={soilFill}
                  stroke="#334155"
                  strokeWidth="2"
                />
                {/* Soil Moisture Texture */}
                <g fill={soilAccent} opacity="0.6">
                  <rect x="44" y="388" width="288" height="8" rx="4" />
                  <rect x="44" y="420" width="288" height="8" rx="4" />
                  <rect x="44" y="450" width="288" height="8" rx="4" />
                </g>

                {/* Crop Rows */}
                {[70, 125, 180, 235, 290].map((cx) => (
                  <g key={cx} transform={`translate(${cx}, 368)`}>
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2={isSoilDry ? -22 : -30}
                      stroke={isSoilDry ? '#65A30D' : '#15803D'}
                      strokeWidth="3"
                    />
                    <ellipse
                      cx="-8"
                      cy={isSoilDry ? -16 : -22}
                      rx="9"
                      ry="5"
                      transform="rotate(-22)"
                      fill={isSoilDry ? '#A3E635' : '#22C55E'}
                    />
                    <ellipse
                      cx="8"
                      cy={isSoilDry ? -18 : -25}
                      rx="9"
                      ry="5"
                      transform="rotate(22)"
                      fill={isSoilDry ? '#84CC16' : '#16A34A'}
                    />
                  </g>
                ))}

                {/* Hygroscopic Soil Moisture Sensor Probe inserted in soil */}
                <g transform="translate(308, 326)">
                  {/* Probe prongs inside soil */}
                  <rect x="4" y="26" width="4" height="38" fill="#CBD5E1" />
                  <rect x="14" y="26" width="4" height="38" fill="#CBD5E1" />
                  {/* Sensor PCB */}
                  <rect
                    x="0"
                    y="0"
                    width="22"
                    height="28"
                    rx="3"
                    fill="#B91C1C"
                    stroke="#7F1D1D"
                    strokeWidth="1.5"
                  />
                  {/* Sensor status LED */}
                  <circle
                    cx="11"
                    cy="9"
                    r="3.2"
                    fill={isSoilDry ? '#FACC15' : '#22C55E'}
                  />
                  <text
                    x="11"
                    y="-7"
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="600"
                    fill={isNight ? '#E2E8F0' : '#0F172A'}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {moisture}%
                  </text>
                </g>

                {/* Water Reservoir Tank & Submersible Pump */}
                <g transform="translate(28, 498)">
                  <rect
                    x="0"
                    y="0"
                    width="90"
                    height="62"
                    rx="6"
                    fill="#E0F2FE"
                    stroke="#0284C7"
                    strokeWidth="2"
                  />
                  <rect x="4" y="18" width="82" height="40" rx="4" fill="#38BDF8" opacity="0.7" />
                  {/* Submersible Pump Body */}
                  <rect
                    x="22"
                    y="26"
                    width="34"
                    height="26"
                    rx="4"
                    fill={pumpOn ? '#0369A1' : '#475569'}
                  />
                  <circle
                    cx="39"
                    cy="39"
                    r="6"
                    fill={pumpOn ? '#BAE6FD' : '#94A3B8'}
                  />
                  <text
                    x="45"
                    y="75"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill="#0F172A"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    Water Pump ({pumpOn ? 'ON' : 'OFF'})
                  </text>
                </g>

                {/* Irrigation Pipe from Pump up to Crop Bed */}
                <path
                  d="M 67 524 L 67 346 L 295 346"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 67 524 L 67 346 L 295 346"
                  fill="none"
                  stroke={pumpOn ? '#0EA5E9' : '#CBD5E1'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Animated Water Droplets when Pump is ON */}
                {pumpOn && (
                  <g fill="#0284C7">
                    {[0, 1, 2, 3, 4].map((idx) => {
                      const offset = (waterTick + idx * 20) % 100;
                      const xPos = 78 + (offset / 100) * 215;
                      return (
                        <g key={idx}>
                          <circle cx={xPos} cy="346" r="3.5" fill="#38BDF8" />
                          <ellipse cx={xPos} cy={356 + (idx % 2) * 6} rx="2" ry="3.5" />
                        </g>
                      );
                    })}
                  </g>
                )}

                {/* Arduino Uno Controller Board (Lower Left-Center) */}
                <g transform="translate(148, 498)">
                  <rect
                    x="0"
                    y="0"
                    width="198"
                    height="64"
                    rx="6"
                    fill="#0F766E"
                    stroke="#115E59"
                    strokeWidth="2"
                  />
                  {/* USB Port */}
                  <rect x="-6" y="14" width="14" height="18" rx="2" fill="#CBD5E1" />
                  {/* ATmega328P Chip */}
                  <rect x="68" y="24" width="54" height="16" rx="2" fill="#1E293B" />
                  {/* 16x2 Mini LCD Mirror Badge on Board */}
                  <rect x="132" y="10" width="58" height="32" rx="3" fill="#65A30D" stroke="#1E293B" strokeWidth="1.5" />
                  <text
                    x="136"
                    y="23"
                    fontSize="7"
                    fill="#052E16"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {temperature.toFixed(0)}C {isSoilDry ? 'DRY' : 'WET'}
                  </text>
                  <text
                    x="136"
                    y="35"
                    fontSize="7"
                    fill="#052E16"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    PUMP:{pumpOn ? 'ON' : 'OFF'}
                  </text>
                  <text
                    x="12"
                    y="53"
                    fontSize="10"
                    fontWeight="700"
                    fill="#CCFBF1"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ARDUINO UNO
                  </text>
                </g>

                {/* ===================================================== */}
                {/* ZONE 2 (UPPER RIGHT): SOLAR-POWERED HOUSES (x=410..910) */}
                {/* ===================================================== */}
                {[425, 585, 745].map((hx, i) => (
                  <g key={hx} transform={`translate(${hx}, 228)`}>
                    {/* House Body */}
                    <rect
                      x="10"
                      y="42"
                      width="108"
                      height="68"
                      fill="#F8FAFC"
                      stroke="#475569"
                      strokeWidth="2"
                    />
                    {/* Pitched Roof */}
                    <polygon
                      points="0,44 64,2 128,44"
                      fill="#334155"
                      stroke="#1E293B"
                      strokeWidth="2"
                    />
                    {/* Rooftop Solar Panel */}
                    <g transform="translate(30, 12) skewX(-18)">
                      <rect
                        x="0"
                        y="0"
                        width="64"
                        height="26"
                        rx="2"
                        fill="url(#solarPanelGrad)"
                        stroke="#93C5FD"
                        strokeWidth="1.5"
                      />
                      {/* PV Grid Lines */}
                      <line x1="21" y1="0" x2="21" y2="26" stroke="#60A5FA" strokeWidth="0.7" opacity="0.7" />
                      <line x1="42" y1="0" x2="42" y2="26" stroke="#60A5FA" strokeWidth="0.7" opacity="0.7" />
                      <line x1="0" y1="13" x2="64" y2="13" stroke="#60A5FA" strokeWidth="0.7" opacity="0.7" />
                    </g>

                    {/* House Windows (Warm glow at night powered by stored solar) */}
                    <rect
                      x="22"
                      y="58"
                      width="24"
                      height="22"
                      rx="2"
                      fill={isNight ? '#FDE047' : '#BAE6FD'}
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="82"
                      y="58"
                      width="24"
                      height="22"
                      rx="2"
                      fill={isNight ? '#FDE047' : '#BAE6FD'}
                      stroke="#475569"
                      strokeWidth="1.5"
                    />
                    {/* Front Door */}
                    <rect
                      x="54"
                      y="68"
                      width="20"
                      height="42"
                      fill="#64748B"
                      stroke="#334155"
                      strokeWidth="1.5"
                    />
                    {/* Solar Output Label on center house */}
                    {i === 1 && (
                      <g transform="translate(64, -12)">
                        <rect
                          x="-48"
                          y="-13"
                          width="96"
                          height="18"
                          rx="4"
                          fill={isNight ? '#1E293B' : '#FEF3C7'}
                          stroke={isNight ? '#475569' : '#F59E0B'}
                          strokeWidth="1"
                        />
                        <text
                          x="0"
                          y="-1"
                          textAnchor="middle"
                          fontSize="9.5"
                          fontWeight="700"
                          fill={isNight ? '#FDE68A' : '#92400E'}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          SOLAR {solarWatts.toFixed(1)}W
                        </text>
                      </g>
                    )}
                  </g>
                ))}

                {/* ===================================================== */}
                {/* ZONE 3 (LOWER RIGHT): ROAD, STREET LAMPS & TRAFFIC LIGHT */}
                {/* ===================================================== */}

                {/* Asphalt Boulevard */}
                <rect x="382" y="388" width="560" height="106" fill="#1E293B" />
                {/* Sidewalk / Curb */}
                <rect x="382" y="378" width="560" height="10" fill="#CBD5E1" />
                <rect x="382" y="494" width="560" height="8" fill="#CBD5E1" />

                {/* Dashed Center Lane Line */}
                <line
                  x1="390"
                  y1="441"
                  x2="935"
                  y2="441"
                  stroke="#FACC15"
                  strokeWidth="2.5"
                  strokeDasharray="16 14"
                />

                {/* Zebra Crosswalk Stripes */}
                <g fill="#F8FAFC">
                  {[395, 412, 429, 446, 463, 480].map((sy) => (
                    <rect key={sy} x="628" y={sy} width="46" height="9" rx="1" />
                  ))}
                </g>

                {/* Stop Lines */}
                <rect x="612" y="445" width="4" height="46" fill="#F8FAFC" />
                <rect x="688" y="391" width="4" height="46" fill="#F8FAFC" />

                {/* Street Lamps along the boulevard (Controlled by LDR + Arduino Mega) */}
                {[425, 545, 765, 895].map((lx) => (
                  <g key={lx} transform={`translate(${lx}, 296)`}>
                    {/* Warm Light Cone when LDR detects Night */}
                    {streetLampsOn && (
                      <polygon
                        points="12,14 -34,112 58,112"
                        fill="url(#lampGlow)"
                      />
                    )}
                    {/* Lamp Pole */}
                    <rect x="0" y="10" width="5" height="74" fill="#475569" />
                    <path d="M 2 12 L 16 12" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
                    {/* LED Fixture */}
                    <rect
                      x="10"
                      y="10"
                      width="14"
                      height="6"
                      rx="2"
                      fill={streetLampsOn ? '#FEF08A' : '#94A3B8'}
                    />
                  </g>
                ))}

                {/* LDR Sensor Box near Street Lamp */}
                <g transform="translate(454, 344)">
                  <rect
                    x="0"
                    y="0"
                    width="58"
                    height="24"
                    rx="4"
                    fill="#0F172A"
                    stroke="#475569"
                    strokeWidth="1"
                  />
                  <circle
                    cx="11"
                    cy="12"
                    r="4"
                    fill={isNight ? '#FACC15' : '#38BDF8'}
                  />
                  <text
                    x="20"
                    y="15"
                    fontSize="8.5"
                    fontWeight="600"
                    fill="#F8FAFC"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    LDR
                  </text>
                </g>

                {/* Animated Vehicles on Roadway */}
                {/* Car 1 (Lower Lane, Left -> Right) */}
                <g transform={`translate(${car1X}, 452)`}>
                  <rect x="0" y="8" width="46" height="18" rx="4" fill="#2563EB" />
                  <path d="M 8 8 L 14 0 L 32 0 L 38 8 Z" fill="#60A5FA" />
                  <circle cx="11" cy="26" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                  <circle cx="35" cy="26" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                  {/* Brake lights glow bright red when stopped */}
                  {trafficLightState === 'RED' && Math.abs(car1X - 562) < 4 && (
                    <rect x="-2" y="11" width="3" height="8" fill="#EF4444" />
                  )}
                </g>

                {/* Car 2 (Upper Lane, Right -> Left) */}
                <g transform={`translate(${car2X}, 400)`}>
                  <rect x="0" y="8" width="46" height="18" rx="4" fill="#0F766E" />
                  <path d="M 8 8 L 14 0 L 32 0 L 38 8 Z" fill="#5EEAD4" />
                  <circle cx="11" cy="26" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                  <circle cx="35" cy="26" r="5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                  {trafficLightState === 'RED' && Math.abs(car2X - 696) < 4 && (
                    <rect x="45" y="11" width="3" height="8" fill="#EF4444" />
                  )}
                </g>

                {/* Pedestrian / Obstacle inside Crosswalk when Ultrasonic detects <= 30 cm */}
                {obstacleDetected && (
                  <g transform="translate(651, 424)">
                    <circle cx="0" cy="-12" r="5.5" fill="#F97316" />
                    <rect x="-5" y="-6" width="10" height="15" rx="3" fill="#EA580C" />
                    <line x1="-2.5" y1="9" x2="-4" y2="20" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="2.5" y1="9" x2="4" y2="20" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
                  </g>
                )}

                {/* HC-SR04 Ultrasonic Sensor & Traffic Light Assembly at Crosswalk */}
                <g transform="translate(642, 314)">
                  {/* Traffic Light Pole */}
                  <rect x="6" y="34" width="6" height="44" fill="#334155" />
                  {/* Traffic Light Housing */}
                  <rect
                    x="-2"
                    y="-8"
                    width="22"
                    height="46"
                    rx="5"
                    fill="#0F172A"
                    stroke="#475569"
                    strokeWidth="1.5"
                  />
                  {/* Red Light */}
                  <circle
                    cx="9"
                    cy="5"
                    r="6.5"
                    fill={trafficLightState === 'RED' ? '#EF4444' : '#450A0A'}
                  />
                  {/* Green Light */}
                  <circle
                    cx="9"
                    cy="24"
                    r="6.5"
                    fill={trafficLightState === 'GREEN' ? '#22C55E' : '#052E16'}
                  />

                  {/* HC-SR04 Ultrasonic Sensor mounted beside crosswalk */}
                  <g transform="translate(26, 42)">
                    <rect x="0" y="0" width="28" height="15" rx="2" fill="#1D4ED8" stroke="#93C5FD" strokeWidth="1" />
                    <circle cx="8" cy="7.5" r="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                    <circle cx="20" cy="7.5" r="4" fill="#E2E8F0" stroke="#475569" strokeWidth="1" />
                    {/* Sonar Ping Waves */}
                    <path
                      d="M 10 20 Q 14 25 18 20"
                      fill="none"
                      stroke={obstacleDetected ? '#EF4444' : '#38BDF8'}
                      strokeWidth="1.5"
                    />
                    <path
                      d="M 6 26 Q 14 33 22 26"
                      fill="none"
                      stroke={obstacleDetected ? '#EF4444' : '#38BDF8'}
                      strokeWidth="1.5"
                      opacity="0.7"
                    />
                  </g>
                </g>

                {/* Arduino Mega 2560 Controller Board (Lower Right) */}
                <g transform="translate(560, 514)">
                  <rect
                    x="0"
                    y="0"
                    width="245"
                    height="56"
                    rx="6"
                    fill="#1E40AF"
                    stroke="#1E3A8A"
                    strokeWidth="2"
                  />
                  <rect x="-6" y="12" width="14" height="16" rx="2" fill="#CBD5E1" />
                  <rect x="64" y="16" width="32" height="24" rx="2" fill="#0F172A" />
                  <text
                    x="110"
                    y="24"
                    fontSize="10"
                    fontWeight="700"
                    fill="#DBEAFE"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    ARDUINO MEGA 2560
                  </text>
                  <text
                    x="110"
                    y="40"
                    fontSize="8.5"
                    fill="#BFDBFE"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {streetLampsOn ? 'LAMPS:ON' : 'LAMPS:OFF'} · {trafficLightState}
                  </text>
                </g>
              </svg>
            </div>

            {/* Subsystem Summary Strip below Canvas */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-t border-slate-200 bg-white">
              <div className="p-3.5">
                <p className="text-xs text-slate-500">Soil Moisture</p>
                <p className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {moisture}% ({isSoilDry ? 'DRY' : 'WET'})
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-slate-500">Solar Generation</p>
                <p className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {solarWatts.toFixed(1)} W · Bat {solarBatteryPct}%
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-slate-500">LDR Light Level</p>
                <p className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {ambientLux} lux ({isNight ? 'Night' : 'Day'})
                </p>
              </div>
              <div className="p-3.5">
                <p className="text-xs text-slate-500">Crosswalk Range</p>
                <p className="mt-0.5 text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {obstacleCm} cm ({obstacleDetected ? 'Blocked' : 'Clear'})
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT ZONE: Live 16x2 LCD & Sensor Control Deck */}
          <div className="xl:col-span-4 bg-white rounded-xl border border-slate-200 p-5 space-y-6">
            {/* Live 16x2 Character LCD Display (Arduino Uno) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Arduino Uno 16×2 LCD Output
                </span>
                <button
                  type="button"
                  onClick={resetDefaults}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                <div className="rounded bg-[#84CC16] border-2 border-[#3F6212] px-3.5 py-2.5 font-mono text-[#052E16] tracking-wider shadow-inner">
                  <div className="text-sm sm:text-base font-bold leading-snug whitespace-pre tabular-nums">
                    {lcdLine1}
                  </div>
                  <div className="text-sm sm:text-base font-bold leading-snug whitespace-pre tabular-nums mt-0.5">
                    {lcdLine2}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-5">
              {/* Control 1: Hygroscopic Soil Moisture Sensor */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <label
                    htmlFor="slider-moisture"
                    className="font-semibold text-slate-800 flex items-center gap-1.5"
                  >
                    <Droplets className="w-4 h-4 text-sky-600" />
                    <span>Hygroscopic Soil Moisture</span>
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {moisture}% · {isSoilDry ? 'DRY' : 'WET'}
                  </span>
                </div>
                <input
                  id="slider-moisture"
                  type="range"
                  min={0}
                  max={100}
                  value={moisture}
                  onChange={(e) => {
                    setActivePreset('');
                    setMoisture(Number(e.target.value));
                  }}
                  className="w-full sim-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>0% (Dry — Pump ON)</span>
                  <span>Threshold: 45%</span>
                  <span>100% (Wet — Pump OFF)</span>
                </div>
              </div>

              {/* Control 2: Temperature Sensor */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <label
                    htmlFor="slider-temp"
                    className="font-semibold text-slate-800 flex items-center gap-1.5"
                  >
                    <Thermometer className="w-4 h-4 text-amber-600" />
                    <span>Field Temperature</span>
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {temperature.toFixed(1)} °C
                  </span>
                </div>
                <input
                  id="slider-temp"
                  type="range"
                  min={15}
                  max={42}
                  step={0.5}
                  value={temperature}
                  onChange={(e) => {
                    setActivePreset('');
                    setTemperature(Number(e.target.value));
                  }}
                  className="w-full sim-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>15.0 °C</span>
                  <span>Shown on 16×2 LCD</span>
                  <span>42.0 °C</span>
                </div>
              </div>

              {/* Control 3: LDR Ambient Light Sensor (Day / Night) */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <label
                    htmlFor="slider-ldr"
                    className="font-semibold text-slate-800 flex items-center gap-1.5"
                  >
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Ambient Light (LDR Sensor)</span>
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {ambientLux} lux · {isNight ? 'Night' : 'Day'}
                  </span>
                </div>
                <input
                  id="slider-ldr"
                  type="range"
                  min={20}
                  max={1000}
                  step={10}
                  value={ambientLux}
                  onChange={(e) => {
                    setActivePreset('');
                    setAmbientLux(Number(e.target.value));
                  }}
                  className="w-full sim-slider"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>Night (Lamps ON)</span>
                  <span>Threshold: 350 lux</span>
                  <span>Day (Lamps OFF)</span>
                </div>
              </div>

              {/* Control 4: Ultrasonic Crosswalk Sensor (HC-SR04) */}
              <div>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <label
                    htmlFor="slider-ultrasonic"
                    className="font-semibold text-slate-800 flex items-center gap-1.5"
                  >
                    <Waves className="w-4 h-4 text-indigo-600" />
                    <span>Crosswalk Ultrasonic Distance</span>
                  </label>
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {obstacleCm} cm · {obstacleDetected ? 'Obstacle' : 'Clear'}
                  </span>
                </div>
                <input
                  id="slider-ultrasonic"
                  type="range"
                  min={5}
                  max={80}
                  value={obstacleCm}
                  onChange={(e) => {
                    setActivePreset('');
                    setObstacleCm(Number(e.target.value));
                  }}
                  className="w-full sim-slider"
                />
                <div className="flex items-center justify-between gap-3 mt-2.5">
                  <span className="text-[11px] text-slate-500">
                    ≤ 30 cm turns signal RED
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreset('');
                      setObstacleCm(obstacleDetected ? 68 : 14);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      obstacleDetected
                        ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                        : 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>
                      {obstacleDetected ? 'Clear Crosswalk' : 'Place Pedestrian'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Active Actuator Summary (Dual-coded icon + text) */}
            <div className="border-t border-slate-200 pt-4 grid grid-cols-1 gap-2 text-xs">
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Irrigation Water Pump</span>
                <span
                  className={`font-semibold font-mono ${
                    pumpOn ? 'text-sky-700' : 'text-emerald-700'
                  }`}
                >
                  {pumpOn ? '● RUNNING (Soil Dry)' : '○ STOPPED (Soil Wet)'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Boulevard Street Lamps</span>
                <span
                  className={`font-semibold font-mono ${
                    streetLampsOn ? 'text-amber-600' : 'text-slate-600'
                  }`}
                >
                  {streetLampsOn ? '● ON (Night Detected)' : '○ OFF (Daylight)'}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-600">Crosswalk Traffic Signal</span>
                <span
                  className={`font-semibold font-mono ${
                    trafficLightState === 'RED'
                      ? 'text-red-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {trafficLightState === 'RED'
                    ? '■ RED — Vehicles Stopped'
                    : '▲ GREEN — Vehicles Moving'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
