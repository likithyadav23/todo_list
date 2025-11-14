const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data.sqlite');
const db = new sqlite3.Database(DB_PATH);

function runMigrations() {
  const migrationsPath = path.join(__dirname, 'migrations.sql');
  if (!fs.existsSync(migrationsPath)) {
    console.warn('migrations.sql not found');
    return;
  }
  const migrations = fs.readFileSync(migrationsPath, 'utf8');
  db.exec(migrations, (err) => {
    if (err) console.error('Migrations error', err);
    else console.log('Migrations applied');
  });
}

module.exports = { db, runMigrations };
