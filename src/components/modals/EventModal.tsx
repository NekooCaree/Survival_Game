import { ArrowRight, CloudFog, CloudRain, Footprints, ShieldCheck, TriangleAlert } from 'lucide-react'
import type { GameState, ItemId, NatureEvent } from '../../types/game'
import { itemById } from '../../data'
import { Modal } from '../ui/Modal'
import { ItemIcon } from '../ui/ItemIcon'

const statNames = { hp: 'HP', stamina: 'Stamina', temperature: 'Suhu' }
export function EventModal({ event, inventory, onResolve }: { event: NatureEvent; inventory: GameState['inventory']; onResolve: (itemId?: ItemId) => void }) {
  const solution = event.solutionItemIds.find(id => (inventory[id] ?? 0) > 0)
  const Icon = event.visualEffect === 'rain' ? CloudRain : event.visualEffect === 'fog' ? CloudFog : Footprints
  return <Modal title="Tantangan alam" className="event-modal">
    <div className="event-visual"><div className="event-icon"><Icon /></div><span className="eyebrow">ALAM PUNYA TANTANGANNYA</span><h2>{event.name}</h2><p>{event.description}</p><div className="event-science"><BookNote />{event.scienceNote}</div></div>
    <div className="event-response"><span className="eyebrow">TENTUKAN LANGKAHMU</span><h3>{solution ? 'Bekalmu siap membantu.' : 'Ada bekal yang belum tersedia.'}</h3><div className="required-items">{event.solutionItemIds.map(id => <div className={`required-item ${(inventory[id] ?? 0) > 0 ? 'owned' : ''}`} key={id}><ItemIcon item={itemById[id]} /><div><strong>{itemById[id].name}</strong><small>{(inventory[id] ?? 0) > 0 ? 'Tersedia di tasmu' : 'Belum ada di tas'}</small></div>{(inventory[id] ?? 0) > 0 && <ShieldCheck />}</div>)}</div>
      {solution ? <><p className="event-safe"><ShieldCheck />Lewati tantangan tanpa pengurangan status.{itemById[solution].type === 'consumable' ? ' Satu item akan digunakan.' : ' Perlengkapan tetap di tas.'}</p><button className="button primary event-use" onClick={() => onResolve(solution)}><span>Gunakan {itemById[solution].name}{event.id === 'evt_asap_belerang' && <small>dan segera jauhi kawah</small>}</span><ArrowRight /></button></> : <><div className="penalty-warning"><TriangleAlert /><div><strong>Kondisi akan berkurang</strong><span>{Object.entries(event.failPenalty).map(([key, amount]) => `${statNames[key as keyof typeof statNames]} ${amount}`).join(' · ')}</span></div></div><button className="button danger-button" onClick={() => onResolve()}><span>Bertahan Tanpa Alat{event.id === 'evt_asap_belerang' && <small>Segera menjauh menuju udara bersih</small>}</span><ArrowRight /></button></>}
    </div>
  </Modal>
}
function BookNote() { return <span className="science-note-label">CATATAN IPA</span> }
