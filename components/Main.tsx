"use client";

import * as LucideIcons from 'lucide-react';
import { useState, useEffect, useRef } from "react";
import { Search, Loader2, UserPlus, Check, Send, Hash, Smile } from "lucide-react";
import { searchUsersAction, addFriendAction, sendMessage } from "@/app/lib/actions";

export function FriendSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (query.length >= 2) {
        setLoading(true);
        const data = await searchUsersAction(query);
        setResults(data);
        setIsOpen(true);
        setLoading(false);
      } else {
        setResults([]);
        setIsOpen(false);
      }
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleAdd = async (id: string) => {
    setAddingId(id);
    const res = await addFriendAction(id);
    if (res.success) {
      setTimeout(() => {
        setAddingId(null);
        setQuery("");
        setIsOpen(false);
      }, 1000);
    } else {
      alert(res.error);
      setAddingId(null);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative group">
        {loading ? (
          <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 text-[#c25802] animate-spin" size={14} />
        ) : (
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-[#c25802]" size={14} />
        )}
        <input 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-[#16161a] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs outline-none focus:ring-1 ring-[#c2580250] transition-all text-zinc-200" 
          placeholder="Add by Name, Email or ID..." 
        />
      </div>

      {isOpen && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full mt-2 bg-[#0e0e11] border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden py-1">
          {results.map((user) => (
            <li key={user.id} className="group flex items-center justify-between px-4 py-3 hover:bg-white/3 transition-colors border-b border-white/5 last:border-0">
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-zinc-200 truncate">{user.name}</span>
                <span className="text-[10px] text-zinc-500 truncate">{user.email}</span>
              </div>
              <button 
                onClick={() => handleAdd(user.id)}
                disabled={addingId === user.id}
                className="ml-4 p-2 bg-zinc-900 rounded-lg border border-white/5 text-zinc-400 hover:text-[#eb7304] hover:border-[#c2580250] transition-all"
              >
                {addingId === user.id ? <Check size={14} className="text-green-500" /> : <UserPlus size={14} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Toast({ content, iconName }: { content: string; iconName?: keyof typeof LucideIcons }) {
  const [shouldRender, setShouldRender] = useState(true);
  const [animationState, setAnimationState] = useState<'enter' | 'idle' | 'exit'>('enter');
  const Icon = iconName ? (LucideIcons[iconName] as LucideIcons.LucideIcon) : null;
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimationState('idle'), 10); // Small delay to trigger CSS transition
    const exitTimer = setTimeout(() => setAnimationState('exit'), 2000);
    const unmountTimer = setTimeout(() => setShouldRender(false), 2500);
    return () => { clearTimeout(timer); clearTimeout(exitTimer); clearTimeout(unmountTimer); };
  }, []);


  if (!shouldRender) return null;

  return (
    <div
      className={`
        fixed bottom-5 right-5 w-fit z-50 flex items-center gap-3 px-4 py-2 bg-zinc-900/40 text-white backdrop-blur-md border border-[#c2580260] not-first:transition-all duration-300 ease-out
        rounded-2xl
        
        ${animationState === 'enter' && 'right-0 translate-x-full opacity-0'}
        ${animationState === 'idle'  && 'right-5 -translate-x opacity-100'}
        ${animationState === 'exit'  && 'right-0 translate-x-full opacity-0'}
      `}>
      {Icon && <Icon size={18} className="text-orange-400" />}
      <div className="text-[18px] tracking-tight font-medium">{content}</div>
    </div>
  );
}

export function ChatWindow({ group, myId }: { group: any, myId: string }) {
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<any[]>(group.messages);

  // 2. If the group changes (clicking a different friend), reset the messages
  useEffect(() => {
    setMessages(group.messages);
  }, [group.id]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const eventSource = new EventSource(`/api/chat/stream?groupId=${group.id}`);
 
    eventSource.onmessage = (event) => {
      const newMessage = JSON.parse(event.data);
      if (newMessage.content) {
        // This adds the live message to the list immediately
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    eventSource.onerror = () => { eventSource.close(); };
    return () => eventSource.close();
  }, [group.id]);


  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const currentText = text;
    setText(""); // Instant clear for speed
    await sendMessage(group.id, currentText);
  };

  return (
    <div className="flex flex-col w-full h-full bg-[#09090b] border-l border-white/5">

      <header className="h-14 border-b border-white/5 flex items-center px-6 bg-[#0e0e11] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-white/10 flex items-center justify-center text-[#c25802]">
            <Hash size={16} />
          </div>
          <span className="text-sm font-bold text-zinc-100">{group.name || "Direct Message"}</span>
        </div>
      </header>

      {/* MESSAGES AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.map((msg: any) => {
          const isMe = msg.authorId === myId;
          return (
            <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <span className='ml-2 text-xs'>{isMe ? '' : msg.author.name}</span>
              <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-[13px] shadow-lg transition-all ${
                isMe ?
                'bg-[#c25802] text-white rounded-tr-none border border-[#eb7304]/20' :
                'bg-zinc-900 text-zinc-200 rounded-tl-none border border-white/5'
              }`}>
                {msg.content}
              </div>
              <span suppressHydrationWarning className="text-[9px] text-zinc-600 mt-1 px-1 uppercase font-bold tracking-tighter">
                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* COMPACT INPUT */}
      <form onSubmit={handleSend} className="p-4">
        <div className="relative group mx-auto">
          <button type="button" className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
            <Smile size={18} />
          </button>
          <input value={text} onChange={(e) => setText(e.target.value)} className="w-full bg-[#16161a] border border-white/5 rounded-xl py-3 pl-12 pr-14 text-xs outline-none focus:ring-1 ring-[#c2580250] transition-all text-zinc-200" placeholder="Type your message..."/>
          <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#c25802] text-white p-2 rounded-lg hover:bg-[#eb7304] transition-all shadow-lg shadow-[#c2580220]">
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
