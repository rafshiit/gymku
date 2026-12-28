'use client';

import React from 'react';
import { GymProvider } from '@/components/GymContext';
import { GymApp } from '@/components/GymApp';

export default function Page() {
  return (
    <GymProvider>
      <GymApp />
    </GymProvider>
  );
}
