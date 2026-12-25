import type { ComponentProps, ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';

export function PageTitle({ children, description }: { children: ReactNode; description?: ReactNode }) {
  return (
    <header className="mb-8 space-y-2">
      <h1 className="text-3xl font-bold tracking-tight text-balance">{children}</h1>
      {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
    </header>
  );
}

export function Panel({ title, description, children, ...props }: { title?: ReactNode; description?: ReactNode } & Omit<ComponentProps<typeof Card>, 'title'>) {
  return (
    <Card {...props}>
      {title && (
        <CardHeader>
          <h2 className="text-lg font-semibold">{title}</h2>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}
