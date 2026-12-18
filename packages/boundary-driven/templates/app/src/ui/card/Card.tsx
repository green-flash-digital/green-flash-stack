import type { ReactNode } from "react";

export type CardProps = {
  title: string;
  children?: ReactNode;
};

/** Presentational only: it draws what it's given and knows nothing about greetings. */
export function Card({ title, children }: CardProps) {
  return (
    <section style={{ border: "1px solid #d4d4d8", borderRadius: 12, padding: 24 }}>
      <h1 style={{ margin: 0, fontSize: 24 }}>{title}</h1>
      {children ? <p style={{ margin: "8px 0 0", color: "#52525b" }}>{children}</p> : null}
    </section>
  );
}
