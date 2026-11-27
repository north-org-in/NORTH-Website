import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';
const variants=cva('button',{variants:{variant:{default:'button-primary',outline:'button-outline',light:'button-light'}},defaultVariants:{variant:'default'}});
export function Button({asChild=false,variant,className,...props}:ComponentProps<'button'> & VariantProps<typeof variants> & {asChild?:boolean}) { const Comp=asChild?Slot:'button';return <Comp className={cn(variants({variant}),className)} {...props}/>; }
