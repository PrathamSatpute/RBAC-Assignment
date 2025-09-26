const express = require('express');
const pool = require('../config/database');
const { validateStore } = require('../middleware/validation');
const { authenticateToken, isAdmin, isUserOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all stores
router.get('/', authenticateToken, isUserOrAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'name', sortOrder = 'asc', search } = req.query;
    const offset = (page - 1) * limit;
    const userId = req.user.id;

    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             ur.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = $1
    `;

    const queryParams = [userId];
    let paramCount = 1;

    // Add search conditions
    if (search) {
      paramCount++;
      query += ` WHERE (s.name ILIKE $${paramCount} OR s.address ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
    }

    // Add GROUP BY for aggregation
    query += ` GROUP BY s.id, s.name, s.email, s.address, s.created_at, ur.rating`;

    // Add sorting
    const validSortFields = ['name', 'email', 'address', 'average_rating', 'created_at'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    if (sortField === 'average_rating') {
      query += ` ORDER BY average_rating ${order}`;
    } else {
      query += ` ORDER BY s.${sortField} ${order}`;
    }

    // Add pagination
    paramCount++;
    query += ` LIMIT $${paramCount}`;
    queryParams.push(limit);

    paramCount++;
    query += ` OFFSET $${paramCount}`;
    queryParams.push(offset);

    const result = await pool.query(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) FROM stores s';
    if (search) {
      countQuery += ` WHERE (s.name ILIKE $1 OR s.address ILIKE $1)`;
    }
    const countResult = await pool.query(countQuery, search ? [`%${search}%`] : []);

    res.json({
      stores: result.rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(countResult.rows[0].count / limit),
        totalStores: parseInt(countResult.rows[0].count),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store by ID
router.get('/:id', authenticateToken, isUserOrAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json({ store: result.rows[0] });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new store (Admin only)
router.post('/', authenticateToken, isAdmin, validateStore, async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    // Check if store email already exists
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE email = $1',
      [email]
    );

    if (existingStore.rows.length > 0) {
      return res.status(400).json({ message: 'Store with this email already exists' });
    }

    // If ownerId is provided, verify the owner exists and is a store owner
    if (ownerId) {
      const ownerResult = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [ownerId]
      );

      if (ownerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Store owner not found' });
      }

      if (ownerResult.rows[0].role !== 'store_owner') {
        return res.status(400).json({ message: 'User is not a store owner' });
      }
    }

    // Insert new store
    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING id, name, email, address, owner_id, created_at',
      [name, email, address, ownerId || null]
    );

    const store = result.rows[0];

    res.status(201).json({
      message: 'Store created successfully',
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner_id: store.owner_id
      }
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update store (Admin only)
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, ownerId } = req.body;

    // Validate required fields
    if (!name || !email || !address) {
      return res.status(400).json({ message: 'Name, email, and address are required' });
    }

    // Check if email is already taken by another store
    const existingStore = await pool.query(
      'SELECT id FROM stores WHERE email = $1 AND id != $2',
      [email, id]
    );

    if (existingStore.rows.length > 0) {
      return res.status(400).json({ message: 'Email is already taken by another store' });
    }

    // If ownerId is provided, verify the owner exists and is a store owner
    if (ownerId) {
      const ownerResult = await pool.query(
        'SELECT id, role FROM users WHERE id = $1',
        [ownerId]
      );

      if (ownerResult.rows.length === 0) {
        return res.status(400).json({ message: 'Store owner not found' });
      }

      if (ownerResult.rows[0].role !== 'store_owner') {
        return res.status(400).json({ message: 'User is not a store owner' });
      }
    }

    // Update store
    const result = await pool.query(
      'UPDATE stores SET name = $1, email = $2, address = $3, owner_id = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING id, name, email, address, owner_id, updated_at',
      [name, email, address, ownerId || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json({
      message: 'Store updated successfully',
      store: result.rows[0]
    });
  } catch (error) {
    console.error('Update store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete store (Admin only)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if store exists
    const storeResult = await pool.query('SELECT id FROM stores WHERE id = $1', [id]);
    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Delete store (cascade will handle related records)
    await pool.query('DELETE FROM stores WHERE id = $1', [id]);

    res.json({ message: 'Store deleted successfully' });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get stores for store owner dashboard
router.get('/owner/my-stores', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Only store owners can access this endpoint
    if (req.user.role !== 'store_owner') {
      return res.status(403).json({ message: 'Access denied. Store owner role required.' });
    }

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
              COALESCE(AVG(r.rating), 0) as average_rating,
              COUNT(r.id) as total_ratings
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.owner_id = $1
       GROUP BY s.id, s.name, s.email, s.address, s.created_at
       ORDER BY s.name`,
      [userId]
    );

    res.json({ stores: result.rows });
  } catch (error) {
    console.error('Get owner stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
