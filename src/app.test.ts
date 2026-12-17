import { describe, it, expect } from 'vitest';

describe('API Template', () => {
  it('should have basic test setup working', () => {
    expect(1 + 1).toBe(2);
  });

  it('should validate todo schema structure', () => {
    const todo = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      title: 'Test todo',
      description: 'Test description',
      done: false,
      userId: '123e4567-e89b-12d3-a456-426614174001',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    expect(todo).toHaveProperty('id');
    expect(todo).toHaveProperty('title');
    expect(todo.done).toBe(false);
  });
});
