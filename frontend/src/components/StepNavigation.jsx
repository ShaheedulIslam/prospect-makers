export default function StepNavigation({ canContinue = true }) {
  const { goNext, goBack, isFirst, isLast } = useJourney()

  return (
    <div className="step-navigation">
      <h1>testing</h1>
    </div>
  )
}
