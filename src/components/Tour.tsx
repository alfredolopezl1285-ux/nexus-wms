import { useEffect, useRef } from 'react';
import { TOUR_STEPS } from '../data/tour';
import { Icon } from './Icon';

interface TourProps {
  step: number; // 1-based
  onStep: (step: number) => void;
  onClose: () => void;
}

/** Mobile onboarding walkthrough shown as a bottom sheet. */
export function Tour({ step, onStep, onClose }: TourProps) {
  const t = TOUR_STEPS[step - 1];
  const total = TOUR_STEPS.length;
  const nextRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    nextRef.current?.focus();
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      <div className="tour__top">
        <span className="tour__step">
          PASO {step} DE {total}
        </span>
        <button type="button" className="tour__close" aria-label="Cerrar recorrido" onClick={onClose}>
          <Icon name="close" size={18} strokeWidth={2.2} />
        </button>
      </div>
      <h2 id="tour-title">{t.title}</h2>
      <p>{t.text}</p>
      <div className="tour__tip">
        <Icon name="sparkle" size={18} style={{ marginTop: 1 }} />
        <span>{t.tip}</span>
      </div>
      <div className="tour__dots" aria-hidden="true">
        {TOUR_STEPS.map((_, i) => (
          <span key={i} className={[i + 1 <= step ? 'on' : '', i + 1 === step ? 'current' : ''].join(' ')} />
        ))}
      </div>
      <div className="tour__actions">
        <button type="button" className="tour__back" onClick={() => (step === 1 ? onClose() : onStep(step - 1))}>
          {step === 1 ? 'Omitir' : 'Atrás'}
        </button>
        <button
          ref={nextRef}
          type="button"
          className="tour__next"
          onClick={() => (step === total ? onClose() : onStep(step + 1))}
        >
          {step === 1 ? 'Empezar recorrido' : step === total ? 'Terminar' : 'Siguiente'}
        </button>
      </div>
    </div>
  );
}
