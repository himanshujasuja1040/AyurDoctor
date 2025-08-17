import pkg from 'pg';
const { Pool } = pkg;

export const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'ayurdoctor',
  password: 'root',
  port: 5432,
});
const instantQuery = `
SELECT * FROM "Appointment";
`;

(async () => {
  try {
    const result = await pool.query(instantQuery);
    console.table(result.rows);
  } catch (err) {
    console.error(err);
  }
})();

