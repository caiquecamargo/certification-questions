import { config } from '@vue/test-utils';
import { beforeEach } from 'vitest';

// Mock definePage for testing
(globalThis as any).definePage = () => {};

// Global test setup
beforeEach(() => {
  // Reset any global state before each test
});

// Configure Vue Test Utils globally
config.global.stubs = {
  // Add global component stubs if needed
};
