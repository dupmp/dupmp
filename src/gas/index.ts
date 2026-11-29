import { GS_BACKEND_FILES, type GasFileEntry } from './gsBackendFiles';
import { HTML_SHELL_FILES } from './htmlShellFiles';
import { HTML_COMPONENT_FILES } from './htmlComponentFiles';
import { HTML_SCRIPT_FILES } from './htmlScriptFile';

export type { GasFileEntry };

export const ALL_GAS_FILES: GasFileEntry[] = [
  ...GS_BACKEND_FILES,
  ...HTML_SHELL_FILES,
  ...HTML_COMPONENT_FILES,
  ...HTML_SCRIPT_FILES
];
