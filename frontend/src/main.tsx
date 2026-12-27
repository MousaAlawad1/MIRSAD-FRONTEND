import React, { lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CircleDot, FlaskConical, RadioTower } from "lucide-react";
import { SystemProvider, useSystem } from "./services";
import { destinationFor } from "./navigation";
import { Pending } from "./components/ui";
import { GlassDock } from "./components/GlassDock";
import { WorkspaceSearch } from "./components/WorkspaceSearch";
import Overview from "./pages/Overview";
import "./styles.css";
import "./instrument.css";
import "./glass.css";

const Incidents = lazy(() => import("./pages/Incidents")),
  Feed = lazy(() => import("./pages/Feed")),
  Compare = lazy(() => import("./pages/Compare")),
  AttackMap = lazy(() => import("./pages/AttackMap"));
function Shell() {
  const { pathname } = useLocation(),
    [, title, , scene] = destinationFor(pathname),
    { health, state } = useSystem();
  useEffect(() => {
    document.title = `${title} · MIRSAD`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, title]);
  return (
    <div className="shell" data-scene={scene}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <div className="ambient-plane" aria-hidden="true" />
      <header className="masthead">
        <div className="masthead-inner">
          <Link className="mast-brand" to="/" aria-label="MIRSAD home">
            <span className="brand-lens">
              <img src="/mark.svg" alt="" />
            </span>
            <b>MIRSAD</b>
          </Link>
          <span className="mast-descriptor">Neural Observatory</span>
          <div className="system">
            <WorkspaceSearch />
            <span className="sys-state">
              <i
                className={"dot " + (state === "Connected" ? "green" : "amber")}
              />
              {state === "Connected" ? "System online" : state}
            </span>
            <span className="ai-state">
              <CircleDot size={14} />
              {health
                ? `AI · ${health.ai_state === "Ready" ? health.provider : health.ai_state.toLowerCase()}`
                : "AI · unknown"}
            </span>
            <span className="mode">
              <FlaskConical size={12} />
              {health?.mode.toUpperCase() ?? "OFFLINE"}
            </span>
          </div>
        </div>
      </header>
      <GlassDock />
      <main id="content" tabIndex={-1}>
        <div key={pathname} className="page-flow">
          <Suspense fallback={<Pending />}>
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/feed" element={<Feed />} />
              <Route path="/incidents" element={<Incidents />} />
              <Route path="/map" element={<AttackMap />} />
              <Route path="/compare" element={<Compare />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      <footer>
        <RadioTower size={14} /> MIRSAD{" "}
        <span>Security Intelligence Platform</span>
      </footer>
    </div>
  );
}
const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 10000, refetchInterval: 60000 } },
});
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <SystemProvider>
          <Shell />
        </SystemProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
