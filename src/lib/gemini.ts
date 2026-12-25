// Server only: imported by the API route, never by a client component.
export async function analyzePhoto(dataUrl: string) {
  const { GEMINI_API_KEY: key, GEMINI_MODEL: model } = process.env;
  if (!key || !model) throw new Error('Set GEMINI_API_KEY and GEMINI_MODEL in .env.local');
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [
        { text: 'Check this photo for water leakage, flooding or a broken pipe. Reply as JSON with keys issue, urgency (Low, Medium or High), explanation, nextSteps. Say so if no water problem is visible.' },
        { inline_data: { mime_type: 'image/jpeg', data: dataUrl.split(',')[1] } },
      ] }],
      generationConfig: { responseMimeType: 'application/json' },
    }),
  });
  if (!res.ok) throw new Error(`Gemini request failed (${res.status})`);
  const json = await res.json();
  return JSON.parse(json.candidates[0].content.parts[0].text);
}
