import { getGreeting } from "#domain/greeting";
import { useGet } from "#platform/data";
import { Card } from "#ui/card";

/** A feature: asks the domain what to load, the data engine to load it, and ui/ to draw it. */
export function Welcome() {
  const greeting = useGet(getGreeting());

  if (greeting.status === "loading") return <Card title="Loading…" />;
  if (greeting.status === "error")
    return <Card title="Something went wrong">{greeting.error.message}</Card>;

  return (
    <Card title={greeting.data.message}>
      Sent by {greeting.data.author}, {greeting.data.sentAt}.
    </Card>
  );
}
