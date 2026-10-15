import { NextRequest, NextResponse } from "next/server";

const validTypes = new Set(["country", "state", "city", "postcode", "street", "amenity", "locality"]);

export async function GET(req: NextRequest) {
  const key = process.env.GEOAPIFY_API_KEY;
  if (!key) return NextResponse.json({ error: "GEOAPIFY_API_KEY belum diatur" }, { status: 500 });
  const query = req.nextUrl.searchParams;
  const endpoint = query.get("endpoint") === "autocomplete" ? "autocomplete" : "search";
  const text = (query.get("text") || "").trim();
  if (!text) return NextResponse.json({ error: "text wajib diisi" }, { status: 400 });
  const type = query.get("type");
  if (type && !validTypes.has(type)) return NextResponse.json({ error: "type Geoapify tidak valid" }, { status: 400 });
  const url = new URL(`https://api.geoapify.com/v1/geocode/${endpoint}`);
  url.searchParams.set("apiKey", key);
  url.searchParams.set("text", text);
  url.searchParams.set("format", "geojson");
  url.searchParams.set("limit", String(Math.min(20, Math.max(1, Number(query.get("limit")) || 8))));
  url.searchParams.set("lang", "id");
  if (type) url.searchParams.set("type", type);
  // Filter tidak boleh melepaskan batas Indonesia. Filter place diterima hanya bila punya ID.
  const filter = query.get("filter") || "countrycode:id";
  if (filter !== "countrycode:id" && !/^place:[A-Za-z0-9_-]+(?:\|countrycode:id)?$/.test(filter)) {
    return NextResponse.json({ error: "Filter tidak valid" }, { status: 400 });
  }
  url.searchParams.set("filter", filter === "countrycode:id" ? filter : `${filter.split("|")[0]}|countrycode:id`);
  const bias = query.get("bias");
  if (bias && /^proximity:-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?$/.test(bias)) url.searchParams.set("bias", bias);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await fetch(url, { signal: AbortSignal.timeout(25000), cache: "no-store" });
      if (!result.ok) {
        const detail = await result.text();
        return NextResponse.json({ error: `Geoapify ${result.status}`, detail: detail.slice(0, 500) }, { status: result.status });
      }
      return NextResponse.json(await result.json());
    } catch (error) {
      if (attempt === 1) return NextResponse.json({ error: "Geoapify timeout atau koneksi gagal", detail: String(error) }, { status: 504 });
    }
  }
  return NextResponse.json({ error: "Gagal" }, { status: 504 });
}
