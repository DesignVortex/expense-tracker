import React from 'react';

const DEFAULT_OPTIONS = ['Today', 'This week', 'This month', 'This year'];

export const TimeFilter = ({
  activeFilter = 'This month',
  onChange,
  options = DEFAULT_OPTIONS,
}) => {
  return (
    <div className="ef-segmented" role="tablist" aria-label="Time period">
      {options.map((filter) => {
        const isActive = activeFilter === filter;
        return (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(filter)}
            className={`ef-segmented-btn ${isActive ? 'is-active' : ''}`}
          >
            {filter}
          </button>
        );
      })}
    </div>
  );
};
