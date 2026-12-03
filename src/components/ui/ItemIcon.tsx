import { Cross, Flashlight, Shirt, Soup, Umbrella, Wind } from 'lucide-react'
import type { Item } from '../../types/game'
import { SafeImage } from './SafeImage'

const icons = { medical: Cross, flashlight: Flashlight, shirt: Shirt, food: Soup, umbrella: Umbrella, mask: Wind }
export function ItemIcon({ item, photo = false }: { item: Item; photo?: boolean }) {
  const Icon = icons[item.icon as keyof typeof icons] ?? Umbrella
  return <span className="item-icon">{photo && item.image ? <SafeImage src={item.image} alt={item.shortName} fallback={<Icon />} /> : <Icon aria-hidden="true" />}</span>
}
