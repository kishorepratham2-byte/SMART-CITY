export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
        <div>
          <span className="font-semibold text-slate-800">
            Ramakrishna Mission Vidyapith, Deoghar-814112
          </span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>
            Biennial Educational Exhibition
          </span>
        </div>

        <div className="flex items-center gap-5">
          <a href="#overview" className="hover:text-slate-900 transition-colors">
            Overview
          </a>
          <a href="#simulator" className="hover:text-slate-900 transition-colors">
            Live Simulator
          </a>
          <a
            href="#architecture"
            className="hover:text-slate-900 transition-colors"
          >
            Hardware
          </a>
          <a
            href="#source-code"
            className="hover:text-slate-900 transition-colors"
          >
            Arduino Code
          </a>
        </div>
      </div>
    </footer>
  );
}
