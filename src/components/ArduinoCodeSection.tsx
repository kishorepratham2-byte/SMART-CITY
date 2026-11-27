import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { ARDUINO_MEGA_SKETCH, ARDUINO_UNO_SKETCH } from '../data/exhibitionData';

type SketchKey = 'uno' | 'mega';

export function ArduinoCodeSection() {
  const [selectedSketch, setSelectedSketch] = useState<SketchKey>('uno');
  const [copied, setCopied] = useState(false);

  const codeContent =
    selectedSketch === 'uno' ? ARDUINO_UNO_SKETCH : ARDUINO_MEGA_SKETCH;
  const filename =
    selectedSketch === 'uno'
      ? 'smart_agriculture_uno.ino'
      : 'smart_city_mega.ino';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="source-code" className="py-12 lg:py-16 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-6">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Firmware Reference
              <span aria-hidden="true" className="mx-2">·</span>
              Arduino C++ Sketches
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Controller Source Code
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              Switch between the Arduino Uno irrigation sketch and the Arduino
              Mega street lighting &amp; ultrasonic traffic controller sketch.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg self-start md:self-auto">
            <button
              type="button"
              onClick={() => setSelectedSketch('uno')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSketch === 'uno'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Arduino Uno (.ino)
            </button>
            <button
              type="button"
              onClick={() => setSelectedSketch('mega')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSketch === 'mega'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Arduino Mega (.ino)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-950 text-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900">
            <span className="font-mono text-xs text-slate-300">{filename}</span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Sketch</span>
                </>
              )}
            </button>
          </div>

          <pre className="p-5 overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-slate-200">
            <code>{codeContent}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
