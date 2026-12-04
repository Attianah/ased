export function money(value: number) {
  return value.toLocaleString("en-GH", { style: "currency", currency: "GHS" });
}

/** Business line. +233 20 623 8329 (the extra 0 after 233 is dropped for dialing). */
export const ASED_PHONE = "0206238329";
export const ASED_PHONE_LABEL = "+233 20 623 8329";

export function ghanaDigits(rawNumber: string) {
  let digits = rawNumber.replace(/\D/g, "");
  if (digits.startsWith("2330") && digits.length === 13) digits = `233${digits.slice(4)}`;
  else if (digits.startsWith("0") && digits.length === 10) digits = `233${digits.slice(1)}`;
  return digits;
}

export function whatsappHref(rawNumber: string, text: string) {
  return `https://wa.me/${ghanaDigits(rawNumber)}?text=${encodeURIComponent(text)}`;
}

export function callHref(rawNumber: string) {
  return `tel:+${ghanaDigits(rawNumber)}`;
}

export function categoryPath(
  categories: { id: number; name: string; parentId: number | null }[],
  id: number,
) {
  const names: string[] = [];
  let cursor = categories.find((category) => category.id === id);
  const seen = new Set<number>();
  while (cursor && !seen.has(cursor.id)) {
    seen.add(cursor.id);
    names.unshift(cursor.name);
    const parentId = cursor.parentId;
    cursor = parentId == null ? undefined : categories.find((category) => category.id === parentId);
  }
  return names;
}

export function categoryLabel(
  categories: { id: number; name: string; parentId: number | null }[],
  id: number,
) {
  return categoryPath(categories, id).join(" / ");
}

export function categoryDepth(
  categories: { id: number; name: string; parentId: number | null }[],
  id: number,
) {
  return categoryPath(categories, id).length;
}

export function qualifiesForFreeAccraDelivery(names: string[]) {
  return names.some((name) => /\b(phones?|laptops?)\b/i.test(name));
}

export function youtubeId(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1) || null;
    if (parsed.hostname.endsWith("youtube.com")) {
      return parsed.searchParams.get("v") || parsed.pathname.split("/").filter(Boolean).pop() || null;
    }
  } catch {
    return null;
  }
  return null;
}
