import ChatInterface from './components/ChatInterface';

export default function App() {
  return (
    <div className="h-screen w-full flex flex-col md:flex-row bg-stone-100">
      {/* Sidebar / Info Panel (Hidden on mobile, shown on desktop) */}
      <aside className="hidden md:flex w-80 flex-col border-r border-stone-200 bg-white p-6">
        <div className="flex-1">
          <h2 className="text-2xl font-serif italic text-stone-900 mb-4">GeoChat</h2>
          <p className="text-sm text-stone-500 leading-relaxed mb-6">
            Your personal AI guide for exploring the world. Ask about local secrets, 
            best-rated spots, or navigate your way through any city with real-time data.
          </p>
          
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">Try asking</h3>
              <ul className="text-sm text-stone-600 space-y-2">
                <li className="hover:text-emerald-600 cursor-pointer transition-colors">• "Best coffee shops in Paris"</li>
                <li className="hover:text-emerald-600 cursor-pointer transition-colors">• "Quiet parks near me"</li>
                <li className="hover:text-emerald-600 cursor-pointer transition-colors">• "Historical landmarks in London"</li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className="pt-6 border-t border-stone-100">
          <div className="flex items-center gap-3 text-xs text-stone-400">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Real-time Maps Grounding Active</span>
          </div>
        </div>
      </aside>

      {/* Main Chat Interface */}
      <main className="flex-1 h-full overflow-hidden shadow-2xl md:my-4 md:mr-4 md:rounded-3xl border border-stone-200 bg-white">
        <ChatInterface />
      </main>
    </div>
  );
}

