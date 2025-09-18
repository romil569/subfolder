const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8081;

// Middleware
app.use(cors());
app.use(express.json());

// Sample data for programs
const programs = [
  {
    id: 1,
    name: "Program A",
    subprograms: [
      { id: 1, name: "Sub A1" },
      { id: 2, name: "Sub A2" }
    ]
  },
  {
    id: 2,
    name: "Program B",
    subprograms: []
  }
];

// GET /programs route
app.get('/programs', (req, res) => {
  try {
    res.json(programs);
  } catch (error) {
    console.error('Error fetching programs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});