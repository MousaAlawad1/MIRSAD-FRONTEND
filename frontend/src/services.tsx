import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Alert } from "./types";
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch("/api" + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!r.ok) {
    const body = await r.json().catch(() => ({}));
    throw new Error(
      typeof body.detail === "string"
        ? body.detail
        : `Request failed (${r.status})`,
    );
  }
  return r.json();
}
export function useApi<T>(path: string) {
  return useQuery({ queryKey: [path], queryFn: () => api<T>(path), retry: 1 });
}
type Health = {
  mode: "demo" | "live" | "replay";
  provider: string;
  ai_state: string;
};
const Stream = createContext<{
  state: string;
  health?: Health;
  received: number;
}>({ state: "Connecting", received: 0 });
export const useSystem = () => useContext(Stream);
export function SystemProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient(),
    h = useApi<Health>("/health");
  const [state, set] = useState("Connecting"),
    [received, events] = useState(0);
  useEffect(() => {
    let stopped = false,
      s: WebSocket,
      retry: ReturnType<typeof setTimeout>,
      timer: ReturnType<typeof setTimeout> | undefined;
    const dirty = new Set<string>();
    const refresh = (...prefixes: string[]) => {
      prefixes.forEach((p) => dirty.add(p));
      if (!timer)
        timer = setTimeout(() => {
          timer = undefined;
          const batch = [...dirty];
          dirty.clear();
          void qc.invalidateQueries({
            predicate: (q) =>
              batch.some((p) => String(q.queryKey[0]).startsWith(p)),
          });
        }, 150);
    };
    function connect() {
      s = new WebSocket(
        `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`,
      );
      s.onopen = () => {
        if (!stopped) {
          set("Connected");
          refresh("/");
        }
      };
      s.onmessage = (e) => {
        const m = JSON.parse(e.data);
        if (m.type === "alert.received") {
          const a = m.data as Alert;
          events((v) => v + 1);
          for (const query of qc.getQueryCache().findAll({
            predicate: (q) => String(q.queryKey[0]).startsWith("/alerts?"),
          })) {
            const params = new URLSearchParams(
              String(query.queryKey[0]).split("?")[1],
            );
            if (
              Date.parse(a.ts) <
              Date.now() - Number(params.get("hours")) * 3600000
            )
              continue;
            qc.setQueryData<{ items: Alert[]; total: number }>(
              query.queryKey,
              (old) =>
                !old || old.items.some((r) => r.id === a.id)
                  ? old
                  : {
                      total: old.total + 1,
                      items: [a, ...old.items]
                        .sort((x, y) => y.ts.localeCompare(x.ts) || y.id - x.id)
                        .slice(0, Number(params.get("limit")) || 250),
                    },
            );
          }
        } else if (m.type === "ai.status") refresh("/health", "/stats/ai");
        else refresh("/incidents", "/stats/", "/map/");
      };
      s.onclose = () => {
        if (!stopped) {
          set("Reconnecting");
          retry = setTimeout(connect, 2500);
        }
      };
      s.onerror = () => {
        if (!stopped) set("Disconnected");
      };
    }
    retry = setTimeout(connect, 0);
    return () => {
      stopped = true;
      clearTimeout(retry);
      clearTimeout(timer);
      s?.close();
    };
  }, [qc]);
  return (
    <Stream.Provider value={{ state, health: h.data, received }}>
      {children}
    </Stream.Provider>
  );
}
