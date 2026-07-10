import { getStore } from "@netlify/blobs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });

export default async (req) => {
  // Optional shared PIN — set APP_PIN in Netlify env vars to enable.
  const pin = process.env.APP_PIN;
  if (pin && req.headers.get("x-app-pin") !== pin) {
    return json({ error: "unauthorized" }, 401);
  }

  const store = getStore({ name: "kuku-hours", consistency: "strong" });
  const url = new URL(req.url);
  const isSettings = url.pathname.endsWith("/settings");
  const KEY = isSettings ? "settings" : "entries";

  const read = async () =>
    (await store.get(KEY, { type: "json" })) ??
    (isSettings ? { festivalPackage: "A", rate: 20 } : []);

  try {
    if (req.method === "GET") {
      return json(await read());
    }

    if (isSettings && req.method === "PUT") {
      const body = await req.json();
      const settings = {
        festivalPackage: body.festivalPackage === "B" ? "B" : "A",
        rate: Number(body.rate) > 0 ? Number(body.rate) : 20,
      };
      await store.setJSON(KEY, settings);
      return json(settings);
    }

    if (!isSettings && req.method === "POST") {
      const e = await req.json();
      if (!e.id || !e.date || !e.stream || !(Number(e.hours) > 0)) {
        return json({ error: "invalid entry" }, 400);
      }
      const all = await read();
      all.push({
        id: String(e.id),
        date: String(e.date),
        person: String(e.person || "Sahar"),
        stream: String(e.stream),
        hours: Number(e.hours),
        note: String(e.note || ""),
        createdAt: new Date().toISOString(),
      });
      await store.setJSON(KEY, all);
      return json(all);
    }

    if (!isSettings && req.method === "PUT") {
      const e = await req.json();
      let all = await read();
      all = all.map((x) => (x.id === e.id ? { ...x, ...e, hours: Number(e.hours) } : x));
      await store.setJSON(KEY, all);
      return json(all);
    }

    if (!isSettings && req.method === "DELETE") {
      const { id } = await req.json();
      let all = await read();
      all = all.filter((x) => x.id !== id);
      await store.setJSON(KEY, all);
      return json(all);
    }

    return json({ error: "method not allowed" }, 405);
  } catch (err) {
    return json({ error: String(err) }, 500);
  }
};

export const config = { path: ["/api/hours", "/api/settings"] };
