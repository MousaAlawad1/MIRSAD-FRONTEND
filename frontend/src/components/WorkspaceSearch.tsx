import { useEffect, useId, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  ArrowUpRight,
  CornerDownLeft,
  Layers3,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useApi } from "../services";
import { destinations } from "../navigation";
import { caseId, type Incident } from "../types";
import { Badge } from "./ui";

interface Result {
  path: string;
  title: string;
  meta: string;
  icon: LucideIcon;
  incident?: Incident;
}
function Finder({ choose }: { choose: (path: string) => void }) {
  const [text, input] = useState(""),
    [settled, settle] = useState(""),
    [index, select] = useState(0),
    list = useId(),
    term = text.trim();
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const t = setTimeout(() => settle(term), 180);
    return () => clearTimeout(t);
  }, [term]);
  const q = useApi<{ items: Incident[] }>(
    `/incidents?limit=5&q=${encodeURIComponent(settled)}`,
  );
  const pages: Result[] = destinations
    .filter(([, name]) => name.toLowerCase().includes(term.toLowerCase()))
    .map(([path, title, icon]) => ({ path, title, icon, meta: "Page" }));
  const cases: Result[] =
    term !== settled
      ? []
      : (q.data?.items ?? []).map((i) => ({
          path: `/incidents?id=${i.id}`,
          title: i.title,
          meta: `${caseId(i.id)} · ${i.agent_name ?? "Unknown agent"}`,
          icon: Layers3,
          incident: i,
        }));
  const results = [...pages, ...cases],
    active = Math.max(0, Math.min(index, results.length - 1)),
    current = results[active];
  useEffect(() => {
    document
      .getElementById(`${list}-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active, list]);
  return (
    <Dialog.Content
      className="finder"
      aria-describedby={undefined}
      onOpenAutoFocus={(e) => {
        e.preventDefault();
        box.current?.focus();
      }}
    >
      <div className="finder-heading">
        <div>
          <div className="eyebrow">MIRSAD / COMMAND INDEX</div>
          <Dialog.Title>Workspace search</Dialog.Title>
        </div>
        <Dialog.Close className="icon-btn" aria-label="Close workspace search">
          <X size={17} />
        </Dialog.Close>
      </div>
      <label className="finder-input">
        <Search size={19} />
        <input
          ref={box}
          autoComplete="off"
          maxLength={200}
          role="combobox"
          aria-label="Find a page or incident"
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={list}
          aria-activedescendant={current ? `${list}-${active}` : undefined}
          placeholder="Search a page, incident ID, source or agent…"
          value={text}
          onChange={(e) => {
            input(e.target.value);
            select(0);
          }}
          onKeyDown={(e) => {
            if (!results.length || e.nativeEvent.isComposing) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              select(
                (active + (e.key === "ArrowDown" ? 1 : -1) + results.length) %
                  results.length,
              );
            } else if (e.key === "Enter") {
              e.preventDefault();
              choose(current.path);
            }
          }}
        />
      </label>
      <div
        className="finder-results"
        id={list}
        role="listbox"
        aria-label="Search results"
      >
        {[
          { name: "Workspace", items: pages },
          {
            name: term ? "Matching incidents" : "Recent incidents",
            items: cases,
          },
        ].map(
          ({ name, items }, group) =>
            items.length > 0 && (
              <div key={name} role="group" aria-label={name}>
                <div className="finder-group" aria-hidden="true">
                  {name}
                </div>
                {items.map((r, n) => {
                  const at = (group ? pages.length : 0) + n;
                  return (
                    <div
                      role="option"
                      id={`${list}-${at}`}
                      aria-selected={at === active}
                      className="finder-result"
                      key={r.path}
                      onMouseMove={() => select(at)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => choose(r.path)}
                    >
                      <r.icon size={17} />
                      <span>
                        <strong>{r.title}</strong>
                        {r.incident && <small>{r.meta}</small>}
                      </span>
                      {r.incident ? (
                        <Badge s={r.incident.final_severity} />
                      ) : (
                        <ArrowUpRight size={14} />
                      )}
                    </div>
                  );
                })}
              </div>
            ),
        )}
      </div>
      {term !== settled || q.isLoading ? (
        <p className="finder-status" role="status">
          Searching incidents…
        </p>
      ) : q.isError ? (
        <p className="finder-status" role="status">
          Incident index unavailable.{" "}
          <button className="text-link" onClick={() => q.refetch()}>
            Retry
          </button>
        </p>
      ) : !results.length ? (
        <p className="finder-status" role="status">
          No matching page or incident. Try an incident ID, IP address, or agent
          name.
        </p>
      ) : null}
      <div className="finder-foot">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd> Navigate
        </span>
        <span>
          <CornerDownLeft size={13} /> Open
        </span>
        <span>
          <kbd>Esc</kbd> Close
        </span>
      </div>
    </Dialog.Content>
  );
}
export function WorkspaceSearch() {
  const [open, setOpen] = useState(false),
    nav = useNavigate();
  useEffect(() => {
    const hotkey = (e: KeyboardEvent) => {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.key.toLowerCase() !== "k" ||
        e.altKey ||
        e.repeat
      )
        return;
      if (!open && document.querySelector('[role="dialog"]')) return;
      e.preventDefault();
      setOpen(!open);
    };
    window.addEventListener("keydown", hotkey);
    return () => window.removeEventListener("keydown", hotkey);
  }, [open]);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="finder-trigger"
        aria-label="Search workspace"
        aria-keyshortcuts="Control+k Meta+k"
        title="Search workspace (Ctrl/Cmd K)"
      >
        <Search size={15} />
        <span>Search workspace</span>
        <kbd>
          {/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"}
        </kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="overlay" />
        {open && (
          <Finder
            choose={(path) => {
              setOpen(false);
              nav(path);
            }}
          />
        )}
      </Dialog.Portal>
    </Dialog.Root>
  );
}
