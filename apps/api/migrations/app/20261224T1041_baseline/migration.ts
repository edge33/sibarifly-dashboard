#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c506fc10df6b090a35a57d708a43960e9dbab7b02c1df41a71cdbfa8ef361202/contract';
import endContract from '../../snapshots/c506fc10df6b090a35a57d708a43960e9dbab7b02c1df41a71cdbfa8ef361202/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'AircraftType',
        members: ['ULM', 'GA'],
      }),
      this.createNativeEnumType({
        schema: 'public',
        typeName: 'EventType',
        members: ['DEPARTURE', 'ARRIVAL'],
      }),
      this.createTable({
        schema: 'public',
        table: 'Event',
        columns: [
          col('aircraftModel', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('aircraftRegistration', 'text', {
            notNull: true,
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('aircraftType', '"AircraftType"', {
            notNull: true,
            default: lit('GA'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'AircraftType' } },
          }),
          col('dateTime', 'timestamp(3)', {
            codecRef: { codecId: 'pg/timestamp-date@1', typeParams: { precision: 3 } },
          }),
          col('departure', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('destination', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('emailAddress', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('eventType', '"EventType"', {
            notNull: true,
            default: lit('ARRIVAL'),
            codecRef: { codecId: 'pg/enum@1', typeParams: { typeName: 'EventType' } },
          }),
          col('firstOfficer', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('mobilePhone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('paxNumber', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pilotInCommand', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
