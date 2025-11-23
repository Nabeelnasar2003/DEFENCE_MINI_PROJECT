require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const alertRoutes = require('./routes/alerts');
const incidentRoutes = require('./routes/incidents');

const app = express();
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ai_defense')
  .then(()=>console.log('MongoDB connected'))
  .catch(err=>console.error('MongoDB error', err));

app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/incidents', incidentRoutes);

app.get('/', (req,res)=>res.json({status:'AI Defense Backend Running'}));

app.listen(PORT, ()=>console.log('Server listening on', PORT));
