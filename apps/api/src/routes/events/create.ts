import type { FastifyInstance } from 'fastify';
import { Event, type EventType, HttpError } from '../../types/index.ts';

export default async (app: FastifyInstance) => {
  app.post<{ Body: EventType }>(
    '/',
    {
      schema: {
        tags: ['Events'],
        body: Event,
        response: {
          '500': HttpError
        }
      }
    },
    async (request, reply) => {
      try {
        const result = await app.events.create(request.body);
        reply.header('location', `/events/${result.id}`);
        return reply.status(201).send();
      } catch (error) {
        app.log.error(error);
        throw new Error('Internal server error');
      }
    }
  );

  return app;
};
