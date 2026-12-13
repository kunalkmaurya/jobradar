import {
  LayoutDashboard,
  Users,
  Globe,
  Building2,
  FileText,
  BarChart3,
  CreditCard,
  Settings2,
  User,
} from 'lucide-react';

export function getSidebarNavItems(jobCount?: number, podJobCount?: number, podFeedVisible = true) {
  return [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard, badge: jobCount },
    ...(podFeedVisible
      ? [{ id: 'pod' as const, label: 'Pod Feed', icon: Users, badge: podJobCount }]
      : []),
    { id: 'feed' as const, label: 'Explore', icon: Globe },
    { id: 'companies' as const, label: 'Companies', icon: Building2 },
    { id: 'resumes' as const, label: 'Resumes', icon: FileText },
    { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'billing' as const, label: 'Billing', icon: CreditCard },
    { id: 'settings' as const, label: 'Settings', icon: Settings2 },
    { id: 'profile' as const, label: 'Profile', icon: User },
  ];
}
