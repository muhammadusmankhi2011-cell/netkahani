"use client";

import { useSyncExternalStore } from "react";

/**
 * Today's date, written on the client so it is the visitor's own day (the
 * page itself is cached for an hour and built in another time zone). The
 * server and the first client render both give "", so nothing mismatches.
 */
export function TonightDate() {
  const date = useSyncExternalStore(
    () => () => {},
    () => new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date()),
    () => "",
  );
  return date ? <>, {date}</> : null;
}
