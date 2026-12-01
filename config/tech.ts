// Tool names that get a logo. A tag must match a name below (capitals and extra spaces don't matter).
// Other tags, like "Logistic Regression", show as plain text.
// "mentions" are words that must appear in the project text. e2e/tech.spec.ts checks this.
type TechInfo = {
  label: string;
  // logo color on the white circle
  ink: string;
  mentions: string[];
};

export const normalizeTag = (tag: string) => tag.trim().toLowerCase().replace(/\s+/g, " ");

const TECH: ReadonlyMap<string, TechInfo> = new Map<string, TechInfo>([
  ["python", { label: "Python", ink: "#3776AB", mentions: ["python"] }],
  ["postgresql", { label: "PostgreSQL", ink: "#4169E1", mentions: ["postgresql"] }],
  ["power bi", { label: "Power BI", ink: "#E8B900", mentions: ["power bi"] }],
  ["tableau", { label: "Tableau", ink: "#E97627", mentions: ["tableau"] }],
  ["dbt", { label: "dbt", ink: "#FF694B", mentions: ["dbt"] }],
  ["duckdb", { label: "DuckDB", ink: "#1C1A17", mentions: ["duckdb"] }],
  ["bigquery", { label: "BigQuery", ink: "#669DF6", mentions: ["bigquery"] }],
  // the project text uses the old name, Data Studio
  ["google data studio", { label: "Google Data Studio", ink: "#4285F4", mentions: ["data studio"] }],
  ["aws", { label: "AWS", ink: "#FF9900", mentions: ["aws", "amazon web services"] }],
]);

export const techFor = (tag: string): TechInfo | null => TECH.get(normalizeTag(tag)) ?? null;
