import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import type { Contract } from '../prisma/contract.d.ts';
import contractJson from '../prisma/contract.json' with { type: 'json' };
import type { EventType } from '../types/index.ts';

function eventStore(url: string) {
  const db = postgres({ contract: contractFromJson<Contract>(contractJson), url });
  const events = db.orm.public.Event;
  return {
    db,
    events: {
      create({
        dateTime,
        aircraftModel,
        aircraftRegistration,
        aircraftType,
        departure,
        destination,
        emailAddress,
        eventType,
        mobilePhone,
        paxNumber,
        pilotInCommand,
        firstOfficer
      }: EventType) {
        return events.create({
          dateTime: new Date(dateTime),
          aircraftModel,
          aircraftRegistration,
          aircraftType,
          departure,
          destination,
          emailAddress,
          eventType,
          mobilePhone,
          paxNumber,
          pilotInCommand,
          firstOfficer
        });
      },
      find(id: number) {
        return events.whereUnique({ id }).first();
      },
      list() {
        return events.orderBy((event) => event.dateTime.desc()).all();
      }
    }
  };
}

declare module 'fastify' {
  interface FastifyInstance {
    events: ReturnType<typeof eventStore>['events'];
  }
}

const prismaPlugin: FastifyPluginAsync = fp(async (server) => {
  const { db, events } = eventStore(server.config.DATABASE_URL);
  await db.connect();
  server.decorate('events', events);
  server.addHook('onClose', async () => {
    await db.close();
  });
});

export default prismaPlugin;
