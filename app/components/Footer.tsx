import { APP_NAME } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-600">
      © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
    </footer>
  );
}
