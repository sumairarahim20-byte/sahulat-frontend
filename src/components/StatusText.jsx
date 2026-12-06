import { getStatusAppearance } from '../utils/formatters.js';

export function StatusText({ status }) {
  const style = getStatusAppearance(status);
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
