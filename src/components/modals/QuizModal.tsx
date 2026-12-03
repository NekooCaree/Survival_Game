import { ArrowRight, BookOpen, Check, CircleCheck, CircleX, Gift, Sparkles } from 'lucide-react'
import type { Question } from '../../types/game'
import { itemById } from '../../data'
import { Modal } from '../ui/Modal'
import { ItemIcon } from '../ui/ItemIcon'

export function QuizModal({ question, selectedIndex, onAnswer, onContinue, onClose }: { question: Question; selectedIndex: number | null; onAnswer: (index: number) => void; onContinue: () => void; onClose: () => void }) {
  const answered = selectedIndex !== null
  const correct = selectedIndex === question.correctIndex
  const reward = itemById[question.rewardItemId]
  return <Modal title="Tantangan IPA" onClose={answered ? undefined : onClose} className={`quiz-modal ${answered ? 'quiz-answered' : ''}`}>
    <div className="quiz-question"><span className="eyebrow"><BookOpen /> TANTANGAN IPA SMP</span><div className="topic-badges"><span>{question.topic}</span><span>{question.difficulty}</span></div><h2>{question.question}</h2>
      <div className="quiz-reward"><ItemIcon item={reward} photo /><div><small><Gift /> BEKAL JIKA BENAR</small><strong>{reward.name}</strong><span>+100 poin ekspedisi</span></div></div>
      <p className="quiz-hint"><Sparkles />Pakai pengetahuanmu sebagai bekal bertahan.</p>
    </div>
    <div className="quiz-answers"><span className="eyebrow">{answered ? 'HASIL PENGAMATANMU' : 'PILIH SATU JAWABAN YANG TEPAT'}</span>
      <div className="answer-options">{question.options.map((option, index) => answered && index !== selectedIndex && index !== question.correctIndex ? null : <button key={option} disabled={answered} onClick={() => onAnswer(index)} className={`answer-option ${answered && index === question.correctIndex ? 'answer-correct' : ''} ${answered && index === selectedIndex && !correct ? 'answer-wrong' : ''}`}><span className="option-letter">{'ABCD'[index]}</span><span>{option}</span>{answered && index === question.correctIndex && <Check />}{answered && index === selectedIndex && !correct && <CircleX />}</button>)}</div>
      {answered ? <div className="answer-feedback" aria-live="polite"><div className={`answer-result ${correct ? 'result-correct' : 'result-wrong'}`}>{correct ? <CircleCheck /> : <CircleX />}<strong>{correct ? 'Tepat sekali! +100 poin' : 'Belum tepat. Stamina −10'}</strong></div><div className="explanation"><h3>Pembahasan IPA</h3><p>{question.explanation}</p></div><button className="button primary" onClick={onContinue}>Lanjutkan<ArrowRight /></button></div> : <p className="answer-note">Tidak perlu terburu-buru. Amati, pikirkan, lalu jawab.</p>}
    </div>
  </Modal>
}
