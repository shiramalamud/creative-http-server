const createApp = require('./framework');

const app = createApp();

app.get('/', (req, res) => {
  res.json({ message: 'Home route' });
});

app.get('/hello', (req, res) => {
  res.json({ message: 'Hello route works!' });
});

app.post('/users', (req, res) => {
  res.status(201).json({
    message: 'User created',
    body: req.body
  });
});

app.files('./public');

app.get('/stats', (req, res) => {
  res.json(app.stats());
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});