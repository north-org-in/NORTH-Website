// Keep loading UI local to this dynamic page. A root loading boundary can
// commit HTTP 200 before a missing content slug resolves to notFound().
export default function Loading(){return <div className="container section" role="status" aria-label="Loading page"><div className="skeleton skeleton-title"/><div className="skeleton"/><div className="skeleton"/><span className="sr-only">Loading page…</span></div>}
