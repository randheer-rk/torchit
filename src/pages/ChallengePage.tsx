import { Link, useParams } from 'react-router-dom'
import { challengeById } from '../data'
import { ChallengeView } from '../components/Challenge'
import { NotFound } from './NotFound'

export function ChallengePage() {
  const { challengeId } = useParams()
  const challenge = challengeId ? challengeById.get(challengeId) : undefined
  if (!challenge) return <NotFound />

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/challenges" className="text-sm text-slate-500 hover:text-[var(--brand)]">
        ← All challenges
      </Link>
      <div className="mt-4">
        <ChallengeView challenge={challenge} />
      </div>
    </div>
  )
}
