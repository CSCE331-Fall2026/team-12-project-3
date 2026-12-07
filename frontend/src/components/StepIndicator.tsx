type StepIndicatorProps = { activeSteps: number }

const steps = [1, 2, 3]

/**
 * Decorative progress dots for the sign-in and role-selection flow.
 *
 * The indicator is hidden from assistive technology; screens provide their own accessible progress text.
 *
 * @component
 * @category Shared components
 * @param {Object} props - Component props.
 * @param {number} props.activeSteps - Number of steps to show as complete, from 0 to 3.
 * @returns {JSX.Element} The step indicator.
 */
export default function StepIndicator({ activeSteps }: StepIndicatorProps) {
  return (
    <div className="step-indicator" aria-hidden="true">
      {steps.map((step) => (
        <i key={step} className={step <= activeSteps ? 'active' : ''} />
      ))}
    </div>
  )
}
