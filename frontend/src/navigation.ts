import {
  Activity,
  GitCompareArrows,
  Globe2,
  Layers3,
  LayoutGrid,
} from "lucide-react";
export const destinations = [
  ["/", "Overview", LayoutGrid, "overview"],
  ["/feed", "Live Feed", Activity, "feed"],
  ["/incidents", "Incidents", Layers3, "incidents"],
  ["/map", "Attack Map", Globe2, "map"],
  ["/compare", "Compare", GitCompareArrows, "compare"],
] as const;
export type Scene = (typeof destinations)[number][3];
export const destinationFor = (path: string) =>
  destinations.find((d) => d[0] === path) ?? destinations[0];
