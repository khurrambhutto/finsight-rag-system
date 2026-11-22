/** The auditor's tick: FinSight's mark for a figure checked against its source page. */
export function Tick({ size = 14, draw = false }: { size?: number; draw?: boolean }) {
  return (
    <svg className={draw ? 'tick tick-draw' : 'tick'} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M2.5 8.6c1.2.9 2.3 2.2 3.2 3.9C7.6 8.2 10.4 4.9 13.6 2.6" pathLength={1} />
    </svg>
  );
}
