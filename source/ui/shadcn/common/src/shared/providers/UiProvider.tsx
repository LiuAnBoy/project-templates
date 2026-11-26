'use client';

import type { PropsWithChildren } from 'react';

import { Toaster } from '@/shared/components/ui/sonner';
import {
  TOAST_MAX_VISIBLE,
  TOAST_PLACEMENT,
  TOAST_TIMEOUT_MS,
} from '@/shared/styles/theme';

/**
 * Provide shadcn/ui to the tree. Its components need no context provider, so
 * this only mounts the toast host once, beside the application.
 *
 * @param props.children The application tree.
 */
export function UiProvider({ children }: PropsWithChildren) {
  return (
    <>
      {children}
      <Toaster
        position={TOAST_PLACEMENT}
        visibleToasts={TOAST_MAX_VISIBLE}
        duration={TOAST_TIMEOUT_MS}
      />
    </>
  );
}
