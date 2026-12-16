// this component lives at the bottom of the page 
// it is the shared back / continue buttons
// this is just the frontend components and the actual routing functionality is dealt with in the journeylayout jsx page

import { useOutletContext } from 'react-router'

// a page such as the finances location or results page will use this component
// that page will control whether the user is allowed to continue or not, by default we will set to true
export default function StepNavigation({ canContinue = true }) {
    // the journey layout component is wrapped in an outlet tag so has access to any functionality passed to it
    // goback and gonext are defined in journey layout and passed down to here
  const { goNext, goBack, isFirst, isLast } = useOutletContext()

  return (
    <div className="step-navigation">
      <h1>testing</h1>
    </div>
  )
}
