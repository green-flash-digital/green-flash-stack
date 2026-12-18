import type { Wire } from "#domain/api-client";

export type Person = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  /** 0-360, for a stable avatar color. */
  avatarHue: number;
  joinedAt: Date;
};

export function toPerson(raw: Wire["Person"]): Person {
  return {
    id: raw.person_id,
    name: raw.display_name,
    email: raw.email_address,
    title: raw.job_title,
    avatarHue: raw.avatar_hue,
    joinedAt: new Date(raw.created_at)
  };
}
