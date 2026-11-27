import React, { Suspense } from 'react';
import { MainAppShell } from '@/features/home';

export default function Page() {
  return (
    <Suspense fallback={<div className="h-screen w-screen bg-[#f4f7f9]" />}>
      <MainAppShell />
    </Suspense>
  );
}
