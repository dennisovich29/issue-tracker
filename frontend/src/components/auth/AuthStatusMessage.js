export default function AuthStatusMessage({ message }) {
  if (!message) return null;

  return (
    <p
      role="alert"
      className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
    >
      {message}
    </p>
  );
}
