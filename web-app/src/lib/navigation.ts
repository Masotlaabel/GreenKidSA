// Keep corporate Home separate from the operational app's own overview route.
export const CORPORATE_HOME_URL = "https://greenkidsa.com";

// Client is the display label for the app's existing `user` account role.
// Sorter navigation opens existing tools; it grants no additional API access.
export function getDashboardPath(role?: string) {
  if (role === 'admin' || role === 'dispatcher') return '/admin';
  if (role === 'driver') return '/driver';
  if (role === 'sorter') return '/sorter';
  return '/dashboard';
}

export function getWorkspaceLabel(role?: string) {
  if (role === 'admin') return 'Admin Dashboard';
  if (role === 'dispatcher') return 'Dispatch Dashboard';
  if (role === 'driver') return 'Driver Dashboard';
  if (role === 'sorter') return 'Sorter Dashboard';
  return 'Client Dashboard';
}

export function openSignIn() {
  window.dispatchEvent(new CustomEvent('greenkidsa:open-auth', { detail: { mode: 'login' } }));
}
