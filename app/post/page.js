"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase, BUCKET } from "../../lib/supabase";
import { CITIES, TYPES } from "../../lib/format";

const MAX_IMAGES = 8;
const MAX_MB = 5;

export default function PostProperty() {
  const router = useRouter();
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    title: "",
    type: "portion",
    city: "Lahore",
    area: "",
    rent: "",
    bedrooms: "",
    bathrooms: "",
    furnished: false,
    description: "",
    contact_name: "",
    phone: "",
    whatsapp: "",
  });

  useEffect(() => {
    getSupabase()
      .auth.getSession()
      .then(({ data }) => setUser(data.session?.user ?? null));
  }, []);

  const set = (k) => (e) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  function addFiles(e) {
    const picked = Array.from(e.target.files || []);
    const ok = [];
    for (const file of picked) {
      if (!file.type.startsWith("image/")) continue;
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(`"${file.name}" is bigger than ${MAX_MB} MB and was skipped.`);
        continue;
      }
      ok.push(file);
    }
    setFiles((prev) => [...prev, ...ok].slice(0, MAX_IMAGES));
    e.target.value = "";
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (files.length === 0) return setError("Please add at least one photo.");
    setBusy(true);
    const supabase = getSupabase();
    try {
      const urls = [];
      for (const file of files) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, {
          cacheControl: "31536000",
          contentType: file.type,
        });
        if (upErr) throw upErr;
        urls.push(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
      }

      const { data, error: insErr } = await supabase
        .from("listings")
        .insert({
          title: f.title.trim(),
          type: f.type,
          city: f.city,
          area: f.area.trim() || null,
          rent: Number(f.rent),
          bedrooms: f.bedrooms === "" ? null : Number(f.bedrooms),
          bathrooms: f.bathrooms === "" ? null : Number(f.bathrooms),
          furnished: f.furnished,
          description: f.description.trim() || null,
          contact_name: f.contact_name.trim() || null,
          phone: f.phone.trim(),
          whatsapp: f.whatsapp.trim() || null,
          images: urls,
        })
        .select("id")
        .single();
      if (insErr) throw insErr;
      router.push(`/listings/${data.id}`);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setBusy(false);
    }
  }

  if (user === undefined) return <p className="muted">Loading…</p>;
  if (user === null)
    return (
      <div className="narrow panel">
        <h2 style={{ marginTop: 0 }}>Log in to post a property</h2>
        <p className="muted">You need a free account so you can manage your listings later.</p>
        <Link href="/login" className="btn btn-primary">
          Log in / Sign up
        </Link>
      </div>
    );

  return (
    <div className="narrow panel">
      <h2 style={{ marginTop: 0 }}>Post a property for rent</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <div className="field">
          <label>Title *</label>
          <input required maxLength={100} placeholder="e.g. Upper portion, 2 bed, near market" value={f.title} onChange={set("title")} />
        </div>

        <div className="row">
          <div className="field">
            <label>Property type *</label>
            <select value={f.type} onChange={set("type")}>
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Monthly rent (PKR) *</label>
            <input type="number" required min={1} value={f.rent} onChange={set("rent")} />
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label>City *</label>
            <select value={f.city} onChange={set("city")}>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Area / Society</label>
            <input placeholder="e.g. Johar Town" value={f.area} onChange={set("area")} />
          </div>
        </div>

        <div className="row3">
          <div className="field">
            <label>Bedrooms</label>
            <input type="number" min={0} value={f.bedrooms} onChange={set("bedrooms")} />
          </div>
          <div className="field">
            <label>Bathrooms</label>
            <input type="number" min={0} value={f.bathrooms} onChange={set("bathrooms")} />
          </div>
          <div className="field">
            <label>&nbsp;</label>
            <label className="checkbox">
              <input type="checkbox" checked={f.furnished} onChange={set("furnished")} /> Furnished
            </label>
          </div>
        </div>

        <div className="field">
          <label>Description</label>
          <textarea
            placeholder="Floor, gas/electricity, parking, family only, nearby places…"
            value={f.description}
            onChange={set("description")}
          />
        </div>

        <div className="field">
          <label>
            Photos * (up to {MAX_IMAGES}, max {MAX_MB} MB each — first photo is the cover)
          </label>
          <input type="file" accept="image/*" multiple onChange={addFiles} />
          <div className="previews">
            {files.map((file, i) => (
              <div className="preview" key={i}>
                <img src={URL.createObjectURL(file)} alt="" />
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="row">
          <div className="field">
            <label>Your name</label>
            <input value={f.contact_name} onChange={set("contact_name")} />
          </div>
          <div className="field">
            <label>Phone number *</label>
            <input required placeholder="0300 1234567" value={f.phone} onChange={set("phone")} />
          </div>
        </div>
        <div className="field">
          <label>WhatsApp number (leave empty to use the phone number)</label>
          <input placeholder="0300 1234567" value={f.whatsapp} onChange={set("whatsapp")} />
        </div>

        <button className="btn btn-primary" disabled={busy} style={{ width: "100%" }}>
          {busy ? "Uploading…" : "Publish listing"}
        </button>
      </form>
    </div>
  );
}
