import type { Register } from '../types';
import { SegmentedToggle } from './SegmentedToggle';
import type { ToggleOption } from './SegmentedToggle';

const OPTIONS: ToggleOption<Register>[] = [
  { value: 'written', label: 'Written', title: 'Written Finnish (kirjakieli)' },
  { value: 'spoken', label: 'Spoken', title: 'Spoken Finnish (puhekieli), as people talk in everyday life' },
];

interface Props {
  value: Register;
  onChange: (value: Register) => void;
}

/** Switches a conversation between written and spoken Finnish. */
export function RegisterToggle(props: Props) {
  return <SegmentedToggle label="Language style" options={OPTIONS} compact {...props} />;
}
