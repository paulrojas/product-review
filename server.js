const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const products = [
  {
    id: '1',
    name: 'Acme Laptop',
    reviews: [
      { reviewer: 'Taylor', rating: 5, comment: 'Fast, light, and great battery life.' },
      { reviewer: 'Jordan', rating: 4, comment: 'Solid build, fan can get loud under load.' },
    ],
  },
  {
    id: '2',
    name: 'Nimbus Headphones',
    reviews: [
      { reviewer: 'Alex', rating: 4, comment: 'Comfortable with clear mids and highs.' },
      { reviewer: 'Riley', rating: 3, comment: 'Good sound, but the clamping force is a bit much.' },
    ],
  },
  {
    id: '3',
    name: 'Pulse Fitness Tracker',
    reviews: [
      { reviewer: 'Sam', rating: 5, comment: 'Accurate tracking and long battery life.' },
      { reviewer: 'Casey', rating: 2, comment: 'Syncing issues with the mobile app.' },
    ],
  },
];

app.get('/products', (req, res) => {
  res.json(products);
});

app.post('/products/:id/reviews', (req, res) => {
  const { id } = req.params;
  const product = products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const { reviewer, rating, comment } = req.body || {};
  const validationErrors = [];

  if (!reviewer || typeof reviewer !== 'string' || !reviewer.trim()) {
    validationErrors.push('Reviewer is required.');
  }

  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    validationErrors.push('Rating must be an integer between 1 and 5.');
  }

  if (!comment || typeof comment !== 'string' || !comment.trim()) {
    validationErrors.push('Comment is required.');
  }

  if (validationErrors.length) {
    return res.status(400).json({ errors: validationErrors });
  }

  const newReview = {
    reviewer: reviewer.trim(),
    rating: numericRating,
    comment: comment.trim(),
  };

  product.reviews.push(newReview);
  return res.status(201).json({ message: 'Review added', product });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

module.exports = app;
