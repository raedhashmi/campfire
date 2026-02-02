import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";

export default async function LandingPage() {
  const session = (await cookies()).get("session_id")?.value;

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-125 h-125 bg-[#c25802] opacity-10 blur-[120px] rounded-full"></div>

      <main className="z-10 flex flex-col items-center text-center px-4">
        <Image src="/favicon.ico" alt="Campfire Logo" width={100} height={100} className="mb-6 drop-shadow-[0_0_15px_rgba(194,88,2,0.5)]" />
        
        <h1 className="text-6xl font-bold tracking-tighter mb-4">
          Gather Around the <span className="text-[#eb7304]">Campfire</span>
        </h1>
        
        <p className="text-zinc-400 text-lg max-w-lg mb-8">
          The ultimate developer studio hub. Secure, fast, and built for 
          <span className="text-white"> lrdevstudio.com</span> community.
        </p>

        <div className="flex gap-4">
          {session ? (
            <Link href="/dashboard" className="bg-[#c25802] hover:bg-[#eb7304] px-8 py-3 rounded-full font-bold transition transform hover:scale-105">
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/signup" className="bg-[#c25802] hover:bg-[#eb7304] px-8 py-3 rounded-full font-bold transition transform hover:scale-105">
                Start a Fire (Sign Up)
              </Link>
              <Link href="/login" className="border border-[#c2580280] hover:bg-[#c2580210] px-8 py-3 rounded-full font-bold transition">
                Sign In
              </Link>
            </>
          )}
        </div>
      </main>

      <footer className="absolute bottom-8 text-zinc-600 text-sm">
        © {new Date().getFullYear()} lrdevstudio.com • Built with Next.js & Resend
      </footer>
    </div>
  );
}
