import { Check } from 'lucide-react';

const STEPS = ['Flight', 'Passengers', 'Seats', 'Payment', 'Confirmed'];

export default function BookingStepper({ currentStep = 1 }) {
  return (
    <div className="stepper no-print">
      {STEPS.map((label, idx) => {
        const stepNum = idx + 1;
        const isDone = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        return (
          <div
            key={label}
            className={`step-item ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}
          >
            <span className="step-num">{isDone ? <Check size={14} /> : stepNum}</span>
            <span>{label}</span>
            {idx < STEPS.length - 1 && (
              <span style={{ color: '#cbd5e1', marginLeft: 4 }}>—</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
