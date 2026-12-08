import { siteConfig } from '../config/site';

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D7E2EA]/15 bg-[#0C0C0C] px-6 py-6 text-xs uppercase tracking-widest text-[#D7E2EA]/60 sm:text-sm md:px-10">
      <p>
        © {new Date().getFullYear()} {siteConfig.name}
      </p>
      <a href="#home" className="transition-opacity duration-200 hover:opacity-70">
        Back to top
      </a>
    </footer>
  );
}
