import Link from "next/link";

export default function PrivateNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Projet introuvable</h1>
      <p className="mt-4 text-gray-700">
        Ce projet n&apos;existe pas ou vous n&apos;en faites pas partie.
      </p>
      <Link
        href="/projects"
        className="mt-8 inline-block rounded-[10px] bg-black px-5 py-2 text-white hover:bg-gray-800"
      >
        Retour aux projets
      </Link>
    </div>
  );
}
