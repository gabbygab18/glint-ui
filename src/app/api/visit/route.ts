import { supabaseAdmin } from "@/lib/supabase-admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SiteStats = { visitors: number; views: number; today: number; online: number };

// Public totals for the footer counter. Cached at the edge for 30 seconds, so reads
// scale with the CDN, not the database. Null when Supabase isn't configured.
export async function GET() {
  if (!supabaseAdmin) return Response.json(null);

  const { data, error } = await supabaseAdmin.rpc("get_site_stats").single();
  if (error) {
    console.error("get_site_stats failed", error);
    return Response.json(null, { status: 502 });
  }

  const row = data as Record<keyof SiteStats, number | string>;
  const stats: SiteStats = {
    visitors: Number(row.visitors),
    views: Number(row.views),
    today: Number(row.today),
    online: Number(row.online),
  };
  return Response.json(stats, {
    headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300" },
  });
}

// One page view from an anonymous visitor id (a random UUID kept in the browser).
// ponytail: no rate limiting, like /api/stats; the counter is a vanity metric. Add a Vercel WAF
// rate rule on /api/visit if someone starts inflating it.
export async function POST(req: Request) {
  let id: unknown;
  try {
    id = JSON.parse(await req.text()).id;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (typeof id !== "string" || !UUID.test(id)) return new Response(null, { status: 400 });

  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.rpc("track_visit", { p_visitor: id });
    if (error) console.error("track_visit failed", error);
  }
  return new Response(null, { status: 204 });
}
