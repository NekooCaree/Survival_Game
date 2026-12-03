import { Check, Flag, Mountain, Tent, Trees, Waves } from 'lucide-react'
import { nodes } from '../../data'

const icons = [Tent, Trees, Waves, Mountain, Flag]
export function RouteProgress({ current = -1, detailed = false }: { current?: number; detailed?: boolean }) {
  return <ol className={`route-progress ${detailed ? 'route-detailed' : ''}`} aria-label="Rute pendakian">
    {nodes.map((node, index) => {
      const Icon = index < current ? Check : icons[index]
      return <li key={node.id} className={`${index === current ? 'current' : ''} ${index < current ? 'completed' : ''}`} aria-current={index === current ? 'step' : undefined}>
        <span className="route-marker"><Icon /></span><span className="route-label">{detailed && <small>0{index + 1}</small>}<span className="route-name">{node.shortName}</span><span className="route-name-mobile">{index === 0 ? 'Awal' : index === 4 ? 'Puncak' : `Pos ${index}`}</span></span>
      </li>
    })}
  </ol>
}
