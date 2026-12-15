"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase, BUCKET } from "../../lib/supabase";
import { formatRent, typeLabel } from "../../lib/format";

export default function MyListings() {
  const [user, setUser] = useState(undefined);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const supabase = getSupabase();
    supabase.auth.getSession().then(async ({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) load(u.id);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function load(uid) {
    const { data, error } = await getSupabase()
      .from("listings")
      .select("*")
      .eq("owner_id", uid)
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setItems(data || []);
  }

  async function setStatus(id, status) {
    const { error } = await getSupabase().from("listings").update({ status }).eq("id", id);
    if (error) return setError(error.message);
    setItems(items.map((i) => (i.id === id ? { ...i, status } : i)));
  }

  async function remove(item) {
    if (!confirm("Delete this listing permanently?")) return;
    const supabase = getSupabase();
    // delete photos from storage too
    const paths = (item.images || [])
      .map((u) => u.split(`/${BUCKET}/`)[1])
      .filter(Boolean);
    if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
    const { error } = await supabase.from("listings").delete().eq("id", item.id);
    if (error) return setError(error.message);
    setItems(items.filter((i) => i.id !== item.id));
  }

  if (user === undefined) return <p className="muted">Loading…</p>;
  if (user === null)
    return (
      <div className="narrow panel">
        <h2 style={{ marginTop: 0 }}>Please log in</h2>
        <Link href="/login" className="btn btn-primary">
          Log in / Sign up
        </Link>
      </div>
    );

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>My listings</h2>
        <Link href="/post" className="btn btn-primary">
          + Post a property
        </Link>
      </div>
      {error && <div className="error">{error}</div>}
      {items.length === 0 && <div className="empty">You have not posted anything yet.</div>}
      {items.map((i) => (
        <div className="list-row" key={i.id}>
          {i.images?.[0] ? <img src={i.images[0]} alt="" /> : <img alt="" />}
          <div className="info">
            <Link href={`/listings/${i.id}`}>
              <strong>{i.title}</strong>
            </Link>
            <p className="muted small">
              {typeLabel(i.type)} · {i.area ? `${i.area}, ` : ""}
              {i.city} · {formatRent(i.rent)} · <b>{i.blocked ? "removed by admin" : i.status}</b>
            </p>
          </div>
          <div className="actions">
            {i.status !== "rented" ? (
              <button className="btn btn-sm" onClick={() => setStatus(i.id, "rented")}>
                Mark rented
              </button>
            ) : (
              <button className="btn btn-sm" onClick={() => setStatus(i.id, "active")}>
                Mark available
              </button>
            )}
            {i.status === "hidden" ? (
              <button className="btn btn-sm" onClick={() => setStatus(i.id, "active")}>
                Show
              </button>
            ) : (
              <button className="btn btn-sm" onClick={() => setStatus(i.id, "hidden")}>
                Hide
              </button>
            )}
            <button className="btn btn-sm btn-danger" onClick={() => remove(i)}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </>
  );
}
