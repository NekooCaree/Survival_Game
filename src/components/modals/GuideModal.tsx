import { Backpack, BookOpen, Footprints, Heart, Mountain, Trophy } from 'lucide-react'
import { Modal } from '../ui/Modal'

export function GuideModal({ onClose }: { onClose: () => void }) {
  return <Modal title="Panduan bermain" onClose={onClose} className="guide-modal">
    <span className="eyebrow">BUKU SAKU PETUALANG</span><h2>Ilmu adalah bekal terbaikmu.</h2>
    <p className="modal-subtitle">Selesaikan perjalanan dari basecamp ke puncak dengan kondisi tetap terjaga.</p>
    <div className="guide-steps">
      <article><BookOpen /><span>01</span><h3>Amati & pelajari</h3><p>Ketuk objek di alam atau Cari Perbekalan. Jawaban benar memberi item dan +100 poin; salah mengurangi 10 stamina.</p></article>
      <article><Backpack /><span>02</span><h3>Siapkan bekal</h3><p>Pakai P3K dan ransum dari tas untuk memulihkan kondisi. Perlengkapan dapat digunakan berulang saat menghadapi kejadian alam.</p></article>
      <article><Footprints /><span>03</span><h3>Lanjutkan langkah</h3><p>Setiap perpindahan pos: −18 stamina, −5 kehangatan, +50 poin. Hadapi cuaca dengan item yang sesuai.</p></article>
    </div>
    <div className="guide-notes"><p><Heart /><span>HP, stamina, atau suhu mencapai 0%? Ekspedisi berakhir. Suhu adalah indikator kehangatan permainan, bukan pengukuran medis.</span></p><p><Trophy /><span>Capai puncak untuk bonus sebesar jumlah sisa ketiga status. Kuis yang dilewati di pos lama tidak dapat diulang.</span></p></div>
    <button className="button primary" onClick={onClose}><Mountain />Siap berpetualang</button>
  </Modal>
}
