import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-semibold">Page introuvable</h1>
      <p className="mt-4 text-gray-700">
        Cette page n&apos;existe pas ou vous n&apos;y avez pas accès.
      </p>
      <Link
        href="/dashboard"
        className="mt-8 rounded-[10px] bg-black px-5 py-2 text-white hover:bg-gray-800"
      >
        Retour au tableau de bord
      </Link>
    </main>
  );
}
