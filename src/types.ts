export type PageId = "photos" | "amenities" | "map" | "book";

export type View =
  | { kind: "index" }
  | { kind: "about" }
  | { kind: "page"; id: PageId };
