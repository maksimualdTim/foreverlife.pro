import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

type ActivationStatus = 'pending' | 'expired' | 'authenticated';

type ActivationResponse = {
  status: ActivationStatus;

  redirect?: string;
};

export function useRegistrationActivation(initiallyExpired: boolean) {
  const [status, setStatus] = useState<ActivationStatus>(
    initiallyExpired ? 'expired' : 'pending',
  );

  const [error, setError] = useState(false);

  useEffect(() => {
    if (status !== 'pending') {
      return;
    }

    let cancelled = false;

    const check = async () => {
      try {
        const response = await fetch('/register/activation/status', {
          credentials: 'same-origin',

          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 404) {
            return;
          }

          throw new Error();
        }

        const payload = (await response.json()) as ActivationResponse;

        if (cancelled) {
          return;
        }

        setError(false);

        if (payload.status === 'authenticated') {
          setStatus('authenticated');

          router.visit(payload.redirect ?? '/office', {
            replace: true,
          });

          return;
        }

        setStatus(payload.status);
      } catch {
        if (!cancelled) {
          setError(true);
        }
      }
    };

    void check();

    const interval = window.setInterval(() => {
      void check();
    }, 1500);

    return () => {
      cancelled = true;

      window.clearInterval(interval);
    };
  }, [status]);

  return {
    status,
    error,
  };
}
