import { Clapperboard } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AppLogo({ className }: { className?: string }) {
  return (
    <div className={cn("p-2 bg-primary rounded-lg", className)}>
      <Clapperboard className="h-5 w-5 text-primary-foreground" />
    </div>
  );
}
