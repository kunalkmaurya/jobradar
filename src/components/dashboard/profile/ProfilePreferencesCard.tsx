'use client';

import React, { useState, useEffect } from 'react';
import { Target, Save, Check } from 'lucide-react';

export function ProfilePreferencesCard() {
  const [targetRole, setTargetRole] = useState('');
  const [locationPref, setLocationPref] = useState('');
  const [targetSalary, setTargetSalary] = useState('');
  const [techStack, setTechStack] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem('profile_preferences');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.targetRole) setTargetRole(parsed.targetRole);
          if (parsed.locationPref) setLocationPref(parsed.locationPref);
          if (parsed.targetSalary) setTargetSalary(parsed.targetSalary);
          if (parsed.techStack) setTechStack(parsed.techStack);
        }
      } catch {
        // Ignore JSON parse errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(
      'profile_preferences',
      JSON.stringify({ targetRole, locationPref, targetSalary, techStack })
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <form
      onSubmit={handleSave}
      className="border border-(--border-subtle) bg-(--bg-surface) rounded-xl p-6 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between border-b border-(--border-subtle) pb-3">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-(--accent-primary)" />
          <h3 className="text-sm font-semibold text-(--text-primary)">Career preferences</h3>
        </div>
        {savedNotice && (
          <span className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
            <Check className="w-3.5 h-3.5" /> Saved
          </span>
        )}
      </div>

      <p className="text-xs leading-relaxed text-(--text-secondary)">
        Keep your next move in focus. These preferences are saved in this browser.
      </p>
      <div className="space-y-4 text-xs">
        <div>
          <label
            htmlFor="targetRole"
            className="mb-2 block text-xs font-medium text-(--text-secondary)"
          >
            Target role
          </label>
          <input
            type="text"
            id="targetRole"
            placeholder="e.g. Frontend engineer"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            className="w-full h-10 px-3 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-sm rounded-lg focus:outline-none focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="locationPref"
              className="mb-2 block text-xs font-medium text-(--text-secondary)"
            >
              Preferred location
            </label>
            <input
              type="text"
              id="locationPref"
              placeholder="e.g. Bengaluru or remote"
              value={locationPref}
              onChange={(e) => setLocationPref(e.target.value)}
              className="w-full h-10 px-3 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-sm rounded-lg focus:outline-none focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 transition-all"
            />
          </div>
          <div>
            <label
              htmlFor="targetSalary"
              className="mb-2 block text-xs font-medium text-(--text-secondary)"
            >
              Annual salary range
            </label>
            <input
              type="text"
              id="targetSalary"
              placeholder="e.g. INR 18–24 lakh"
              value={targetSalary}
              onChange={(e) => setTargetSalary(e.target.value)}
              className="w-full h-10 px-3 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-sm rounded-lg focus:outline-none focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 transition-all"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="techStack"
            className="mb-2 block text-xs font-medium text-(--text-secondary)"
          >
            Skills & technologies
          </label>
          <input
            type="text"
            id="techStack"
            placeholder="e.g. React, TypeScript, SQL"
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            className="w-full h-10 px-3 border border-(--border-subtle) bg-(--bg-app) text-(--text-primary) text-sm rounded-lg focus:outline-none focus:border-(--border-focus) focus:ring-2 focus:ring-(--accent-primary)/20 transition-all"
          />
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          className="h-10 inline-flex items-center gap-1.5 px-4 bg-(--accent-primary) hover:bg-(--accent-primary-hover) text-(--accent-primary-text) text-xs font-semibold rounded-sm shadow-xs transition-colors cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save preferences</span>
        </button>
      </div>
    </form>
  );
}
