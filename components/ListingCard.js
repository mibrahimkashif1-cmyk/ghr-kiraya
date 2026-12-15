import Link from "next/link";
import Image from "next/image";
import { formatRent, typeLabel } from "../lib/format";

export default function ListingCard({ l }) {
  const cover = l.images?.[0];
  return (
    <Link href={`/listings/${l.id}`} className="card">
      <div className="card-img">
        {cover ? (
          <Image src={cover} alt={l.title} width={480} height={320} className="img-cover" />
        ) : (
          <div className="no-img">No photo</div>
        )}
        {l.status === "rented" && <span className="badge badge-rented">Rented</span>}
        <span className="badge badge-type">{typeLabel(l.type)}</span>
      </div>
      <div className="card-body">
        <div className="price">
          {formatRent(l.rent)} <small>/ month</small>
        </div>
        <h3>{l.title}</h3>
        <p className="muted">
          📍 {l.area ? `${l.area}, ` : ""}
          {l.city}
        </p>
        <p className="muted small">
          {l.bedrooms != null && `🛏 ${l.bedrooms} bed`}
          {l.bathrooms != null && ` · 🚿 ${l.bathrooms} bath`}
          {l.furnished && " · Furnished"}
        </p>
      </div>
    </Link>
  );
}
