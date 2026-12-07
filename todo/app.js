export default (express, pool) => {
  const app = express();
  const LOGIN = 'ansamoylenko';

  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,OPTIONS,DELETE',
      'Access-Control-Allow-Headers': 'Content-Type,Accept,Access-Control-Allow-Headers,x-author,ngrok-skip-browser-warning',
    });
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.use(express.json());
  app.use(express.static(new URL('./public', import.meta.url).pathname));

  app.get('/login', (req, res) => {
    res.type('text/plain').send(LOGIN);
  });

  const parseId = (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'id должен быть положительным целым' });
      return null;
    }
    return id;
  };

  const checkTitle = title => typeof title === 'string' && title.trim() !== '' && title.length <= 500;

  app.get('/todos', async (req, res, next) => {
    try {
      const { done } = req.query;
      const { rows } = done === 'true' || done === 'false'
        ? await pool.query('SELECT * FROM todos WHERE done = $1 ORDER BY id', [done === 'true'])
        : await pool.query('SELECT * FROM todos ORDER BY id');
      res.json(rows);
    } catch (err) { next(err); }
  });

  app.get('/todos/:id', async (req, res, next) => {
    const id = parseId(req, res);
    if (!id) return;
    try {
      const { rows } = await pool.query('SELECT * FROM todos WHERE id = $1', [id]);
      if (!rows.length) return res.status(404).json({ error: 'Задача не найдена' });
      res.json(rows[0]);
    } catch (err) { next(err); }
  });

  app.post('/todos', async (req, res, next) => {
    const { title, done = false } = req.body || {};
    if (!checkTitle(title)) return res.status(400).json({ error: 'title — непустая строка до 500 символов' });
    if (typeof done !== 'boolean') return res.status(400).json({ error: 'done должен быть boolean' });
    try {
      const { rows } = await pool.query('INSERT INTO todos (title, done) VALUES ($1, $2) RETURNING *', [title.trim(), done]);
      res.status(201).location(`/todos/${rows[0].id}`).json(rows[0]);
    } catch (err) { next(err); }
  });

  const update = partial => async (req, res, next) => {
    const id = parseId(req, res);
    if (!id) return;
    const { title, done } = req.body || {};
    if (!partial && (title === undefined || done === undefined)) {
      return res.status(400).json({ error: 'PUT требует title и done' });
    }
    if (title !== undefined && !checkTitle(title)) return res.status(400).json({ error: 'title — непустая строка до 500 символов' });
    if (done !== undefined && typeof done !== 'boolean') return res.status(400).json({ error: 'done должен быть boolean' });
    try {
      const { rows } = await pool.query(
        'UPDATE todos SET title = COALESCE($2, title), done = COALESCE($3, done) WHERE id = $1 RETURNING *',
        [id, title === undefined ? null : title.trim(), done === undefined ? null : done],
      );
      if (!rows.length) return res.status(404).json({ error: 'Задача не найдена' });
      res.json(rows[0]);
    } catch (err) { next(err); }
  };

  app.put('/todos/:id', update(false));
  app.patch('/todos/:id', update(true));

  app.delete('/todos/:id', async (req, res, next) => {
    const id = parseId(req, res);
    if (!id) return;
    try {
      const { rowCount } = await pool.query('DELETE FROM todos WHERE id = $1', [id]);
      if (!rowCount) return res.status(404).json({ error: 'Задача не найдена' });
      res.sendStatus(204);
    } catch (err) { next(err); }
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
  });

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный JSON' });
    console.error(err);
    res.status(500).json({ error: 'Ошибка сервера' });
  });

  return app;
};
