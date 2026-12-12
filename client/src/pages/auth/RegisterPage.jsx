import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Lock, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/cn';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';

const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'Contains a letter', test: (v) => /[A-Za-z]/.test(v) },
  { label: 'Contains a number', test: (v) => /\d/.test(v) },
];

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.email('Enter a valid email address'),
  password: z
    .string()
    .max(72, 'At most 72 characters')
    .refine((v) => PASSWORD_RULES.every((r) => r.test(v)), 'Password does not meet the requirements'),
});

export default function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', password: '' } });
  const password = useWatch({ control, name: 'password' });

  const onSubmit = async (values) => {
    setFormError('');
    try {
      await signUp(values);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err.status === 409) setError('email', { message: err.message });
      else if (err.details?.length) err.details.forEach((d) => d.field && setError(d.field, { message: d.message }));
      else setFormError(err.message);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start organising your job search in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300"
          >
            {formError}
          </div>
        )}
        <Field label="Full name" error={errors.name?.message}>
          {(p) => <Input {...p} {...register('name')} icon={UserRound} autoComplete="name" placeholder="Alex Morgan" />}
        </Field>
        <Field label="Email" error={errors.email?.message}>
          {(p) => (
            <Input
              {...p}
              {...register('email')}
              type="email"
              icon={Mail}
              autoComplete="email"
              placeholder="you@example.com"
            />
          )}
        </Field>
        <Field label="Password" error={errors.password?.message}>
          {(p) => (
            <PasswordInput
              {...p}
              {...register('password')}
              icon={Lock}
              autoComplete="new-password"
              placeholder="Create a password"
            />
          )}
        </Field>
        <ul className="grid gap-1.5 text-xs" aria-label="Password requirements">
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(password ?? '');
            return (
              <li
                key={rule.label}
                className={cn(
                  'flex items-center gap-2 transition-colors',
                  ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400',
                )}
              >
                <span
                  className={cn(
                    'flex size-4 items-center justify-center rounded-full',
                    ok ? 'bg-emerald-500 text-white' : 'bg-zinc-200 dark:bg-white/10',
                  )}
                >
                  {ok && <Check className="size-2.5" strokeWidth={3} />}
                </span>
                {rule.label}
              </li>
            );
          })}
        </ul>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
