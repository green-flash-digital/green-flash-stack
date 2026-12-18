import { personInitials } from "#domain/person";
import { Avatar } from "#ui/avatar";

import { usePerson } from "./person.usePerson.ts";

export type PersonAvatarProps = {
  /** Null shows an empty "unassigned" avatar. */
  personId: string | null;
  size?: "sm" | "md" | "lg";
};

export function PersonAvatar({ personId, size = "sm" }: PersonAvatarProps) {
  const { data: person } = usePerson(personId);
  if (!personId) return <Avatar size={size} label="Unassigned" />;
  return (
    <Avatar
      size={size}
      label={person?.name ?? "Loading person"}
      initials={person ? personInitials(person) : undefined}
      hue={person?.avatarHue}
      title={person?.name}
    />
  );
}
