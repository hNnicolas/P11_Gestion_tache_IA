export default function FormError({
  message,
  id,
}: {
  message: string | null;
  id?: string;
}) {
  return (
    <p id={id} role="alert" className="text-sm whitespace-pre-line text-red-700 empty:hidden">
      {message}
    </p>
  );
}
