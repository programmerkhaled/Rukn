import { PageEnter } from "@/components/transition/PageEnter";

// Page entry (AGENTS.md §5.6): remounts on navigation; PageEnter lets the
// transition layer leave once the new page is in place.
export default function Template({ children }) {
  return <PageEnter>{children}</PageEnter>;
}
