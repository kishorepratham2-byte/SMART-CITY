import { ArchitectureSection } from './components/ArchitectureSection';
import { ArduinoCodeSection } from './components/ArduinoCodeSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InteractiveSimulator } from './components/InteractiveSimulator';
import { Navbar } from './components/Navbar';

export default function App() {
  const handleJumpToSimulator = () => {
    const el = document.getElementById('simulator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar onJumpToSimulator={handleJumpToSimulator} />
      <main className="flex-1">
        <HeroSection onJumpToSimulator={handleJumpToSimulator} />
        <InteractiveSimulator />
        <ArchitectureSection />
        <ArduinoCodeSection />
      </main>
      <Footer />
    </div>
  );
}
