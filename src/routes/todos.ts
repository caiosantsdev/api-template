import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { z } from 'zod';
import { prisma } from '../plugins/prisma.js';

const todoSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(255),
  description: z.string().optional().nullable(),
  done: z.boolean(),
  userId: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

const createTodoSchema = z.object({
  title: z.string().min(1).max(255),
  description: z.string().optional(),
});

const updateTodoSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().optional().nullable(),
  done: z.boolean().optional(),
});

export async function todoRoutes(app: FastifyInstance) {
  const server = app.withTypeProvider<ZodTypeProvider>();

  server.get(
    '/',
    {
      schema: {
        querystring: z.object({
          page: z.coerce.number().int().positive().default(1),
          limit: z.coerce.number().int().positive().max(100).default(10),
          done: z.coerce.boolean().optional(),
        }),
        response: {
          200: z.object({
            data: z.array(todoSchema),
            meta: z.object({
              page: z.number(),
              limit: z.number(),
              total: z.number(),
              totalPages: z.number(),
            }),
          }),
        },
      },
    },
    async request => {
      const { page, limit, done } = request.query;
      const userId = 'temp-user-id'; // TODO: get from auth

      const where = { userId, ...(done !== undefined ? { done } : {}) };

      const [data, total] = await Promise.all([
        prisma.todo.findMany({
          where,
          skip: (page - 1) * limit,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.todo.count({ where }),
      ]);

      return {
        data,
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }
  );

  server.post(
    '/',
    {
      schema: {
        body: createTodoSchema,
        response: {
          201: todoSchema,
        },
      },
    },
    async (request, reply) => {
      const userId = 'temp-user-id'; // TODO: get from auth
      const todo = await prisma.todo.create({
        data: { ...request.body, userId },
      });
      return reply.code(201).send(todo);
    }
  );

  server.get(
    '/:id',
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        response: {
          200: todoSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const todo = await prisma.todo.findUnique({
        where: { id: request.params.id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });
      return todo;
    }
  );

  server.patch(
    '/:id',
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        body: updateTodoSchema,
        response: {
          200: todoSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const todo = await prisma.todo.findUnique({
        where: { id: request.params.id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });

      const updated = await prisma.todo.update({
        where: { id: request.params.id },
        data: request.body,
      });
      return updated;
    }
  );

  server.delete(
    '/:id',
    {
      schema: {
        params: z.object({ id: z.string().uuid() }),
        response: {
          204: z.null(),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const todo = await prisma.todo.findUnique({
        where: { id: request.params.id },
      });
      if (!todo) return reply.code(404).send({ message: 'Todo not found' });

      await prisma.todo.delete({ where: { id: request.params.id } });
      return reply.code(204).send(null);
    }
  );
}
