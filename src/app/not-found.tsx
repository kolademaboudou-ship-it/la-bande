import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-32 text-center">
      <h1 className="font-heading font-black text-6xl md:text-8xl uppercase">404</h1>
      <p className="mt-4 mb-8 text-muted text-lg">
        Cette page n&apos;existe pas. Mais nos vidéos, oui.
      </p>
      <Link
        href="/"
        className="inline-flex items-center px-7 py-4 rounded-full bg-lime text-dark font-bold text-lg no-underline hover:opacity-85"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
