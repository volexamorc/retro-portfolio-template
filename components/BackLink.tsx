import Link from "next/link";

const TONES = {
  light: "text-neutral-500 hover:text-neutral-900",
  dark: "text-neutral-400 hover:text-white",
  // dark text on a white page
  ink: "text-neutral-900 hover:text-neutral-500",
} as const;

type Props = {
  // light: grey text on white pages. dark: for black pages. ink: dark text on white pages.
  tone: keyof typeof TONES;
  mono?: boolean;
};

// the "back" link at the top of inner pages
export default function BackLink({ tone, mono = false }: Props) {
  return (
    <Link
      href="/"
      // extra padding makes a bigger tap area
      className={`-my-3 inline-flex items-center gap-2 py-3 pr-4 text-sm ${TONES[tone]} transition-colors active:opacity-60${mono ? " font-mono" : ""}`}
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
      back
    </Link>
  );
}
