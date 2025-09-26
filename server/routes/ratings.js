const express = require('express');
const pool = require('../config/database');
const { validateRating } = require('../middleware/validation');
const { authenticateToken, isUserOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Submit or update rating for a store
router.post('/:storeId', authenticateToken, isUserOrAdmin, validateRating, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Verify store exists
    const storeResult = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user has already rated this store
    const existingRating = await pool.query(
      'SELECT id, rating FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (existingRating.rows.length > 0) {
      // Update existing rating
      const updateResult = await pool.query(
        'UPDATE ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND store_id = $3 RETURNING id, rating, updated_at',
        [rating, userId, storeId]
      );

      res.json({
        message: 'Rating updated successfully',
        rating: updateResult.rows[0]
      });
    } else {
      // Create new rating
      const insertResult = await pool.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1, $2, $3) RETURNING id, rating, created_at',
        [userId, storeId, rating]
      );

      res.status(201).json({
        message: 'Rating submitted successfully',
        rating: insertResult.rows[0]
      });
    }
  } catch (error) {
    console.error('Submit rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's rating for a specific store
router.get('/:storeId/my-rating', authenticateToken, isUserOrAdmin, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'SELECT id, rating, created_at, updated_at FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (result.rows.length === 0) {
      return res.json({ rating: null, message: 'No rating found' });
    }

    res.json({ rating: result.rows[0] });
  } catch (error) {
    console.error('Get user rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all ratings for a store (for store owners)
router.get('/store/:storeId', authenticateToken, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // Verify store exists and user has permission to view ratings
    const storeResult = await pool.query(
      'SELECT id, owner_id FROM stores WHERE id = $1',
      [storeId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user is admin or the store owner
    if (req.user.role !== 'admin' && storeResult.rows[0].owner_id !== userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             u.name as user_name, u.email as user_email
      FROM ratings r
      JOIN users u ON r.user_id = u.id
      WHERE r.store_id = $1
    `;

    // Add sorting
    const validSortFields = ['rating', 'created_at', 'updated_at', 'user_name'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    if (sortField === 'user_name') {
      query += ` ORDER BY u.name ${order}`;
    } else {
      query += ` ORDER BY r.${sortField} ${order}`;
    }

    // Add pagination
    query += ` LIMIT $2 OFFSET $3`;

    const result = await pool.query(query, [storeId, limit, offset]);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM ratings WHERE store_id = $1',
      [storeId]
    );

    res.json({
      ratings: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(countResult.rows[0].count / limit),
        totalRatings: parseInt(countResult.rows[0].count),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get store ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete user's rating for a store
router.delete('/:storeId', authenticateToken, isUserOrAdmin, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    // Verify store exists
    const storeResult = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if rating exists
    const ratingResult = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [userId, storeId]
    );

    if (ratingResult.rows.length === 0) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    // Delete rating
    await pool.query('DELETE FROM ratings WHERE user_id = $1 AND store_id = $2', [userId, storeId]);

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
