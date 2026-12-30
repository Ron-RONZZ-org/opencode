import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20270101120000_orphan_job_instances",
  statements: [
    `
        CREATE TABLE \`server_instance\` (
          \`id\` text PRIMARY KEY,
          \`pid\` integer NOT NULL,
          \`hostname\` text NOT NULL,
          \`started_at\` integer NOT NULL,
          \`heartbeat_at\` integer NOT NULL
        );
      `,
    `ALTER TABLE \`job\` ADD \`owner_instance\` text;`,
  ],
}

export default migration
