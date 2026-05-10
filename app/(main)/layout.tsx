import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import type { LayoutProps } from "@/types/common";

export default function MainLayout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Ambient background blobs */}
      <div className="pointer-events-none fixed -left-[120px] -top-[160px] h-[420px] w-[420px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-teal-500 opacity-20 blur-[100px] [animation-delay:0s]" />
      <div className="pointer-events-none fixed -right-[80px] bottom-[10%] h-[340px] w-[340px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-indigo-500 opacity-20 blur-[100px] [animation-delay:2.5s]" />
      <div className="pointer-events-none fixed left-[55%] top-[40%] h-[280px] w-[280px] animate-[blobFloat_8s_ease-in-out_infinite] rounded-full bg-amber-500 opacity-10 blur-[100px] [animation-delay:5s]" />

      <Header />

      <main className="relative">{children}</main>

      <Footer />
    </div>
  );
}
