import type { Person } from "./person.model.ts";

/** "Ada Kim" → "AK". */
export function personInitials(person: Pick<Person, "name">): string {
  const parts = person.name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? "") : "";
  return `${first}${last}`.toLocaleUpperCase();
}

export function personFirstName(person: Pick<Person, "name">): string {
  return person.name.trim().split(/\s+/)[0] ?? person.name;
}
