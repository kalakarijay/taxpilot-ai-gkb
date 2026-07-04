import Link from 'next/link';
import { AuthProvider } from '@/lib/auth';
import { Logo } from '@/components/marketing/logo';
import { ThemeToggle } from '@/components/ui/theme-toggle';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="mesh-bg flex min-h-screen flex-col">
        <div className="flex items-center justify-between px-6 py-5">
          <Logo />
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10">{children}</div>
        <p className="pb-6 text-center text-xs text-muted-foreground">
          By continuing you agree to our <Link href="/legal/terms" className="underline">Terms</Link> and <Link href="/legal/privacy" className="underline">Privacy Policy</Link>.
        </p>
      </div>
    </AuthProvider>
  );
}
