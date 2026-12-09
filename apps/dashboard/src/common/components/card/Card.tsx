import type * as React from 'react'

import { cn } from '@/common/lib/cn'

/** White panel with the dashboard's border and radius. */
export const Card = ({
  className,
  children,
  ...rest
}: React.ComponentProps<'section'>) => (
  <section
    className={cn(
      'border-line rounded-[14px] border bg-white px-4 py-3.5',
      className,
    )}
    {...rest}
  >
    {children}
  </section>
)
