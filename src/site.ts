/** Στοιχεία επικοινωνίας — συμπλήρωσε email / τηλέφωνο όταν τα έχεις. */
export const site = {
  brand: "Livádi",
  location: "Λιβάδι Αράχωβας",
  email: "",
  phone: "6970862839",
  whatsapp: "",
  coords: { lat: 38.502092, lng: 22.551726 },
  mapsUrl: "https://maps.app.goo.gl/sDVL8QJWz9A1ykQz5",
  mapsQuery: "38.502092,22.551726",
  sleeps: 6,
  sqm: 100,
  nearby: [
    { place: "Αράχωβα", detail: "~10 χλμ · ~15 λεπτά" },
    { place: "Χιονοδρομικό Παρνασσού", detail: "~14–15 χλμ · ~20 λεπτά" },
    { place: "Αγόριανη", detail: "~13 χλμ" },
    { place: "Δελφοί", detail: "~25 χλμ · ~35 λεπτά" },
    { place: "Αθήνα", detail: "~170 χλμ · ~2 ώρες" },
  ],
};

export function phoneHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  return digits.startsWith("30") ? `+${digits}` : `+30${digits}`;
}

export function formatPhoneDisplay(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^30/, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return phone;
}

export type PageId = "photos" | "amenities" | "map" | "book";

export type MediaItem = {
  src: string;
  title: string;
  detail: string;
};

export const photos: MediaItem[] = [
  { src: "/images/hero.jpg", title: "Παρνασσός", detail: "Θέα" },
  { src: "/images/exterior.jpg", title: "Εξωτερικό", detail: "Πέτρα & ξύλο" },
  { src: "/images/living.jpg", title: "Καθιστικό", detail: "Εσωτερικό" },
  { src: "/images/kitchen.jpg", title: "Κουζίνα", detail: "Πλήρης" },
  { src: "/images/attic.jpg", title: "Σοφίτα", detail: "Διπλό κρεβάτι" },
  { src: "/images/bedroom.jpg", title: "Υπνοδωμάτιο", detail: "Μονά" },
  { src: "/images/bathroom.jpg", title: "Μπάνιο", detail: "Ντουζιέρα" },
  { src: "/images/view.jpg", title: "Λιβάδι", detail: "1.113 μ." },
];

export const amenityPhotos: MediaItem[] = [
  { src: "/images/kitchen.jpg", title: "Κουζίνα", detail: "Πλήρης εξοπλισμός" },
  { src: "/images/bathroom.jpg", title: "Μπάνιο", detail: "Ντουζιέρα" },
  { src: "/images/living.jpg", title: "Ψυγείο", detail: "Κουζίνα" },
  { src: "/images/attic.jpg", title: "Πλυντήριο πιάτων", detail: "Κουζίνα" },
  { src: "/images/bedroom.jpg", title: "WC", detail: "Ξεχωριστό" },
  { src: "/images/view.jpg", title: "Θέα", detail: "Παρνασσός" },
];

export const rooms = [
  { name: "Σοφίτα", detail: "Διπλό κρεβάτι" },
  { name: "Υπνοδωμάτιο", detail: "Μονά κρεβάτια" },
  { name: "Υπνοδωμάτιο", detail: "Μονά κρεβάτια" },
  { name: "Υπνοδωμάτιο", detail: "Κουκέτα" },
];

export const amenities = [
  "Πλήρες μπάνιο με ντουζιέρα",
  "Ξεχωριστό WC",
  "Κουζίνα",
  "Πλυντήριο πιάτων",
  "Ψυγείο",
  "Θέα στον Παρνασσό",
];

export const pages: {
  id: PageId;
  title: string;
  kicker: string;
  cover: string;
  meta: { label: string; value: string }[];
}[] = [
  {
    id: "photos",
    title: "Photos",
    kicker: "01",
    cover: "/images/hero.jpg",
    meta: [
      { label: "Χώρος", value: `${site.sqm} τ.μ.` },
      { label: "Δωμάτια", value: "4 υπνοδωμάτια" },
      { label: "Θέα", value: "Παρνασσός" },
      { label: "Υλικά", value: "Πέτρα & ξύλο" },
    ],
  },
  {
    id: "amenities",
    title: "Amenities",
    kicker: "02",
    cover: "/images/kitchen.jpg",
    meta: [
      { label: "Μπάνιο", value: "Πλήρες + WC" },
      { label: "Κουζίνα", value: "Εξοπλισμένη" },
      { label: "Άτομα", value: `Έως ${site.sleeps}` },
      { label: "Τοποθεσία", value: site.location },
    ],
  },
  {
    id: "map",
    title: "Map",
    kicker: "03",
    cover: "/images/view.jpg",
    meta: [
      { label: "Υψόμετρο", value: "1.113 μ." },
      { label: "Περιοχή", value: "Λιβάδι" },
      { label: "Θέα", value: "Παρνασσός" },
      { label: "Νομός", value: "Βοιωτία" },
    ],
  },
  {
    id: "book",
    title: "Book",
    kicker: "04",
    cover: "/images/living.jpg",
    meta: [
      { label: "Κράτηση", value: "Αίτημα" },
      { label: "Απάντηση", value: "Γρήγορα" },
      { label: "Άτομα", value: `1–${site.sleeps}` },
      { label: "Γλώσσα", value: "ΕΛ / EN" },
    ],
  },
];

export const pageOrder: PageId[] = pages.map((p) => p.id);

export const mapsEmbedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
  site.mapsQuery,
)}&hl=el&z=14&output=embed`;

export const mapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${site.coords.lat},${site.coords.lng}`;
