import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="mesh-bg flex min-h-screen flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-7xl font-bold gradient-text">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">Page not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">The page you’re looking for doesn’t exist or was moved.</p>
      <Link href="/" className="mt-6"><Button>Back to home</Button></Link>
    </div>
  );
}
