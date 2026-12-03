import { useState } from 'react'
import { Medal, Mountain, Trophy, UserRound } from 'lucide-react'
import type { Grade, Student } from '../../types/game'
import { Modal } from '../ui/Modal'

export function LeaderboardModal({ students, currentStudent, onClose }: { students: Student[]; currentStudent: Student | null; onClose: () => void }) {
  const [grade, setGrade] = useState<Grade | 'all'>(currentStudent?.grade ?? 'all')
  const ranked = students.filter(student => (grade === 'all' || student.grade === grade) && student.expeditions > 0).sort((a, b) => b.bestScore - a.bestScore || b.victories - a.victories || a.username.localeCompare(b.username))
  return <Modal title="Papan Peringkat Kelas" onClose={onClose} className="leaderboard-modal">
    <span className="eyebrow"><Trophy /> JEJAK PARA PETUALANG</span><h2>Papan Peringkat Kelas</h2><p className="modal-subtitle">Skor terbaik siswa yang bermain di perangkat dan browser ini.</p>
    <div className="filter-tabs" aria-label="Filter kelas">{(['all', 7, 8, 9] as const).map(value => <button key={value} aria-pressed={grade === value} onClick={() => setGrade(value)}>{value === 'all' ? 'Semua kelas' : `Kelas ${value}`}</button>)}</div>
    <div className="leaderboard-list">
      {ranked.length ? <table><thead><tr><th scope="col">#</th><th scope="col">Petualang</th><th scope="col">Ekspedisi</th><th scope="col">Skor terbaik</th></tr></thead><tbody>{ranked.map((student, index) => <tr key={student.username} className={student.username === currentStudent?.username ? 'own-row' : ''}><td>{index < 3 ? <Medal className={`medal medal-${index}`} /> : String(index + 1).padStart(2, '0')}</td><td><span className="student-name">{student.username}{student.username === currentStudent?.username && <small>Kamu</small>}</span><small>Kelas {student.grade}</small></td><td>{student.expeditions}</td><td>{student.bestScore.toLocaleString('id-ID')}</td></tr>)}</tbody></table> : <div className="empty-state"><Mountain /><h3>Jejak pertama menantimu.</h3><p>Selesaikan satu ekspedisi untuk mencatatkan namamu di sini.</p></div>}
    </div>
    <p className="leaderboard-note"><UserRound />Akun lokal tanpa password. Gunakan nama petualang yang unik.</p>
  </Modal>
}
