import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { prisma } from '../plugins/prisma.js';

const todoSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    title: { type: 'string', minLength: 1, maxLength: 255 },
    description: { type: 'string', nullable: true },
    done: { type: 'boolean' },
    userId: { type: 'string', format: 'uuid' },
    createdAt: { type: 'string' },
    updatedAt: { type: 'string' },
  },
  required: ['id', 'title', 'done', 'userId', 'createdAt', 'updatedAt'],
};

const createTodoSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', minLength: 1, maxLength: 255 },
    description: { type: 'string' },
  },
  required: ['title'],
};

const updateTodoSchema = {
  type: 'object',
  properties: {
    title: { type: 'string', minLength: 1, maxLength: 255 },
    description: { type: 'string', nullable: true },
    done: { type: 'boolean' },
  },
};

const todoParamsSchema = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
  },
  required: ['id'],
};

const querySchema = {
  type: 'object',
  properties: {
    page: { type: 'integer', minimum: 1, default: 1 },
    limit: { type: 'integer', minimum: 1, maximum: 100, default: 10 },
    done: { type: 'boolean' },
  },
};

const todoResponseSchema = {
  200: todoSchema,
  404: { type: 'object', properties: { message: { type: 'string' } }, required: ['message'] },
};

const todoArrayResponseSchema = {
  200: {
    type: 'array',
    items: todoSchema,
  },
};

const createResponseSchema = {
  201: todoSchema,
};

const deleteResponseSchema = {
  204: { type: 'null' },
  404: { type: 'object', properties: { message: { type: 'string' } }, required: ['message'] },
};

export async function todoRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/',
    {
      schema: {
        querystring: querySchema,
        response: todoArrayResponseSchema,
      },
    },
    async request => {
      const {
        page = 1,
        limit = 10,
        done,
      } = request.query as { page?: number; limit?: number; done?: boolean };
      const userId = '02e1063b-6f6b-4674-9105-add0380e20a7';

      const where = { userId, ...(done !== undefined ? { done } : {}) };

      const data = await prisma.todo.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      });

      return data;
    }
  );

  server.post(
    '/',
    {
      schema: {
        body: createTodoSchema,
        response: createResponseSchema,
      },
    },
    async (request, reply) => {
      const userId = '02e1063b-6f6b-4674-9105-add0380e20a7';
      const body = request.body as { title: string; description?: string };
      const todo = await prisma.todo.create({
        data: { ...body, userId },
      });
      return reply.code(201).send(todo);
    }
  );

  server.get(
    '/:id',
    {
      schema: {
        params: todoParamsSchema,
        response: todoResponseSchema,
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const todo = await prisma.todo.findUnique({
        where: { id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      return todo;
    }
  );

  server.patch(
    '/:id',
    {
      schema: {
        params: todoParamsSchema,
        body: updateTodoSchema,
        response: todoResponseSchema,
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const todo = await prisma.todo.findUnique({
        where: { id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });

      const body = request.body as { title?: string; description?: string | null; done?: boolean };
      const updated = await prisma.todo.update({
        where: { id },
        data: body,
      });
      return updated;
    }
  );

  server.delete(
    '/:id',
    {
      schema: {
        params: todoParamsSchema,
        response: deleteResponseSchema,
      },
    },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const todo = await prisma.todo.findUnique({
        where: { id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });

      await prisma.todo.delete({ where: { id } });
      return reply.code(204).send(null);
    }
  );
}
