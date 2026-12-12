import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PriorityIndicator, StatusBadge } from './Badges';

describe('badges', () => {
  it('renders the stage label', () => {
    render(<StatusBadge status="interview" />);
    expect(screen.getByText('Interview')).toBeInTheDocument();
  });

  it('renders nothing for an unknown stage', () => {
    const { container } = render(<StatusBadge status="ghosted" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('announces priority to screen readers', () => {
    render(<PriorityIndicator priority="high" />);
    expect(screen.getByText('High priority')).toBeInTheDocument();
  });
});
