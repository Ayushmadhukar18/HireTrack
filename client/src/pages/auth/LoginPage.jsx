import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { AuthLayout } from './AuthLayout';
import { PasswordInput } from './PasswordInput';

const schema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const DEMO_CREDENTIALS = { email: 'demo@hiretrack.dev', password: 'Demo1234' };

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    setFormError('');
    try {
      await login(values);
      navigate(location.state?.from ?? '/dashboard', { replace: true });
    } catch (err) {
      setFormError(err.message);
    }
  };

  const signInWithDemo = () => {
    setValue('email', DEMO_CREDENTIALS.email, { shouldValidate: true });
    setValue('password', DEMO_CREDENTIALS.password, { shouldValidate: true });
    handleSubmit(onSubmit)();
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue tracking your applications."
      footer={
        <>
          New to HireTrack?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {formError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-inset ring-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:ring-rose-500/20"
          >
            {formError}
          </div>
        )}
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
              autoComplete="current-password"
              placeholder="••••••••"
            />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
        <div className="relative py-2 text-center text-xs text-zinc-400 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-zinc-200 dark:before:bg-white/10">
          <span className="relative bg-zinc-50 px-3 dark:bg-zinc-950">or</span>
        </div>
        <Button variant="secondary" size="lg" className="w-full" onClick={signInWithDemo} disabled={isSubmitting}>
          <Sparkles className="size-4 text-brand-500" /> Explore with the demo account
        </Button>
        <p className="text-center text-xs text-zinc-400">
          Run <code className="rounded bg-zinc-100 px-1 dark:bg-white/10">npm run seed</code> first to create the demo
          data.
        </p>
      </form>
    </AuthLayout>
  );
}
