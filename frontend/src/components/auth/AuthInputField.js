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
        className="text-xs font-semibold uppercase tracking-wide text-[#6b778c] dark:text-[#8b949e]"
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
        className="w-full rounded-[3px] border border-[#dfe1e6] bg-[#fafbfc] px-2.5 py-2 text-sm text-[#172b4d] placeholder:text-[#6b778c] outline-none transition focus:border-[#0052cc] focus:bg-white focus:ring-2 focus:ring-[#deebff] dark:border-[#30363d] dark:bg-[#0d1117] dark:text-[#e6edf3] dark:placeholder:text-[#8b949e] dark:focus:border-[#4c9aff] dark:focus:bg-[#161b22] dark:focus:ring-[#1c2a4a]"
      />
      {help && (
        <p id={helpId} className="text-xs text-[#6b778c] dark:text-[#8b949e]">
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
