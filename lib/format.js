export const CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Gujranwala",
  "Sialkot",
  "Other",
];

export const TYPES = [
  { value: "house", label: "Full house" },
  { value: "portion", label: "Portion / Floor" },
  { value: "room", label: "Single room" },
];

export function typeLabel(value) {
  return TYPES.find((t) => t.value === value)?.label || value;
}

export function formatRent(n) {
  return "Rs. " + Number(n).toLocaleString("en-PK");
}

// Turns 0300-1234567 / +92 300 1234567 into 923001234567 for wa.me links
export function waNumber(raw) {
  if (!raw) return "";
  let d = String(raw).replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  if (d.startsWith("0")) d = "92" + d.slice(1);
  return d;
}
