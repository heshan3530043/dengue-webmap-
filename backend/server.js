var express = require('express');
var cors    = require('cors');
var dotenv  = require('dotenv');
var path    = require('path');

dotenv.config();

var app  = express();
var pool = require('./db');

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:3001',
    /\.vercel\.app$/,
  ],
  credentials: false,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', function(req, res) {
  res.json({ ok: true, routes: ['/api/admin/reports', '/api/reports', '/api/contact'] });
});

app.get('/api/admin/reports', function(req, res) {
  var status   = req.query.status   || 'all';
  var district = req.query.district || 'all';
  var pageNum  = Math.max(1, parseInt(req.query.page)   || 1);
  var limitNum = Math.min(100, parseInt(req.query.limit) || 15);
  var offset   = (pageNum - 1) * limitNum;
  var conditions = [];
  var params = [];
  if (status !== 'all') { params.push(status); conditions.push('status = $' + params.length); }
  if (district !== 'all') { params.push(district); conditions.push('district = $' + params.length); }
  var where = conditions.length > 0 ? 'WHERE ' + conditions.join(' AND ') : '';
  pool.query('SELECT COUNT(*) FROM reports ' + where, params)
    .then(function(cr) {
      var total = parseInt(cr.rows[0].count);
      var rp = params.concat([limitNum, offset]);
      var sql = 'SELECT report_id, report_type, description, image_url, district, status, submitted_date, verified_at, reporter_name, reporter_contact, COALESCE(photo_count,0) AS photo_count, COALESCE(latitude, ST_Y(location::geometry)) AS lat, COALESCE(longitude, ST_X(location::geometry)) AS lng FROM reports ' + where + ' ORDER BY submitted_date DESC LIMIT $' + (rp.length - 1) + ' OFFSET $' + rp.length;
      return pool.query(sql, rp).then(function(dr) {
        console.log('Admin GET ok: ' + dr.rows.length + '/' + total);
        res.json({ reports: dr.rows, total: total, page: pageNum, limit: limitNum });
      });
    })
    .catch(function(err) { console.error('Admin GET err:', err.message); res.status(500).json({ error: err.message }); });
});

app.patch('/api/admin/reports/:id/status', function(req, res) {
  var id = parseInt(req.params.id);
  var status = req.body.status;
  if (!['pending','verified','rejected'].includes(status)) {
    return res.status(400).json({ error: 'invalid status' });
  }
  pool.query(
    "UPDATE reports SET status = $1::text, verified_at = CASE WHEN $1::text = 'verified' THEN NOW() ELSE NULL END WHERE report_id = $2 RETURNING report_id, status",
    [status, id]
  )
  .then(function(r) {
    if (r.rows.length === 0) return res.status(404).json({ error: 'not found' });
    console.log('Report #' + id + ' -> ' + status);
    res.json({ success: true, report: r.rows[0] });
  })
  .catch(function(err) { res.status(500).json({ error: err.message }); });
});

app.delete('/api/admin/reports/:id', function(req, res) {
  var id = parseInt(req.params.id);
  pool.query('DELETE FROM reports WHERE report_id=$1 RETURNING report_id', [id])
    .then(function(r) {
      if (r.rows.length === 0) return res.status(404).json({ error: 'not found' });
      res.json({ success: true, deleted_id: id });
    })
    .catch(function(err) { res.status(500).json({ error: err.message }); });
});

app.post('/api/contact', function(req, res) {
  var name = req.body.name; var email = req.body.email;
  var subject = req.body.subject || 'General'; var message = req.body.message;
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email, message required' });
  pool.query('INSERT INTO contact_messages (name,email,subject,message,submitted_at) VALUES ($1,$2,$3,$4,NOW())', [name, email, subject, message])
    .then(function() { res.status(201).json({ success: true }); })
    .catch(function(err) { res.status(500).json({ error: err.message }); });
});

app.get('/api/admin/messages', function(req, res) {
  pool.query('SELECT * FROM contact_messages ORDER BY submitted_at DESC LIMIT 100')
    .then(function(r) { res.json({ messages: r.rows, total: r.rows.length }); })
    .catch(function(err) { res.status(500).json({ error: err.message }); });
});

app.use('/api/data',      require('./routes/data'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/reports',   require('./routes/reports'));

app.use(function(req, res) { res.status(404).json({ error: 'Route ' + req.path + ' not found' }); });

var PORT = process.env.PORT || 5000;
app.listen(PORT, function() {
  console.log('Server: http://localhost:' + PORT);
  console.log('Admin route registered: GET /api/admin/reports');
});

