// The at-a-glance table at the top of a report.
export function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="facts">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

// One root-cause investigation, always in the same order.
export function Finding({ title, symptom, measured, cause, fix, verified }: {
  title: string;
  symptom: string;
  measured: string;
  cause: string;
  fix: string;
  verified?: string;
}) {
  const rows: [string, string | undefined][] = [
    ['Symptom', symptom],
    ['Measured', measured],
    ['Cause', cause],
    ['Fix', fix],
    ['Check', verified],
  ];
  return (
    <section className="finding">
      <h3>{title}</h3>
      <dl>
        {rows.map(([k, v]) =>
          v ? (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ) : null,
        )}
      </dl>
    </section>
  );
}
