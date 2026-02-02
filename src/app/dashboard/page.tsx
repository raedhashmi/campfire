export const dynamic = "force-dynamic";

import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@lib/prisma';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { FriendSearch, ChatWindow } from '@components/Main';
import { acceptFriend, declineFriend } from "@/app/lib/actions";
import { LogOut, Copy, Settings, Check, X } from 'lucide-react';

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ chatId?: string }> }) {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session_id')?.value;
  const { chatId } = await searchParams;
  let activeChat = null;

  if (!sessionId) redirect('/login');

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { 
      user: { 
        include: { 
          memberships: { 
            include: { group: { include: { members: { include: { user: true } } } } } 
          },
          sentRequests: { 
            where: { status: 'ACCEPTED' }, // Only show accepted friends in main list
            include: { receiver: true } 
          },
          receivedRequests: { 
            include: { sender: true } // Need all to filter Pending vs Accepted
          }
        } 
      } 
    },
  });
  if (!session || !session.user) redirect('/login');

  if (chatId) {
  activeChat = await prisma.group.findUnique({
    where: { id: chatId },
    include: {
      messages: { include: { author: true }, orderBy: { createdAt: 'asc' } }
    }
  });

  // THE NEW PART: If chatId wasn't a group, check if it's a User ID for a DM
  if (!activeChat) {
    activeChat = await prisma.group.findFirst({
      where: {
        isGroup: false,
        AND: [
          { members: { some: { userId: session.user.id } } },
          { members: { some: { userId: chatId } } } 
        ]
      },
      include: {
        messages: { include: { author: true }, orderBy: { createdAt: 'asc' } }
      }
    });
  }
}

  // Real Friends (Mutual)
  const friends = [
    ...(session.user.sentRequests?.map(f => f.receiver) || []),
    ...(session.user.receivedRequests?.filter(f => f.status === 'ACCEPTED').map(f => f.sender) || [])
  ];

  // Pending Requests
  const pendingRequests = session.user.receivedRequests?.filter(f => f.status === 'PENDING') || [];

  const dmGroups = session.user.memberships
    .filter(m => !m.group.isGroup)
    .map(m => m.group);

  return (
    <div className="h-screen bg-[#09090b] text-zinc-300 flex overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-87.5 border-r border-white/5 flex flex-col bg-[#0e0e11] z-10">
        <header className="h-16 flex items-center justify-between px-4 bg-[#0e0e11] border-b border-white/5">
          <Image src="/favicon.ico" alt="Logo" width={32} height={32} />
          <form action={async () => { 'use server'; (await cookies()).delete('session_id'); redirect('/login'); }}>
            <button className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-all"><LogOut size={20} /></button>
          </form>
        </header>

        {/* SEARCH & ID SECTION */}
        <div className="p-3 space-y-2">
          <div className="bg-zinc-900/40 p-2 rounded-lg border border-white/5 flex items-center justify-between group">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">My ID: <span className="text-zinc-300">{session.user.id}</span></span>
            <Copy size={12} className="cursor-pointer hover:text-[#eb7304]" />
          </div>
          <FriendSearch />
        </div>

        <div className="flex-1 overflow-y-auto pt-2">
          
          {/* PENDING REQUESTS SECTION */}
          {pendingRequests.length > 0 && (
            <div className="mb-6 animate-in fade-in slide-in-from-top-1">
              <p className="px-4 py-2 text-[10px] font-black text-[#eb7304] uppercase tracking-[0.2em]">Pending Requests</p>
              {pendingRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between px-4 py-3 bg-[#c25802]/5 border-y border-[#c2580210]">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-zinc-200">{req.sender.name}</span>
                    <span className="text-[9px] text-zinc-500">wants to join your fire</span>
                  </div>
                  <div className="flex gap-2">
                    <form action={acceptFriend.bind(null, req.id)}>
                      <button className="p-1.5 bg-[#c25802] rounded-md hover:bg-[#eb7304] text-white transition-colors"><Check size={14} /></button>
                    </form>
                    <form action={declineFriend.bind(null, req.id)}>
                      <button className="p-1.5 bg-zinc-800 rounded-md hover:bg-red-900/50 text-zinc-400 transition-colors"><X size={14} /></button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* GROUPS SECTION */}
          <p className="px-4 py-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Groups</p>
          {session.user.memberships
            .filter(m => m.group.isGroup)
            .map((m) => (
            <Link href={`/dashboard?chatId=${m.group?.id}`} key={m.group.id} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer border-b border-white/5 group">
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/5 flex items-center justify-center text-sm font-bold text-[#c25802]">#</div>
              <div className="flex-1">
                <h3 className="text-sm font-bold text-zinc-200 group-hover:text-white">{m.group.name}</h3>
              </div>
            </Link>
          ))}

          {/* FRIENDS SECTION */}
          <p className="px-4 py-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest mt-4">Friends</p>
          {friends.length === 0 && pendingRequests.length === 0 && (
            <p className="px-4 py-10 text-center text-xs text-zinc-700 italic">No one is here yet...</p>
          )}

          {friends.map((friend) => {
            const dmGroup = dmGroups.find(g => 
              g.members.some(m => m.userId === friend.id)
            );

            return (
              <Link 
                href={`/dashboard?chatId=${dmGroup?.id || friend.id}`} 
                key={friend.id} 
                className="flex items-center gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer border-b border-white/5 group"
              >
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-sm border border-white/5 group-hover:border-[#c2580230] transition-colors">
                  {friend.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-zinc-200 group-hover:text-white">{friend.name}</h3>
                  <p className="text-[10px] text-zinc-500">Private Message</p>
                </div>
              </Link>
            );
          })}
        </div>

        {/* PROFILE FOOTER */}
        <footer className="p-4 bg-[#121216] border-t border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#c25802] flex items-center justify-center text-[10px] text-white font-bold">
            {session.user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-zinc-200 truncate">{session.user.name}</p>
            <p className="text-[9px] text-zinc-600 uppercase tracking-tighter">Verified Member</p>
          </div>
          {/* NEW SETTINGS BUTTON */}
          <Link href="/dashboard/settings" className="p-2 hover:bg-white/5 rounded-lg text-zinc-500 hover:text-white transition-all">
            <Settings size={16} />
          </Link>
        </footer>

      </aside>

      {/* MAIN CONTENT AREA */}
      {activeChat ? (
        <ChatWindow group={activeChat} myId={session.userId} />
      ) : (
        <main className="flex-1 flex flex-col items-center justify-center bg-[#09090b] relative">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-125 h-125 bg-[#c25802] opacity-[0.03] blur-[120px] rounded-full" />
          </div>
          <div className="z-10 text-center">
            <Image src="/favicon.ico" alt="Logo" width={60} height={60} className="mx-auto mb-6 opacity-20 grayscale" />
            <h2 className="text-2xl font-black text-white tracking-tight">Campfire</h2>
            <p className="text-xs text-zinc-500 mt-2 max-w-62.5 mx-auto">Pick a friend or group to start chatting.</p>
          </div>
        </main>
      )}      
    </div>
  );
}
