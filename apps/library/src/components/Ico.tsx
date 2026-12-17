// The gallery's icons come from the same file as the pieces (library/_shared/icons.json, IconMCP first).
import { Icon, type IconName } from '../../../../library/_shared/icons';

export const Ico = ({ name, className = '', label }: { name: IconName; className?: string; label?: string }) => (
  <Icon name={name} className={`ico ${className}`} {...(label ? { role: 'img', 'aria-label': label, 'aria-hidden': undefined } : {})} />
);
