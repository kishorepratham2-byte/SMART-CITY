import { useState } from 'react';
import { SUBSYSTEM_SPECS, type SubsystemSpec } from '../data/exhibitionData';
import { ExhibitionImage } from './ExhibitionImage';

export function ArchitectureSection() {
  const [activeTab, setActiveTab] = useState<SubsystemSpec['id']>('uno');

  const currentSpec =
    SUBSYSTEM_SPECS.find((item) => item.id === activeTab) ?? SUBSYSTEM_SPECS[0];

  return (
    <section id="architecture" className="py-12 lg:py-16 border-b border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              System Architecture
              <span aria-hidden="true" className="mx-2">·</span>
              Hardware &amp; Pinout Mapping
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              How Each Microcontroller Runs the Model
            </h2>
          </div>

          {/* Interactive Subsystem Selector Tabs */}
          <div
            role="tablist"
            aria-label="Exhibition Hardware Subsystems"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start lg:self-auto"
          >
            {SUBSYSTEM_SPECS.map((spec) => {
              const selected = spec.id === activeTab;
              return (
                <button
                  key={spec.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(spec.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {spec.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Subsystem Detail View */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Hardware Photo + Automated Logic Rules */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
              <ExhibitionImage
                src={currentSpec.imagePath}
                alt={currentSpec.imageAlt}
                className="w-full h-full object-cover"
                fallbackTitle={currentSpec.title}
              />
            </div>

            <div className="border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Automated Control Logic
              </h3>
              <dl className="space-y-3">
                {currentSpec.logicRules.map((rule, index) => (
                  <div
                    key={index}
                    className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-xs font-mono font-semibold text-slate-700">
                      IF: {rule.condition}
                    </dt>
                    <dd className="mt-1 text-sm text-slate-600">
                      {rule.action}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Right: Summary & Pinout Table */}
          <div className="lg:col-span-7 flex flex-col">
            <div className="mb-6">
              <p className="text-xs font-mono text-emerald-700 font-semibold">
                {currentSpec.controller}
              </p>
              <h3 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
                {currentSpec.title}
              </h3>
              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                {currentSpec.summary}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-4">Module / Component</th>
                      <th className="py-3 px-4">Signal</th>
                      <th className="py-3 px-4">Pin</th>
                      <th className="py-3 px-4">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {currentSpec.pins.map((pin) => (
                      <tr key={pin.component} className="align-top">
                        <td className="py-3.5 px-4 font-medium text-slate-900">
                          <div>{pin.component}</div>
                          <div className="text-xs text-slate-500 font-normal mt-0.5">
                            {pin.notes}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                          {pin.signal}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900 whitespace-nowrap tabular-nums">
                          {pin.boardPin}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                          {pin.direction}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
