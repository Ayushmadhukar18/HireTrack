import { forwardRef, useId } from 'react';
import { cn } from '../../lib/cn';

const control =
  'w-full rounded-xl border-0 bg-white px-3 text-sm text-zinc-900 shadow-sm ring-1 ring-inset ring-zinc-200 placeholder:text-zinc-400 transition focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-white/[0.04] dark:text-zinc-100 dark:ring-white/10 dark:placeholder:text-zinc-500 dark:focus:ring-brand-400';
const invalid = 'ring-rose-400 focus:ring-rose-500 dark:ring-rose-500/60';

/** Label + control + error/hint. Pass the control as a render prop so ids are wired up. */
export function Field({ label, error, hint, className, children, required }) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
      )}
      {children({ id, 'aria-invalid': Boolean(error) || undefined, 'aria-describedby': describedBy })}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export const Input = forwardRef(function Input({ className, icon: Icon, ...props }, ref) {
  const isInvalid = props['aria-invalid'];
  if (!Icon) return <input ref={ref} className={cn(control, 'h-10', isInvalid && invalid, className)} {...props} />;
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" aria-hidden />
      <input ref={ref} className={cn(control, 'h-10 pl-9', isInvalid && invalid, className)} {...props} />
    </div>
  );
});

export const Select = forwardRef(function Select({ className, options, placeholder, ...props }, ref) {
  return (
    <select ref={ref} className={cn(control, 'h-10 pr-8', props['aria-invalid'] && invalid, className)} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(control, 'min-h-24 py-2.5', props['aria-invalid'] && invalid, className)}
      {...props}
    />
  );
});
