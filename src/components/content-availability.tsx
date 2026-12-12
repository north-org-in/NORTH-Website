export function ContentAvailability({status}:{status:string}) {
  return status==='unavailable' ? <p className="info-note" role="status">Content updates are temporarily unavailable. Existing information is shown; please try again shortly.</p> : null;
}
