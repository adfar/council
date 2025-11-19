import ConfigPanel from '@/components/panels/ConfigPanel';
import ArenaPanel from '@/components/panels/ArenaPanel';
import PolishPanel from '@/components/panels/PolishPanel';

export default function Home() {
    return (
        <main className="flex h-screen w-screen overflow-hidden">
            {/* Left Panel: Configuration */}
            <aside className="w-80 flex-shrink-0 border-r border-white/5 bg-black/20 hidden md:block">
                <ConfigPanel />
            </aside>

            {/* Center Panel: The Arena */}
            <section className="flex-1 min-w-0 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-purple-500/5 pointer-events-none" />
                <ArenaPanel />
            </section>

            {/* Right Panel: Final Polish */}
            <aside className="w-96 flex-shrink-0 hidden xl:block">
                <PolishPanel />
            </aside>
        </main>
    );
}
