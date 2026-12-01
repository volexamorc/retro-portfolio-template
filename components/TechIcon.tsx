import type { ComponentType } from "react";
import {
  SiAmazonwebservices,
  SiDbt,
  SiDuckdb,
  SiGooglebigquery,
  SiGoogledatastudio,
  SiPostgresql,
  SiPowerbi,
  SiPython,
  SiTableau,
} from "react-icons/si";
import { normalizeTag, techFor } from "@/config/tech";

const GLYPHS: Record<string, ComponentType<{ size?: number }>> = {
  python: SiPython,
  postgresql: SiPostgresql,
  "power bi": SiPowerbi,
  tableau: SiTableau,
  dbt: SiDbt,
  duckdb: SiDuckdb,
  bigquery: SiGooglebigquery,
  "google data studio": SiGoogledatastudio,
  aws: SiAmazonwebservices,
};

// round white badge with the tool logo. Shows nothing if the tag has no logo.
export default function TechIcon({ tag, size = 44 }: { tag: string; size?: number }) {
  const info = techFor(tag);
  const Glyph = GLYPHS[normalizeTag(tag)];
  if (!info || !Glyph) return null;
  return (
    <span aria-hidden className="tech-icon" style={{ width: size, height: size, color: info.ink }}>
      <Glyph size={Math.round(size * 0.56)} />
    </span>
  );
}
