import { useEffect, useState } from "react";

/**
 * Which of `ids` is being read: the last one whose top has passed a line
 * `offset` of the way down the viewport. Null above the first one.
 *
 * Reading positions on scroll (throttled to one per frame) is simpler and
 * steadier than an IntersectionObserver here: sections are tall, and the
 * question is "which one have I scrolled into", not "which ones are visible".
 */
export function useActiveSection(ids: readonly string[], { offset = 0.3 } = {}): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join("|");

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * offset;
      let current: string | null = null;
      for (const id of ids) {
        const element = document.getElementById(id);
        if (element && element.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom, the last section wins even if it's too short to reach the line.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(atBottom && ids.length > 0 ? ids.at(-1)! : current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
    // `key` stands in for `ids`, so a new array with the same ids doesn't resubscribe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, offset]);

  return active;
}
