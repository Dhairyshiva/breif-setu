const AGENCY_PALETTES = [
  ["#0f766e", "#2563eb"],
  ["#4338ca", "#0891b2"],
  ["#0369a1", "#14b8a6"],
  ["#6d28d9", "#2563eb"],
] as const;

const FREELANCER_PALETTES = [
  ["#0284c7", "#0d9488"],
  ["#4f46e5", "#06b6d4"],
  ["#059669", "#0284c7"],
  ["#7c3aed", "#ec4899"],
] as const;

export function getInitials(name: string): string {
  const cleaned = name
    .replace(/\(.*?\)/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .trim();
  if (!cleaned) return "BS";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function generateMonogramAvatar(name: string, variant: "agency" | "freelancer" = "agency"): string {
  const initials = getInitials(name);
  const palettes = variant === "agency" ? AGENCY_PALETTES : FREELANCER_PALETTES;
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const [from, to] = palettes[hash % palettes.length];
  const radius = variant === "agency" ? "24" : "64";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs><rect width="128" height="128" rx="${radius}" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="48" font-weight="700" letter-spacing="2">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
