import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMockAI } from '@/test/mocks/ai';
import React from 'react';

const TestComponent = () => <div>Hello Test World</div>;

describe('Test Infrastructure', () => {
  it('renders a React component correctly', () => {
    render(<TestComponent />);
    expect(screen.getByText('Hello Test World')).toBeInTheDocument();
  });

  it('mocks AI responses correctly', async () => {
    const mockAI = createMockAI({ text: 'AI response' }.text);
    const result = await mockAI.generate();
    expect(result.text).toBe('AI response');
  });

  it('supports streaming mocks', async () => {
    const mockAI = createMockAI('Stream response');
    const stream = await mockAI.stream();
    
    let fullResponse = '';
    for await (const chunk of stream) {
      if (chunk.textPart) {
        fullResponse += chunk.textPart;
      }
    }
    
    expect(fullResponse).toBe('Stream response');
  });
});
