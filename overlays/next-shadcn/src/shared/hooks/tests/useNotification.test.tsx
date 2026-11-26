import { toast } from 'sonner';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useNotification } from '../useNotification';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
    info: vi.fn(),
  },
}));

describe('useNotification', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns exactly success, error, warning and info', () => {
    expect(Object.keys(useNotification()).sort()).toEqual([
      'error',
      'info',
      'success',
      'warning',
    ]);
  });

  it('returns the same object on every call', () => {
    expect(useNotification()).toBe(useNotification());
  });

  it.each(['success', 'error', 'warning', 'info'] as const)(
    'maps %s to toast.%s',
    (method) => {
      useNotification()[method]('hello');
      expect(toast[method]).toHaveBeenCalledTimes(1);
      expect(toast[method]).toHaveBeenCalledWith('hello');
      for (const other of ['success', 'error', 'warning', 'info'] as const) {
        if (other !== method) expect(toast[other]).not.toHaveBeenCalled();
      }
    },
  );
});
