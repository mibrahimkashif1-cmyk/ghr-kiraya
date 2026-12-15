"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../lib/supabase";
import { CITIES, TYPES } from "../lib/format";
import ListingCard from "../components/ListingCard";

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [f, setF] = useState({ city: "", type: "", min: "", max: "", q: "" });

  useEffect(() => {
    const t = setTimeout(load, 250); // small delay while typing
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f]);

  async function load() {
    setLoading(true);
    setError("");
    let q = getSupabase()
      .from("listings")
      .select("*")
      .in("status", ["active", "rented"])
      .order("created_at", { ascending: false })
      .limit(60);
    if (f.city) q = q.eq("city", f.city);
    if (f.type) q = q.eq("type", f.type);
    if (f.min) q = q.gte("rent", Number(f.min));
    if (f.max) q = q.lte("rent", Number(f.max));
    if (f.q.trim()) {
      const s = f.q.trim().replace(/[%,()]/g, " ");
      q = q.or(`title.ilike.%${s}%,area.ilike.%${s}%`);
    }
    const { data, error } = await q;
    if (error) setError(error.message);
    else setListings(data || []);
    setLoading(false);
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <section className="hero">
        <h1>Find a house or portion for rent</h1>
        <p className="muted">Browse photos and contact owners directly.</p>
      </section>

      <div className="filters">
        <input placeholder="Search area or title…" value={f.q} onChange={set("q")} />
        <select value={f.city} onChange={set("city")}>
          <option value="">All cities</option>
          {CITIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={f.type} onChange={set("type")}>
          <option value="">Any type</option>
          {TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
        <input type="number" placeholder="Min rent" value={f.min} onChange={set("min")} />
        <input type="number" placeholder="Max rent" value={f.max} onChange={set("max")} />
      </div>

      {error && <div className="error">{error}</div>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : listings.length === 0 ? (
        <div className="empty">No properties found. Try changing the filters.</div>
      ) : (
        <div className="grid">
          {listings.map((l) => (
            <ListingCard key={l.id} l={l} />
          ))}
        </div>
      )}
    </>
  );
}
