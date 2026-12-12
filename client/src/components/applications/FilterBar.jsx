import { Search, X } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Input } from '../ui/Field';

/** Toggleable chip group used for multi-select filters. */
export function ChipGroup({ label, options, value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <div
      className="flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-zinc-200 dark:bg-white/[0.04] dark:ring-white/10"
      role="group"
      aria-label={label}
    >
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => toggle(o.value)}
          aria-pressed={value.includes(o.value)}
          className={cn(
            'rounded-lg px-2.5 py-1 text-xs font-medium transition',
            value.includes(o.value)
              ? 'bg-zinc-900 text-white shadow-sm dark:bg-white dark:text-zinc-900'
              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder = 'Search company, role, location or tag…', className }) {
  return (
    <div className={cn('relative w-full sm:w-80', className)}>
      <Input
        icon={Search}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label="Search applications"
        className="pr-8"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-700"
          aria-label="Clear search"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
