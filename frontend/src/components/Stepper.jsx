import { Link } from 'react-router'
import { STEPS } from '../journey/steps'
import './Stepper.css'

// this component is the navigation bar of the three steps. they are each a circle and there is a line running through the middle
// and depending on the stage we are at and if a stage has been completed
// the circles will look different
// so we define three states: current, complete, upcoming
// in the css we have different designs for each of these

// this function says: for each step is it current, complete or upcming?
function statusOf(i, currentIndex, furthestIndex) {
  if (i === currentIndex) return 'current'
  return i <= furthestIndex ? 'complete' : 'upcoming'
}

export default function Stepper({ currentIndex, furthestIndex }) {
  return (
    <nav aria-label="Progress">
      <ol className="stepper">
        {STEPS.map((step, i) => {
          const status = statusOf(i, currentIndex, furthestIndex)
          return (
            <li key={step.id}
                className={`stepper__step stepper__step--${status}`}
                aria-current={status === 'current' ? 'step' : undefined}>
              {status === 'complete'
                ? <Link to={step.path}>{step.label}</Link>
                : <span>{step.label}</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}