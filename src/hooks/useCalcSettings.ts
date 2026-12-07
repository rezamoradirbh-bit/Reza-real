import { useLiveQuery } from 'dexie-react-hooks';
import { loadCalcSettings, defaultCalcSettings } from '../utils/calculator';

export function useCalcSettings() {
  return useLiveQuery(loadCalcSettings) || defaultCalcSettings;
}
