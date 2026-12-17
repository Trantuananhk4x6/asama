export function Smoke({ dark = false }: { dark?: boolean }) {
  return (
    <div aria-hidden className={`smoke${dark ? " smoke-dark" : ""}`}>
      <i />
      <i />
      <i />
    </div>
  );
}
