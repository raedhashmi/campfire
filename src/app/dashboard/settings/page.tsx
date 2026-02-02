import { cookies } from 'next/headers';
import { prisma } from '@lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { 
  ChevronLeft, User, Shield, Bell, Flame, 
  Save, Palette, Laptop, Globe 
} from 'lucide-react';

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session_id')?.value;
  if (!sessionId) redirect('/login');

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { user: true }
  });

  if (!session) redirect('/login');

  return (
    <div className="h-screen bg-[#09090b] text-zinc-400 flex flex-col font-sans overflow-hidden border border-white/5 m-2 rounded-2xl shadow-2xl">
      
      {/* COMPACT TOP BAR */}
      <header className="h-12 border-b border-white/5 flex items-center justify-between px-4 bg-[#0c0c0e] shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-1.5 hover:bg-white/5 rounded-lg transition-colors group">
            <ChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          </Link>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Settings / <span className="text-white">Account</span></span>
        </div>
        
        <button className="bg-[#c25802] hover:bg-[#eb7304] text-white px-3 py-1 rounded-md text-[10px] font-bold transition-all active:scale-95 shadow-lg shadow-[#c2580210]">
          SAVE CHANGES
        </button>
      </header>

      <div className="flex-1 flex overflow-hidden">
        
        {/* SLIM NAVIGATION */}
        <aside className="w-56 border-r border-white/5 bg-[#09090b] p-3 hidden md:block">
          <nav className="space-y-1">
            {[
              { name: 'Profile', icon: User, active: true },
              { name: 'Security', icon: Shield },
              { name: 'Appearance', icon: Palette },
              { name: 'Notifications', icon: Bell },
              { name: 'Sessions', icon: Laptop },
              { name: 'Language', icon: Globe },
            ].map((item) => (
              <button key={item.name} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[11px] font-medium transition-all ${item.active ? 'bg-white/5 text-white border border-white/5' : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/2'}`}>
                <item.icon size={14} strokeWidth={item.active ? 2.5 : 2} />
                {item.name}
              </button>
            ))}
          </nav>
        </aside>

        {/* REFINED CONTENT AREA */}
        <main className="flex-1 overflow-y-auto bg-[#0c0c0e]/50 p-8">
          <div className="max-w-xl space-y-10">
            
            {/* 1. Account Details */}
            <section className="space-y-4">
              <h2 className="text-xs font-bold text-white tracking-tight">Account Details</h2>
              <div className="grid grid-cols-1 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-600 ml-0.5">Username</label>
                  <input 
                    defaultValue={session.user.name} 
                    className="w-full bg-zinc-950 border border-white/5 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#c2580280] transition-all text-zinc-200" 
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-600 ml-0.5">Email</label>
                  <input 
                    defaultValue={session.user.email} 
                    className="w-full bg-zinc-950 border border-white/5 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#c2580280] transition-all text-zinc-200" 
                  />
                </div>
              </div>
            </section>

            {/* 2. Audio Preferences (The Creative Toggle) */}
            <section className="space-y-4 pt-6 border-t border-white/5">
              <h2 className="text-xs font-bold text-white tracking-tight">Preferences</h2>
              <div className="flex items-center justify-between p-3 bg-white/2 border border-white/5 rounded-xl hover:bg-white/4 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-zinc-900 border border-white/10 rounded-lg flex items-center justify-center text-[#c25802]">
                    <Flame size={16} />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-zinc-200">Campfire Ambience</p>
                    <p className="text-[9px] text-zinc-500">Enable subtle fire sounds in active chats</p>
                  </div>
                </div>
                {/* Minimalist Switch */}
                <div className="w-7 h-4 bg-[#c25802] rounded-full relative">
                  <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full shadow-sm" />
                </div>
              </div>
            </section>

            {/* 3. Status Section */}
            <div className="p-4 bg-zinc-950 rounded-xl border border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#c25802] rounded-full animate-pulse" />
                <span className="text-[10px] text-zinc-500 font-medium italic">Account active since {new Date(session.user.createdAt).toLocaleDateString()}</span>
              </div>
              <button className="text-[9px] font-black uppercase tracking-widest text-zinc-700 hover:text-red-900 transition-colors">Terminate Session</button>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
