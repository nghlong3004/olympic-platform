import type { HonorEquipment } from './honorEquipment';
import type { HonorItem } from './honorItem';

export interface HonorCollection {
  items: HonorItem[];
  equipped: HonorEquipment;
  history: string[];
}
