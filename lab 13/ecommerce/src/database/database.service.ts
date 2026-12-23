import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool, PoolClient, QueryResult, QueryResultRow, types } from 'pg';
import { SCHEMA } from './schema';

// pg returns NUMERIC and BIGINT as strings; convert them to numbers.
types.setTypeParser(1700, parseFloat);
types.setTypeParser(20, (value) => parseInt(value, 10));

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('Database');
  private readonly pool: Pool;

  constructor(config: ConfigService) {
    const ssl = config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : undefined;
    const url = config.get<string>('DATABASE_URL');

    this.pool = new Pool(
      url
        ? { connectionString: url, ssl }
        : {
            host: config.get('DB_HOST', 'localhost'),
            port: Number(config.get('DB_PORT', '5432')),
            user: config.get('DB_USER', 'postgres'),
            password: config.get('DB_PASSWORD', 'postgres'),
            database: config.get('DB_NAME', 'ecommerce'),
            ssl,
          },
    );
    // Without this handler a database restart would crash the whole API.
    this.pool.on('error', (error) => this.logger.error(`Idle connection lost: ${error.message}`));
  }

  async onModuleInit() {
    await this.pool.query(SCHEMA);

    const { rows } = await this.pool.query('SELECT COUNT(*)::int AS count FROM products');
    if (rows[0].count === 0) {
      await this.pool.query(
        `INSERT INTO products (name, price) VALUES ('Wireless Headphones', 59.99), ('Smart Watch', 89.99)`,
      );
      this.logger.log('Seeded sample products');
    }
    this.logger.log('PostgreSQL connected');
  }

  onModuleDestroy() {
    return this.pool.end();
  }

  query<T extends QueryResultRow = any>(text: string, params?: unknown[]): Promise<QueryResult<T>> {
    return this.pool.query<T>(text, params);
  }

  /** Runs `work` in a transaction and rolls back if it throws. */
  async transaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
