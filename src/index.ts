import Fastify from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { todoRoutes } from './routes/todos.js';
import { prisma } from './plugins/prisma.js';

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport:
      process.env.NODE_ENV !== 'production'
        ? {
            target: 'pino-pretty',
            options: { colorize: true },
          }
        : undefined,
  },
}).withTypeProvider<ZodTypeProvider>();

await app.register(helmet);
await app.register(cors, { origin: true });

await app.register(swagger, {
  openapi: {
    info: { title: 'API Template', version: '1.0.0' },
  },
});
await app.register(swaggerUi, { routePrefix: '/docs' });

app.get('/health', async () => ({ status: 'ok', timestamp: new Date().toISOString() }));

await app.register(todoRoutes, { prefix: '/api/todos' });

const PORT = Number(process.env.PORT) || 3333;
const HOST = process.env.HOST || '0.0.0.0';

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`🚀 Server running at http://${HOST}:${PORT}`);
  console.log(`📚 Swagger docs at http://${HOST}:${PORT}/docs`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}

process.on('SIGTERM', async () => {
  await app.close();
  await prisma.$disconnect();
});
