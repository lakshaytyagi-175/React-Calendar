import { useRef } from 'react';

// Tracks how many times the component using this hook has rendered.
// Purely a teaching/debugging aid to visualize the effect of
// React.memo / useMemo / useCallback on re-render frequency.
export function useRenderCount() {
  const count = useRef(0);
  count.current += 1;
  return count.current;
}
