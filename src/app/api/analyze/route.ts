import { analyzePhoto } from '@/lib/gemini';
const hits = new Map<string, number[]>(); // per server instance
async function userId(req: Request): Promise<string | null> {
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!key) return process.env.NODE_ENV === 'production' ? null : 'local';
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: req.headers.get('authorization')?.slice(7) }),
  });
  return res.ok ? (await res.json()).users?.[0]?.localId ?? null : null;
}
export async function POST(req: Request) {
  try {
    const uid = await userId(req);
    if (!uid) return Response.json({ error: 'Sign in to analyze photos.' }, { status: 401 });
    const recent = (hits.get(uid) ?? []).filter((t) => Date.now() - t < 60_000);
    if (recent.length >= 5) return Response.json({ error: 'Too many requests. Wait a minute.' }, { status: 429 });
    hits.set(uid, [...recent, Date.now()]);
    const { image } = await req.json();
    if (typeof image !== 'string' || !image.startsWith('data:image/jpeg;base64,') || image.length > 2_000_000)
      return Response.json({ error: 'Attach a valid photo.' }, { status: 400 });
    return Response.json(await analyzePhoto(image));
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Analysis is unavailable right now.' }, { status: 500 });
  }
}
