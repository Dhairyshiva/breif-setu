const workspaceRoutes = {
  "/agency/discover": "agency",
  "/agency/projects/new": "agency",
  "/agency/dashboard": "agency",
  "/freelancer/dashboard": "freelancer",
} as const;

export type WorkspaceRoute = keyof typeof workspaceRoutes;

export function workspaceLoginHref(route: WorkspaceRoute) {
  return "/login?next=" + encodeURIComponent(route);
}

export function requestedWorkspace(search: string): WorkspaceRoute | null {
  const next = new URLSearchParams(search).get("next");
  return next && Object.prototype.hasOwnProperty.call(workspaceRoutes, next) ? (next as WorkspaceRoute) : null;
}

export function workspaceRole(route: WorkspaceRoute) {
  return workspaceRoutes[route];
}

export function workspaceDestination(route: WorkspaceRoute | null, role: string): string {
  if (route && workspaceRole(route) === role) return route;
  return role === "agency" ? "/agency/dashboard" : "/freelancer/dashboard";
}
