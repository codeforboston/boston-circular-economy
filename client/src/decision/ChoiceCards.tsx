import { useId } from 'react';
import './decision.css';

export interface ChoiceCardItem {
  id: string;
  label: string;
  description?: string;
  hint?: string;
  disabled?: boolean;
}

export interface ChoiceCardsProps {
  choices: ChoiceCardItem[];
  value?: string | string[];
  onChange: (value: string | string[]) => void;
  selectionMode?: 'single' | 'multiple';
  ariaLabel: string;
}

export function ChoiceCards({
  choices,
  value,
  onChange,
  selectionMode = 'single',
  ariaLabel,
}: ChoiceCardsProps) {
  const selectedValues = Array.isArray(value) ? value : value ? [value] : [];
  const groupName = useId();

  const selectChoice = (id: string) => {
    if (selectionMode === 'single') {
      onChange(id);
      return;
    }
    onChange(
      selectedValues.includes(id)
        ? selectedValues.filter((item) => item !== id)
        : [...selectedValues, id],
    );
  };

  return (
    <fieldset className="choice-list">
      <legend className="visually-hidden">{ariaLabel}</legend>
      {choices.map((choice) => {
        const selected = selectedValues.includes(choice.id);
        return (
          <label
            className={`choice-card choice-card--${selectionMode} ${selected ? 'choice-card--selected' : ''}`}
            key={choice.id}
          >
            <input
              checked={selected}
              disabled={choice.disabled}
              name={groupName}
              onChange={() => selectChoice(choice.id)}
              type={selectionMode === 'single' ? 'radio' : 'checkbox'}
              value={choice.id}
            />
            <span aria-hidden="true" className="choice-card__control">
              {selected && <span className="choice-card__mark" />}
            </span>
            <span>
              <span className="choice-card__title">{choice.label}</span>
              {choice.description && (
                <span className="choice-card__description">{choice.description}</span>
              )}
              {choice.hint && <span className="choice-card__hint">{choice.hint}</span>}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
