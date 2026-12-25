import { useSyncExternalStore } from 'react';

const subscribe = (listener: () => void) => {
  addEventListener('hashchange', listener);
  return () => removeEventListener('hashchange', listener);
};
export const useRoute = () => useSyncExternalStore(subscribe, () => decodeURIComponent(location.hash.slice(1)) || 'progress');
