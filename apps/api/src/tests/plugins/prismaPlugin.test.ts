import assert from 'node:assert/strict';
import { it } from 'node:test';
import fastify from 'fastify';
import prismaPlugin from '../../plugins/prismaPlugin.ts';
import events from '../../routes/events/index.ts';

const url = process.env.TEST_DATABASE_URL;

it('persists events and returns the newest first', { skip: !url }, async (t) => {
  const app = fastify();
  t.after(() => app.close());
  app.decorate('config', { DATABASE_URL: url });
  app.decorate('verifyJWT', () => Promise.resolve());
  app.register(prismaPlugin);
  app.register(events, { prefix: '/events' });

  const dates = ['2026-01-01T10:00:00.123Z', '2026-01-02T10:00:00.000Z'];
  const ids = [];
  for (const dateTime of dates) {
    const response = await app.inject({
      method: 'POST',
      url: '/events',
      payload: {
        dateTime,
        aircraftModel: 'test',
        aircraftRegistration: 'test',
        pilotInCommand: 'test',
        departure: 'A',
        destination: 'B',
        eventType: 'DEPARTURE',
        aircraftType: 'ULM',
        paxNumber: 1
      }
    });
    assert.equal(response.statusCode, 201);
    const location = response.headers.location;
    assert.match(location, /^\/events\/\d+$/);
    const record = await app.inject({ method: 'GET', url: location });
    assert.equal(record.statusCode, 200);
    assert.equal(record.json().dateTime, dateTime);
    assert.equal(record.json().aircraftType, 'ULM');
    ids.push(record.json().id);
  }

  const list = await app.inject({ method: 'GET', url: '/events' });
  assert.equal(list.statusCode, 200);
  const returned = list.json().map(({ id }: { id: number }) => id);
  assert.deepEqual(
    returned.filter((id: number) => ids.includes(id)),
    ids.reverse()
  );
});
