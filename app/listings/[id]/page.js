"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getSupabase } from "../../../lib/supabase";
import { formatRent, typeLabel, waNumber } from "../../../lib/format";

export default function ListingDetail() {
  const { id } = useParams();
  const [l, setL] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(0);
  const [reported, setReported] = useState(false);

  useEffect(() => {
    getSupabase()
      .from("listings")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setL(data);
        setLoading(false);
      });
  }, [id]);

  async function report() {
    const reason = prompt("What is wrong with this listing? (fake, wrong price, already rented, …)");
    if (!reason || !reason.trim()) return;
    const { error } = await getSupabase()
      .from("reports")
      .insert({ listing_id: id, reason: reason.trim().slice(0, 500) });
    if (error) alert("Could not send report: " + error.message);
    else setReported(true);
  }

  if (loading) return <p className="muted">Loading…</p>;
  if (!l)
    return (
      <div className="empty">
        Listing not found. <Link href="/" style={{ color: "var(--brand)" }}>Back to home</Link>
      </div>
    );

  const imgs = l.images || [];
  const wa = waNumber(l.whatsapp || l.phone);
  const waText = encodeURIComponent(`Hello, I saw your listing "${l.title}" on Ghar Kiraya. Is it still available?`);

  return (
    <>
      <p>
        <Link href="/" className="muted">← All properties</Link>
      </p>
      <div className="detail">
        <div>
          {imgs.length > 0 ? (
            <>
              <img className="gallery-main" src={imgs[active]} alt={l.title} />
              {imgs.length > 1 && (
                <div className="thumbs">
                  {imgs.map((u, i) => (
                    <img
                      key={u}
                      src={u}
                      alt=""
                      className={i === active ? "active" : ""}
                      onClick={() => setActive(i)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="gallery-main" />
          )}

          <h1 style={{ marginBottom: 4 }}>{l.title}</h1>
          <p className="muted">
            📍 {l.area ? `${l.area}, ` : ""}
            {l.city}
          </p>
          <div className="facts">
            <span className="chip">{typeLabel(l.type)}</span>
            {l.bedrooms != null && <span className="chip">🛏 {l.bedrooms} bedrooms</span>}
            {l.bathrooms != null && <span className="chip">🚿 {l.bathrooms} bathrooms</span>}
            {l.furnished && <span className="chip">Furnished</span>}
            {l.status === "rented" && <span className="chip">Already rented</span>}
          </div>
          {l.description && (
            <>
              <h3>Details</h3>
              <p className="desc">{l.description}</p>
            </>
          )}
          <p className="muted small">Posted {new Date(l.created_at).toLocaleDateString("en-GB")}</p>
        </div>

        <aside className="panel contact-box">
          <div className="price" style={{ fontSize: "1.5rem" }}>
            {formatRent(l.rent)} <small>/ month</small>
          </div>
          <p className="muted">Owner: {l.contact_name || "Property owner"}</p>
          <a className="btn btn-wa" href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noreferrer">
            Chat on WhatsApp
          </a>
          <a className="btn btn-primary" href={`tel:${l.phone}`}>
            Call {l.phone}
          </a>
          {reported ? (
            <p className="muted small">Thanks, we will review this listing.</p>
          ) : (
            <button className="link-btn muted small" onClick={report}>
              🚩 Report this listing
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
