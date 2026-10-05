import { Head } from '@inertiajs/react';
import { Button } from '@heroui/react';

export default function Welcome() {
  return (
    <>
      <Head title="ForeverLife" />

      <main className="flex min-h-screen items-center justify-center">
        <Button>ForeverLife</Button>
      </main>
    </>
  );
}
