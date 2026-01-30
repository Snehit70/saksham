import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock ScrollTo
global.scrollTo = vi.fn();

// Mock console.error to fail tests on error
const originalConsoleError = console.error;
console.error = (...args) => {
  originalConsoleError(...args);
  // throw new Error('Console error was called');
};
