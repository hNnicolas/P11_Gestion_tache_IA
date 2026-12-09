export default function Loading() {
  return (
    <div role="status" className="flex justify-center py-20">
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-(--color-principal)"
      />
      <span className="sr-only">Chargement…</span>
    </div>
  );
}
