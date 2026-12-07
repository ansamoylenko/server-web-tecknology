export default (express, pool, crypto, { login, fullName, token }) => {
  const app = express();

  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const RUN_ID = /^[A-Za-z0-9_-]{1,64}$/;
  const COLUMNS = 'id, owner_login, title, done, run_id, created_at';

  const toTask = row => ({
    id: row.id,
    ownerLogin: row.owner_login,
    title: row.title,
    done: row.done,
    runId: row.run_id,
    createdAt: row.created_at.toISOString(),
  });

  class HttpError extends Error {
    constructor(status, message) {
      super(message);
      this.status = status;
    }
  }
  const bad = message => new HttpError(400, message);

  const checkTitle = title => {
    if (typeof title !== 'string') throw bad('title должен быть строкой');
    const trimmed = title.trim();
    if (trimmed.length < 1 || trimmed.length > 200) throw bad('title: от 1 до 200 символов после trim');
    return trimmed;
  };
  const checkRunId = runId => {
    if (typeof runId !== 'string' || !RUN_ID.test(runId)) throw bad('runId: 1-64 символа из A-Z, a-z, 0-9, _, -');
    return runId;
  };
  const checkBody = (body, allowed) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('Тело должно быть JSON-объектом');
    const extra = Object.keys(body).filter(k => !allowed.includes(k));
    if (extra.length) throw bad(`Лишние поля: ${extra.join(', ')}`);
    return body;
  };
  const checkId = id => {
    if (!UUID.test(id)) throw bad('id должен быть UUID');
    return id;
  };

  // ошибки БД отдаём как 503, свои — со своим статусом
  const handle = fn => (req, res, next) => fn(req, res).catch(next);

  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization,Accept',
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.get('/login/', (req, res) => {
    res.type('text/plain').send(login);
  });

  app.use(express.static(new URL('./public', import.meta.url).pathname));

  const api = express.Router();
  const expected = crypto.createHash('sha256').update(token).digest();

  api.use((req, res, next) => {
    const [scheme, value] = (req.get('Authorization') || '').split(' ');
    const given = crypto.createHash('sha256').update(value || '').digest();
    if (scheme !== 'Bearer' || !value || !crypto.timingSafeEqual(given, expected)) {
      return res.status(401).json({ error: 'Нужен заголовок Authorization: Bearer <токен>' });
    }
    next();
  });

  api.use(express.json({ limit: '10kb' }));

  api.get('/author/', (req, res) => {
    res.json({ login, fullName });
  });

  api.post('/tasks/', handle(async (req, res) => {
    const body = checkBody(req.body, ['title', 'runId']);
    const title = checkTitle(body.title);
    const runId = checkRunId(body.runId);
    const { rows } = await pool.query(
      `INSERT INTO tasks (owner_login, title, run_id) VALUES ($1, $2, $3) RETURNING ${COLUMNS}`,
      [login, title, runId],
    );
    res.status(201).json(toTask(rows[0]));
  }));

  api.get('/tasks/', handle(async (req, res) => {
    if (req.query.runId === undefined) throw bad('Нужен параметр runId');
    const runId = checkRunId(req.query.runId);
    const { rows } = await pool.query(
      `SELECT ${COLUMNS} FROM tasks WHERE owner_login = $1 AND run_id = $2 ORDER BY created_at, id`,
      [login, runId],
    );
    res.json(rows.map(toTask));
  }));

  api.get('/tasks/:id/', handle(async (req, res) => {
    const id = checkId(req.params.id);
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM tasks WHERE id = $1 AND owner_login = $2`, [id, login]);
    if (!rows.length) throw new HttpError(404, 'Дело не найдено');
    res.json(toTask(rows[0]));
  }));

  api.patch('/tasks/:id/', handle(async (req, res) => {
    const id = checkId(req.params.id);
    const body = checkBody(req.body, ['title', 'done']);
    if (!Object.keys(body).length) throw bad('Нужно хотя бы одно из полей: title, done');
    const title = body.title === undefined ? null : checkTitle(body.title);
    if (body.done !== undefined && typeof body.done !== 'boolean') throw bad('done должен быть boolean');
    const { rows } = await pool.query(
      `UPDATE tasks SET title = COALESCE($3, title), done = COALESCE($4, done)
       WHERE id = $1 AND owner_login = $2 RETURNING ${COLUMNS}`,
      [id, login, title, body.done ?? null],
    );
    if (!rows.length) throw new HttpError(404, 'Дело не найдено');
    res.json(toTask(rows[0]));
  }));

  api.delete('/tasks/:id/', handle(async (req, res) => {
    const id = checkId(req.params.id);
    const { rowCount } = await pool.query('DELETE FROM tasks WHERE id = $1 AND owner_login = $2', [id, login]);
    if (!rowCount) throw new HttpError(404, 'Дело не найдено');
    res.status(204).end();
  }));

  api.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
  });

  api.use((err, req, res, next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
    if (err.type === 'entity.too.large') return res.status(400).json({ error: 'Слишком большое тело' });
    console.error(err);
    res.status(503).json({ error: 'База данных недоступна' });
  });

  app.use('/api', api);

  return app;
};
