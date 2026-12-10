import { STUDIO_TEMPLATES_PART_A } from './studio-templates-a';
import { STUDIO_TEMPLATES_PART_B } from './studio-templates-b';
import type { StudioTemplatePreset } from './studio-templates-types';

export type { StudioCategory, StudioTemplatePreset } from './studio-templates-types';
export { STUDIO_CATEGORIES } from './studio-templates-types';

export const STUDIO_TEMPLATES: readonly StudioTemplatePreset[] = [
  ...STUDIO_TEMPLATES_PART_A,
  ...STUDIO_TEMPLATES_PART_B,
];
