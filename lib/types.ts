export type Moment = "matin" | "midi" | "gouter" | "soir";

export type Text = { fr: string; en: string };

export type Category = "plat" | "petit-dejeuner" | "snack" | "boisson";

export type DishOption = {
  name: Text;
  choices: { label: Text; extra: number }[];
};

export type Dish = {
  slug: string;
  name: Text;
  description: Text;
  moments: Moment[];
  category: Category;
  /** Media key from content/media.ts */
  photo: string;
  /** Media key of the 3D model; only the three featured dishes have one */
  model?: string;
  prepMinutes?: number;
  allergens?: Text;
  options?: DishOption[];
  /** Keyed by branch slug. A branch missing here does not serve the dish. */
  branches: Record<string, { price: number; available: boolean }>;
};

/** Opening and closing time, "HH:MM". A closing time before the opening time ends after midnight. */
export type OpeningHours = [string, string];

export type Branch = {
  slug: string;
  /** Two capital letters that start each order number, such as AV */
  code: string;
  name: string;
  /** Town the branch is in, such as Cotonou */
  city: string;
  /** Digits only, with 229 and 01. Empty until LYTE confirms the number. */
  whatsapp: string;
  mapUrl: string;
  /** Keyed by day of the week, 0 for Sunday to 6 for Saturday; null when closed all day. */
  hours: Record<number, OpeningHours | null>;
  /** False while public sources disagree; the site then marks the hours "à confirmer". */
  hoursConfirmed: boolean;
  /** "YYYY-MM-DD" */
  closedDates: string[];
  delivery: boolean;
};

export type Stage = "nouvelle" | "preparation" | "prete" | "remise" | "annulee";

export type OrderMode = "retrait" | "livraison" | "sur-place";

export type OrderLine = {
  dish: string;
  options: string[];
  quantity: number;
  unitPrice: number;
};

export type Order = {
  /** Branch code, then random letters, such as AV-7K3Q */
  id: string;
  branch: string;
  createdAt: string;
  dueAt: string;
  mode: OrderMode;
  lines: OrderLine[];
  total: number;
  customer: { name: string; area?: string; note?: string };
  coupon?: string;
  /** Used on the staff board */
  stage: Stage;
  /** Used on the customer's phone */
  sent: boolean;
  /** Board only: why staff refused or cancelled it */
  reason?: string;
  /** Board only: positions of the lines already cooked */
  cooked?: number[];
};

export interface OrderStore {
  add(order: Order): Promise<void>;
  list(filter: { branch?: string; stage?: Stage }): Promise<Order[]>;
  move(id: string, stage: Stage): Promise<void>;
}

type MediaBase = {
  key: string;
  /** File name inside the owner's media folder, or null while the slot is empty */
  source: string | null;
  /** Path served by the site, or null while the slot is empty */
  file: string | null;
  description: Text;
  /** Where the eye should land when the photo is cropped, as CSS object-position; centre by default */
  focus?: string;
  /**
   * Real ingredients visible in the photo, each placed by looking at it: x and y run from 0 to 1
   * across the photo, from its top left corner.
   */
  points?: { x: number; y: number; label: Text }[];
  /** Author, source link and licence, or null until they are known */
  credit: string | null;
};

export type MediaSlot =
  | (MediaBase & { kind: "photo" | "video" | "texture" | "hdr"; width: number; height: number })
  | (MediaBase & { kind: "model" });
