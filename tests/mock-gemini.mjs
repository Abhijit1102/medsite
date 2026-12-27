// Test helper: fakes the Gemini streaming endpoint. MOCK_GEMINI=ok | fail
const real = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (!String(url).includes("generativelanguage.googleapis.com")) return real(url, init);
  if (process.env.MOCK_GEMINI === "fail") return new Response("boom", { status: 500 });
  const sent = String(init.body);
  const leaked = /98765 43210|someone@test\.com/.test(sent);
  const enc = new TextEncoder();
  return new Response(new ReadableStream({ start(c) {
    for (const t of ["Mocked ", "streamed ", leaked ? "LEAKED" : "clean"]) {
      const line = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\r\n\r\n`;
      c.enqueue(enc.encode(line.slice(0, 11))); c.enqueue(enc.encode(line.slice(11)));
    }
    c.close();
  } }));
};
