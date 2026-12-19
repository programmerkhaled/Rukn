// Small section label used across pages: "(01) —— Label". Digits stay Latin (lang="en").
export function SectionLabel({ index, as: Tag = "p", id, className = "", children }) {
  return (
    <Tag id={id} className={`flex items-center gap-[0.6em] text-nav ${className}`}>
      <span lang="en">({String(index).padStart(2, "0")})</span>
      <span aria-hidden="true" className="h-px w-[3em] bg-stone" />
      <span>{children}</span>
    </Tag>
  );
}
