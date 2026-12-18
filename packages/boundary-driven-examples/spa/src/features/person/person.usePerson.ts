import { peopleQuery, type Person } from "#domain/person";
import { useGet } from "#platform/data";

/**
 * One person, read out of the shared people list. Every avatar on a screen
 * shares a single request instead of making one each: the query is the same,
 * only the `select` differs.
 */
export function usePerson(personId: string | null | undefined) {
  return useGet(peopleQuery(), {
    select: (people): Person | undefined => people.find((p) => p.id === personId),
    shouldLoad: Boolean(personId)
  });
}
