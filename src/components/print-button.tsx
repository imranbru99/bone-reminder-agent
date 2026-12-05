"use client";

export function PrintButton({ label = "Print this card" }: { label?: string }) {
  return (
    <button className="btn btn-ghost no-print" type="button" onClick={() => window.print()}>
      {label}
    </button>
  );
}
