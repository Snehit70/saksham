import { vi } from 'vitest';

export interface MockAIResponse {
  text: string;
}

export function createMockAI(responses: string[] | string) {
  let callCount = 0;
  const responseList = Array.isArray(responses) ? responses : [responses];

  return {
    generate: vi.fn(async () => {
      const response = responseList[callCount] || responseList[responseList.length - 1] || 'Default mock response';
      callCount++;
      return { text: response };
    }),
    stream: vi.fn(async () => {
      const response = responseList[callCount] || responseList[responseList.length - 1] || 'Default mock response';
      callCount++;
      // Return a simple async iterator for streaming
      return {
        async *[Symbol.asyncIterator]() {
          yield { textPart: response };
        },
        toAIStreamResponse: () => new Response(response)
      };
    })
  };
}
