export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !apikey) return Response.json({ google: false }, { status: 503 });
  try {
    const res = await fetch(url + "/auth/v1/settings", {
      headers: { apikey },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw Error();
    return Response.json({ google: (await res.json()).external?.google === true });
  } catch {
    return Response.json({ google: false }, { status: 503 });
  }
}
