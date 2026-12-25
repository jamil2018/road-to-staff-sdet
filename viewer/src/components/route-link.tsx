import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';

export function RouteButton({ route, children, variant = 'outline', size = 'sm' }: { route: string; children: ReactNode; variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link'; size?: 'sm' | 'default' }) {
  return <Button asChild variant={variant} size={size}><a href={`#${route}`}>{children}</a></Button>;
}
