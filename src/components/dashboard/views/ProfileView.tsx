'use client';

import React from 'react';
import {
  ProfileHeroCard,
  ProfilePreferencesCard,
  ProfileStatsCard,
  ProfileSecurityCard,
  ProfileEmailDigestCard,
  ProfilePodCard,
} from '../profile';

interface ProfileViewProps {
  currentUser: { email?: string; name?: string; role?: string } | null;
  totalJobs: number;
  metrics: {
    totalJobs: number;
    appliedCount: number;
    appliedLabel: string;
    interviewingCount: number;
    offerCount: number;
    responseRate: number;
  };
  onExportCSV: () => void;
  onOpenInviteModal?: () => void;
}

export function ProfileView({
  currentUser,
  totalJobs,
  metrics,
  onExportCSV,
  onOpenInviteModal,
}: ProfileViewProps) {
  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      <header>
        <p className="text-xs font-medium tracking-widest uppercase text-(--accent-primary)">
          Your workspace
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-(--text-primary)">
          Profile & preferences
        </h1>
        <p className="mt-2 text-sm text-(--text-secondary)">
          Manage your account, career goals, and how you stay connected.
        </p>
      </header>
      <ProfileHeroCard currentUser={currentUser} totalJobs={totalJobs} />

      <ProfileStatsCard metrics={metrics} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProfilePreferencesCard />
        <ProfileEmailDigestCard userEmail={currentUser?.email} />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <ProfilePodCard onOpenInviteModal={onOpenInviteModal} />
        <ProfileSecurityCard currentUser={currentUser} onExportCSV={onExportCSV} />
      </div>
    </div>
  );
}
