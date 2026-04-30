export default function AuthInputField({
  id,
  label,
  name,
  type,
  autoComplete,
  required = false,
  placeholder,
  error,
  help,
  minLength,
  maxLength,
  pattern,
}) {
  const errorId = error ? `${id}-error` : undefined;
  const helpId = help ? `${id}-help` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wide text-[#6b778c] dark:text-zinc-400"
      >
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        placeholder={placeholder}
        minLength={minLength}
        maxLength={maxLength}
        pattern={pattern}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className="w-full rounded-[3px] border border-[#dfe1e6] bg-[#fafbfc] px-2.5 py-2 text-sm text-[#172b4d] outline-none transition focus:border-[#0052cc] focus:bg-white focus:ring-2 focus:ring-[#deebff] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:focus:border-blue-500 dark:focus:ring-blue-900"
      />
      {help && (
        <p id={helpId} className="text-xs text-[#6b778c] dark:text-zinc-400">
          {help}
        </p>
      )}
      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </div>
  );
}
