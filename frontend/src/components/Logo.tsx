import { Link } from "react-router-dom";

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2 font-heading text-lg font-extrabold tracking-tight transition-colors hover:text-[#B62960] sm:text-xl ${inverse ? "text-white" : "text-ink"}`}>
      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B8C] via-[#E44077] to-[#9258CA] text-lg text-white shadow-md transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 motion-reduce:transform-none">S</span>
      <span>Shaashini <span className="bg-gradient-to-r from-[#E44077] via-[#C04D9A] to-[#795BC7] bg-clip-text text-transparent">Enterprises</span></span>
    </Link>
  );
}
