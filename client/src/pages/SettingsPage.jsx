import { zodResolver } from '@hookform/resolvers/zod';
import { Moon, Sun } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { PageHeader } from '../components/layout/AppLayout';
import { Kbd } from '../components/ui/Badges';
import { Button } from '../components/ui/Button';
import { Field, Input } from '../components/ui/Field';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../lib/cn';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  weeklyGoal: z.coerce.number().int('Whole numbers only').min(1, 'At least 1').max(100, 'At most 100'),
});

const SHORTCUTS = [
  { keys: ['⌘', 'K'], label: 'Open the command palette' },
  { keys: ['N'], label: 'New application' },
  { keys: ['Esc'], label: 'Close dialogs and panels' },
  { keys: ['Space'], label: 'Pick up / drop a focused board card' },
];

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(profileSchema), values: { name: user.name, weeklyGoal: user.weeklyGoal } });

  const onSubmit = async (values) => {
    try {
      const updated = await updateProfile(values);
      reset({ name: updated.name, weeklyGoal: updated.weeklyGoal });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description="Manage your profile and preferences." />
      <div className="space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="card p-6" noValidate>
          <h2 className="text-sm font-semibold">Profile</h2>
          <p className="mb-5 text-xs text-muted">Your weekly goal powers the progress card in the sidebar.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" error={errors.name?.message}>
              {(p) => <Input {...p} {...register('name')} />}
            </Field>
            <Field label="Email" hint="Email can't be changed">
              {(p) => <Input {...p} value={user.email} disabled className="opacity-60" />}
            </Field>
            <Field label="Weekly application goal" error={errors.weeklyGoal?.message}>
              {(p) => <Input {...p} {...register('weeklyGoal')} type="number" min={1} max={100} />}
            </Field>
          </div>
          <div className="mt-5 flex justify-end">
            <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
              Save changes
            </Button>
          </div>
        </form>

        <section className="card p-6">
          <h2 className="text-sm font-semibold">Appearance</h2>
          <p className="mb-4 text-xs text-muted">Choose how HireTrack looks on this device.</p>
          <div className="grid max-w-sm grid-cols-2 gap-3">
            {[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => theme !== opt.value && toggleTheme()}
                aria-pressed={theme === opt.value}
                className={cn(
                  'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ring-1 transition',
                  theme === opt.value
                    ? 'bg-brand-50 text-brand-700 ring-brand-500 dark:bg-brand-500/10 dark:text-brand-300'
                    : 'ring-zinc-200 hover:bg-zinc-50 dark:ring-white/10 dark:hover:bg-white/5',
                )}
              >
                <opt.icon className="size-4" /> {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="mb-4 text-sm font-semibold">Keyboard shortcuts</h2>
          <ul className="divide-y divide-zinc-100 dark:divide-white/5">
            {SHORTCUTS.map((s) => (
              <li key={s.label} className="flex items-center justify-between py-2.5 text-sm">
                <span className="text-zinc-600 dark:text-zinc-300">{s.label}</span>
                <span className="flex gap-1">
                  {s.keys.map((k) => (
                    <Kbd key={k}>{k}</Kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
