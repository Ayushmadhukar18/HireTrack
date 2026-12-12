import { Link } from 'react-router';
import { buttonClass } from '../components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <p className="bg-gradient-to-br from-brand-500 to-purple-500 bg-clip-text text-7xl font-bold text-transparent">
        404
      </p>
      <h1 className="mt-4 text-xl font-semibold">This page went to another interview</h1>
      <p className="mt-2 text-sm text-muted">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className={buttonClass({ className: 'mt-6' })}>
        Back to dashboard
      </Link>
    </div>
  );
}
