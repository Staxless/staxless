'use client';

import { useEffect } from 'react';
import {
  celebrationConfetti,
  markConfettiShown,
  shouldShowConfetti,
} from '@/lib/confetti-utils';

interface ConfettiTriggerProps {
  trigger?: boolean;
  onComplete?: () => void;
}

export default function ConfettiTrigger({
  trigger = true,
  onComplete,
}: ConfettiTriggerProps) {
  useEffect(() => {
    if (!trigger) {
      return;
    }

    const triggerConfetti = async () => {
      if (!shouldShowConfetti()) {
        return;
      }

      await new Promise((resolve) => setTimeout(resolve, 500));

      try {
        celebrationConfetti();

        markConfettiShown();

        onComplete?.();
      } catch {
      }
    };

    triggerConfetti();
  }, [trigger, onComplete]);

  return null;
}
