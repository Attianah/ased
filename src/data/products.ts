export type Product = {
  id: string;
  name: string;
  price: number;
  compareAt?: number;
  category: string;
  image: string;
  blurb: string;
};

export const categories = [
  "All",
  "Phones",
  "Computers",
  "Tablets",
  "Watches",
  "Audio",
  "Creation",
  "Gaming",
  "Power",
] as const;

export const products: Product[] = [
  {
    id: "phone-air",
    name: "Ased Phone Air",
    price: 699,
    category: "Phones",
    blurb: "Light, bright, and ready for the day.",
    image:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "watch-x",
    name: "Watch Series X",
    price: 249,
    category: "Watches",
    blurb: "Health, messages, and a quieter wrist.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "tablet-air",
    name: 'Tablet Air 11"',
    price: 449,
    compareAt: 499,
    category: "Tablets",
    blurb: "Sketch, stream, and split the screen.",
    image:
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ultrabook",
    name: 'UltraBook Pro 14"',
    price: 1299,
    category: "Computers",
    blurb: "All-day battery for real work.",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "earbuds",
    name: "Wireless Earbuds Pro",
    price: 129.99,
    category: "Audio",
    blurb: "Clear calls. Deep quiet. Pocket case.",
    image:
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "headset",
    name: "Play Headset",
    price: 89.99,
    category: "Gaming",
    blurb: "Long sessions, soft pads, clean chat.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "creator",
    name: "Creator Kit",
    price: 299,
    category: "Creation",
    blurb: "Camera, mic, and light — ready to roll.",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "charger",
    name: "Fast Charger 65W",
    price: 39.99,
    category: "Power",
    blurb: "One brick for phone, tablet, and laptop.",
    image:
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "gamepass",
    name: "Game Pass — 3 months",
    price: 44.99,
    compareAt: 49.99,
    category: "Gaming",
    blurb: "A stack of games, ready the same day.",
    image:
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ssd",
    name: "Pocket Drive 1TB",
    price: 119.99,
    category: "Computers",
    blurb: "Shoots, edits, and backups in a pocket.",
    image:
      "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?auto=format&fit=crop&w=900&q=80",
  },
];

export function money(value: number) {
  return value.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
