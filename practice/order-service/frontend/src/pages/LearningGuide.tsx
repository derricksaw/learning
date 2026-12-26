import { Sparkles } from 'lucide-react'
import { Badge } from '../components/ui'
import practice from '../practice.json'

const repository = 'https://github.com/derricksaw/learning/blob/master/practice/order-service/'

const review: Record<string, string> = {
  '001': 'In review',
  '002': 'In review',
  '003': 'In review',
  '004': 'Done',
  '005': 'Done',
  '006': 'Done',
}

export default function LearningGuide() {
  return (
    <>
      <div className="info-strip">
        <Sparkles size={22} />
        <div>
          <strong>Pick a question. Predict the outcome. Check your reasoning.</strong>
          <p>
            Open the brief for the full task. Find the starter in your checkout under
            practice/order-service/.
          </p>
        </div>
      </div>
      <div className="lesson-list">
        {practice.map(({ id, title, target, before, task, check, brief }) => {
          const type = target.endsWith('.md')
            ? 'Worksheet'
            : target.endsWith('.py')
              ? 'Python'
              : 'Java'
          return (
            <section className="panel lesson" key={id} id={'exercise-' + id}>
              <span className="lesson-number">{id}</span>
              <div>
                <h2>{title}</h2>
                <p style={{ color: 'var(--ink)' }}>
                  {type} · {before}
                </p>
                <details>
                  <summary style={{ cursor: 'pointer', marginTop: 8 }}>Start here</summary>
                  <p style={{ color: 'var(--ink)' }}>{task}</p>
                  <p style={{ color: 'var(--ink)' }}>
                    <strong>Check your work</strong> · {check}
                  </p>
                  <p>
                    <code style={{ overflowWrap: 'anywhere', color: 'var(--ink)' }}>{target}</code>
                  </p>
                </details>
                <p>
                  <a
                    href={repository + 'requirements/' + brief}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Full brief
                  </a>
                  {' · '}
                  <a href={repository + target} target="_blank" rel="noopener noreferrer">
                    Open file
                  </a>
                </p>
              </div>
              <Badge tone={review[id] === 'Done' ? 'green' : 'amber'}>
                {review[id] ?? 'Ready'}
              </Badge>
            </section>
          )
        })}
      </div>
      <section className="panel guide-note">
        <h2>Where to work</h2>
        <p>
          For 007–011, keep the original V1 query and compare your V2 on the same data. For 016–020
          and 026–031, make a copy of the worksheet and answer each numbered TODO. The Python
          starters include sample data. For 032, start with the simulated refund preview.
        </p>
        <p>
          Find prerequisites, review status and acceptance criteria in the{' '}
          <a href={repository + 'requirements/README.md'} target="_blank" rel="noopener noreferrer">
            requirements index
          </a>
          . Work only with development data. Shipping labels, invoices and refunds are simulated.
        </p>
      </section>
    </>
  )
}
