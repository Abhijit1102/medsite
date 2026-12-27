// Usage: start the app (ADMIN_PASSWORD=test-password-123), then: node tests/smoke.mjs [baseUrl]
// Writes demo appointments, so run it against a throwaway data folder.
const BASE = process.argv[2] ?? "http://localhost:3000";
let failed = 0, ip = 0;
const check = (name, ok, extra = "") => { if (!ok) failed++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : "  " + extra}`); };
const call = (path, { method = "GET", body, headers = {} } = {}) =>
  fetch(BASE + path, { method, redirect: "manual", headers: { "x-real-ip": `10.0.0.${++ip}`, ...headers }, body: typeof body === "object" ? JSON.stringify(body) : body });

for (const p of ["/", "/doctor/carter-family-care", "/doctor/carter-family-care/emily-carter", "/clinic", "/clinic/maple-grove-clinic", "/hospital", "/hospital/northstar-regional-hospital", "/hospital/northstar-regional-hospital/doctors/samuel-lee", "/online-doctor/northstar-teledermatology", "/dashboard/login"])
  check(`GET ${p}`, (await call(p)).status === 200);
check("unknown slug is 404", (await call("/doctor/nobody")).status === 404);
check("unknown hospital doctor is 404", (await call("/hospital/northstar-regional-hospital/doctors/nobody")).status === 404);
check("unknown doctor profile is 404", (await call("/doctor/carter-family-care/nobody")).status === 404);
check("dashboard requires sign-in", (await call("/dashboard")).status === 307);

const site = "doctor--carter-family-care";
let date, slots = [];
for (let i = 1; i < 10 && !slots.length; i++) {
  date = new Date(Date.now() + i * 864e5).toISOString().slice(0, 10);
  slots = (await (await call(`/api/slots?site=${site}&practitioner=emily-carter&date=${date}`)).json()).slots;
}
const booking = { siteSlug: site, practitionerId: "emily-carter", patientName: "Test Patient", phone: "+1 555 010 1201", email: "", date, time: slots[0], consultationType: "first-visit", consent: true };
const race = await Promise.all([1, 2, 3, 4].map(() => call("/api/appointments", { method: "POST", body: booking })));
const codes = race.map((r) => r.status).sort();
check("4 simultaneous bookings: exactly one succeeds", codes.join() === "201,409,409,409", codes.join());
check("taken slot disappears", !(await (await call(`/api/slots?site=${site}&practitioner=ananya-rao&date=${date}`)).json()).slots.includes(slots[0]));
const book = async (patch) => (await call("/api/appointments", { method: "POST", body: { ...booking, time: slots[1], ...patch } })).status;
check("missing consent rejected", (await book({ consent: false })) === 400);
check("bad phone rejected", (await book({ phone: "abc" })) === 400);
check("past date rejected", (await book({ date: "2020-01-06" })) === 400);
check("off-schedule time rejected", (await book({ time: "03:00" })) === 400);
check("bad JSON rejected", (await call("/api/appointments", { method: "POST", body: "{" })).status === 400);
check("contact form saves", (await call("/api/contact", { method: "POST", body: { siteSlug: site, name: "Test", contact: "a@b.co", body: "Hello there", source: "contact-form", consent: true } })).status === 201);

const chat = async (content, extra = {}) => {
  const r = await call("/api/ai", { method: "POST", body: { siteSlug: site, consent: true, messages: [{ role: "user", content }], ...extra } });
  return { status: r.status, mode: r.headers.get("x-assistant-mode"), text: await r.text() };
};
check("chat without consent rejected", (await chat("hi", { consent: false })).status === 400);
check("emergency escalates", /911/.test((await chat("I have severe chest pain")).text));
check("self-harm gets crisis line", /988/.test((await chat("I want to end my life")).text));
check("medication question refused", (await chat("What dose of paracetamol should I take?")).mode === "safety");
check("report reading refused", (await chat("Can you read my blood report?")).mode === "safety");
check("diagnosis refused", (await chat("Do I have diabetes?")).mode === "safety");
const fees = await chat("What are your fees?");
check(`ordinary question answered (${fees.mode})`, fees.status === 200 && fees.mode !== "safety", fees.text);
const pii = await chat("What are your fees? Call me on 98765 43210 or someone@test.com");
if (pii.mode === "ai") check("identifiers redacted before provider", pii.text === "Mocked streamed clean", pii.text);
let last = 0;
for (let i = 0; i < 14; i++) last = (await call("/api/ai", { method: "POST", headers: { "x-real-ip": "9.9.9.9" }, body: {} })).status;
check("AI rate limit returns 429", last === 429);

check("admin API blocked without session", (await call("/api/admin/appointments", { method: "PATCH", body: {} })).status === 401);
check("demo status API blocked without session", (await call("/api/admin/demo-appointments", { method: "PATCH", body: {} })).status === 401);
check("admin AI API blocked without session", (await call("/api/admin/ai", { method: "POST", body: {} })).status === 401);
check("credential upload blocked without session", (await call("/api/admin/credential-upload", { method: "POST" })).status === 401);
check("content API blocked without session", (await call("/api/admin/site", { method: "PUT", body: {} })).status === 401);
check("forged cookie rejected", (await call("/dashboard", { headers: { cookie: "admin_session=9999999999999.abc" } })).status === 307);
check("wrong password rejected", (await call("/api/admin/login", { method: "POST", body: { password: "nope" } })).status === 401);
const login = await call("/api/admin/login", { method: "POST", body: { password: "test-password-123" } });
const cookie = login.headers.get("set-cookie")?.split(";")[0] ?? "";
check("sign-in works", login.status === 200 && cookie.length > 20);
const dash = await (await call("/dashboard?site=doctor%2Fcarter-family-care", { headers: { cookie } })).text();
check("dashboard loads", dash.includes("Booking analytics"));
const demoStatus = await call("/api/admin/demo-appointments", {
  method: "PATCH",
  headers: { cookie },
  body: { siteKey: "clinic--maple-grove-clinic", id: "00000000-0000-4000-8000-000000000001", status: "cancelled" },
});
check("demo appointment status updates", demoStatus.status === 200);
const invalidDemoStatus = await call("/api/admin/demo-appointments", {
  method: "PATCH",
  headers: { cookie },
  body: { siteKey: "clinic--maple-grove-clinic", id: "00000000-0000-4000-8000-000000000009", status: "pending" },
});
check("unknown demo appointment status rejected", invalidDemoStatus.status === 404);
const demoDash = await (await call("/dashboard?site=clinic%2Fmaple-grove-clinic", { headers: { cookie } })).text();
const confirmedCount = demoDash.match(/Confirmed<\/p>\s*<p[^>]*>(\d+)<\/p>/)?.[1];
check("demo appointment status persists in dashboard", confirmedCount === "3", confirmedCount);
console.log(failed ? `\n${failed} FAILED` : "\nAll passed");
process.exit(failed ? 1 : 0);
