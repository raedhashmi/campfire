"use client";

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { UserPlus, Loader2 } from "lucide-react";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, username, password })
    });

    if (res.ok) {
      window.location.href = "/dashboard";
    } else {
      const err = await res.json();
      alert(err.error || "Signup failed");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center relative overflow-hidden">
      {/* Corner Glows for Signup */}
      <div className="absolute -bottom-24 -left-24 w-100 h-100 bg-[#c25802] opacity-[0.08] blur-[100px] rounded-full"></div>
      
      <div className="z-10 w-full max-w-md p-8 bg-zinc-900/40 backdrop-blur-2xl border border-[#c2580220] rounded-3xl shadow-2xl">
        <div className="flex flex-col items-center mb-10">
          <Image src="/favicon.ico" alt="Logo" width={64} height={64} className="mb-4 drop-shadow-[0_0_10px_rgba(194,88,2,0.3)]" />
          <h1 className="text-3xl font-black tracking-tight">Create Account</h1>
          <p className="text-zinc-500 mt-2 font-medium">Start your own campfire today.</p>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <input 
            required
            className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-[#c25802] rounded-2xl px-5 py-4 text-white outline-none transition-all placeholder:text-zinc-600" 
            placeholder="What should we call you?" 
            value={username} 
            onChange={e => setUsername(e.target.value)} 
          />
          <input 
            required
            type="email"
            className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-[#c25802] rounded-2xl px-5 py-4 text-white outline-none transition-all placeholder:text-zinc-600" 
            placeholder="Email Address" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
          />
          <input 
            required
            type="password"
            className="w-full bg-zinc-950/60 border border-zinc-800 focus:border-[#c25802] rounded-2xl px-5 py-4 text-white outline-none transition-all placeholder:text-zinc-600" 
            placeholder="Create a Password" 
            value={password} 
            onChange={e => setPassword(e.target.value)} 
          />

          <button 
            disabled={loading}
            className="mt-2 flex items-center justify-center gap-3 bg-[#c25802] hover:bg-[#eb7304] disabled:opacity-50 text-white font-bold py-4 rounded-2xl transition-all active:scale-95 shadow-lg shadow-[#c2580230]"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : <><UserPlus size={20} /> Light the Fire</>}
          </button>
        </form>

        <p className="mt-8 text-center text-zinc-500 text-sm">
          Already have a chair? <Link href="/login" className="text-[#eb7304] hover:text-[#ff8c21] transition-colors font-bold">Login here</Link>
        </p>
      </div>
    </div>
  );
}
