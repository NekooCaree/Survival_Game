import { Backpack, Check, PackageOpen, ShieldCheck } from 'lucide-react'
import { items } from '../../data'
import { canUseItem, inventoryCount } from '../../lib/gameEngine'
import type { GameState, ItemId } from '../../types/game'
import { Modal } from '../ui/Modal'
import { ItemIcon } from '../ui/ItemIcon'
import { StatMeters } from './StatusBar'

export function InventoryDrawer({ state, onUse, onClose }: { state: GameState; onUse: (id: ItemId) => void; onClose: () => void }) {
  const owned = items.filter(item => (state.inventory[item.id] ?? 0) > 0)
  return <Modal title="Tas Survival" onClose={onClose} className="inventory-modal"><div className="inventory-heading"><span className="eyebrow"><Backpack /> PERBEKALAN PENDAKI</span><h2>Tas Survival <span>{inventoryCount(state)} item</span></h2></div><StatMeters stats={state.stats} />
    <div className="inventory-list">{owned.length ? owned.map(item => <article className="inventory-item" key={item.id}><ItemIcon item={item} photo /><div className="inventory-description"><div><h3>{item.name}</h3><span>×{state.inventory[item.id]}</span></div><p>{item.description}</p><small>{item.type === 'consumable' ? 'SEKALI PAKAI' : 'PERLENGKAPAN · DAPAT DIPAKAI ULANG'}</small></div>{item.type === 'consumable' ? <button className="button small-button" disabled={!canUseItem(state, item.id)} onClick={() => onUse(item.id)}>{canUseItem(state, item.id) ? 'Pakai' : <><Check />Penuh</>}</button> : <span className="equipment-label"><ShieldCheck />Siap</span>}</article>) : <div className="empty-state"><PackageOpen /><h3>Petualangan baru, tas masih kosong.</h3><p>Jawab tantangan IPA lewat Cari Perbekalan untuk mengumpulkan item pertamamu.</p><button className="button primary" onClick={onClose}>Kembali menjelajah</button></div>}</div>
    <p className="inventory-note" role="status">{state.notice}</p>
  </Modal>
}
