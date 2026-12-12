import { BellRing, CircleCheck, MessagesSquare, Send, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from '../../components/layout/Logo';

const previewCards = [
  {
    company: 'Northwind Labs',
    role: 'Senior Frontend Engineer',
    icon: CircleCheck,
    label: 'Offer',
    color: 'bg-emerald-400',
    delay: 0.2,
    pos: 'left-[8%] top-[14%]',
  },
  {
    company: 'Lumen Analytics',
    role: 'Full Stack Developer',
    icon: MessagesSquare,
    label: 'Interview',
    color: 'bg-amber-400',
    delay: 0.35,
    pos: 'right-[6%] top-[32%]',
  },
  {
    company: 'Meridian Cloud',
    role: 'Node.js Developer',
    icon: Send,
    label: 'Applied',
    color: 'bg-indigo-300',
    delay: 0.5,
    pos: 'left-[12%] top-[50%]',
  },
];

function Showcase() {
  return (
    <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-600 via-brand-600 to-purple-700 lg:block">
      <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="absolute -left-20 top-1/3 size-96 rounded-full bg-fuchsia-400/30 blur-3xl" />
      <div className="absolute -right-10 bottom-0 size-80 rounded-full bg-sky-400/30 blur-3xl" />

      {previewCards.map((c, i) => (
        <motion.div
          key={c.company}
          className={`absolute ${c.pos} w-72`}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: c.delay, type: 'spring', bounce: 0.3 }}
        >
          <div
            className="animate-float rounded-2xl border border-white/20 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-xl"
            style={{ animationDelay: `${i * 1.2}s` }}
          >
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-white/20 text-sm font-semibold">
                {c.company
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{c.role}</div>
                <div className="text-xs text-white/70">{c.company}</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs font-medium">
                <span className={`size-1.5 rounded-full ${c.color}`} />
                {c.label}
              </span>
              <c.icon className="size-4 text-white/70" />
            </div>
          </div>
        </motion.div>
      ))}

      <motion.div
        className="absolute right-[10%] top-[58%] w-56 rounded-2xl border border-white/20 bg-white/10 p-4 text-white shadow-2xl backdrop-blur-xl"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, type: 'spring', bounce: 0.3 }}
      >
        <div className="flex items-center gap-2 text-xs text-white/70">
          <TrendingUp className="size-3.5" /> Interview rate
        </div>
        <div className="mt-1 text-3xl font-semibold">40.9%</div>
        <div className="mt-3 flex h-10 items-end gap-1">
          {[30, 45, 35, 60, 50, 75, 65, 90].map((h, i) => (
            <motion.div
              key={i}
              className="flex-1 rounded-t bg-white/50"
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ delay: 0.8 + i * 0.05 }}
            />
          ))}
        </div>
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 p-10 text-white">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
          <BellRing className="size-3.5" /> Never miss a follow-up again
        </div>
        <h2 className="max-w-md text-2xl font-semibold leading-tight tracking-tight">
          Your job search, organised from wishlist to offer.
        </h2>
      </div>
    </div>
  );
}

export function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-12">
          <motion.div
            className="w-full max-w-sm"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
            {footer && <p className="mt-8 text-center text-sm text-muted">{footer}</p>}
          </motion.div>
        </div>
        <p className="text-xs text-zinc-400">© {new Date().getFullYear()} HireTrack. Built with the MERN stack.</p>
      </div>
      <Showcase />
    </div>
  );
}
