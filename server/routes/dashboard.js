const express = require('express');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get admin dashboard statistics
router.get('/admin', authenticateToken, async (req, res) => {
  try {
    // Only admin can access this endpoint
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin role required.' });
    }

    // Get total counts
    const [
      totalUsers,
      totalStores,
      totalRatings,
      totalAdmins,
      totalNormalUsers,
      totalStoreOwners
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM users'),
      pool.query('SELECT COUNT(*) as count FROM stores'),
      pool.query('SELECT COUNT(*) as count FROM ratings'),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'admin'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'user'"),
      pool.query("SELECT COUNT(*) as count FROM users WHERE role = 'store_owner'")
    ]);

    // Get recent activity (last 7 days)
    const recentUsers = await pool.query(
      'SELECT COUNT(*) as count FROM users WHERE created_at >= NOW() - INTERVAL \'7 days\''
    );

    const recentStores = await pool.query(
      'SELECT COUNT(*) as count FROM stores WHERE created_at >= NOW() - INTERVAL \'7 days\''
    );

    const recentRatings = await pool.query(
      'SELECT COUNT(*) as count FROM ratings WHERE created_at >= NOW() - INTERVAL \'7 days\''
    );

    // Get top rated stores
    const topStores = await pool.query(`
      SELECT s.id, s.name, s.address, COALESCE(AVG(r.rating), 0) as average_rating, COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      GROUP BY s.id, s.name, s.address
      HAVING COUNT(r.id) > 0
      ORDER BY average_rating DESC, total_ratings DESC
      LIMIT 5
    `);

    res.json({
      statistics: {
        totalUsers: parseInt(totalUsers.rows[0].count),
        totalStores: parseInt(totalStores.rows[0].count),
        totalRatings: parseInt(totalRatings.rows[0].count),
        totalAdmins: parseInt(totalAdmins.rows[0].count),
        totalNormalUsers: parseInt(totalNormalUsers.rows[0].count),
        totalStoreOwners: parseInt(totalStoreOwners.rows[0].count),
        recentUsers: parseInt(recentUsers.rows[0].count),
        recentStores: parseInt(recentStores.rows[0].count),
        recentRatings: parseInt(recentRatings.rows[0].count)
      },
      topStores: topStores.rows
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store owner dashboard
router.get('/store-owner', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Only store owners can access this endpoint
    if (req.user.role !== 'store_owner') {
      return res.status(403).json({ message: 'Access denied. Store owner role required.' });
    }

    // Get stores owned by this user
    const storesResult = await pool.query(
      'SELECT id, name, email, address FROM stores WHERE owner_id = $1',
      [userId]
    );

    if (storesResult.rows.length === 0) {
      return res.json({
        message: 'No stores found for this owner',
        stores: [],
        statistics: {
          totalStores: 0,
          totalRatings: 0,
          averageRating: 0
        }
      });
    }

    const storeIds = storesResult.rows.map(store => store.id);

    // Get statistics for all stores
    const [
      totalRatings,
      averageRating,
      recentRatings
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM ratings WHERE store_id = ANY($1)', [storeIds]),
      pool.query('SELECT COALESCE(AVG(rating), 0) as avg FROM ratings WHERE store_id = ANY($1)', [storeIds]),
      pool.query('SELECT COUNT(*) as count FROM ratings WHERE store_id = ANY($1) AND created_at >= NOW() - INTERVAL \'7 days\'', [storeIds])
    ]);

    // Get detailed store information with ratings
    const storesWithRatings = await Promise.all(
      storesResult.rows.map(async (store) => {
        const [storeRatings, storeAvgRating] = await Promise.all([
          pool.query('SELECT COUNT(*) as count FROM ratings WHERE store_id = $1', [store.id]),
          pool.query('SELECT COALESCE(AVG(rating), 0) as avg FROM ratings WHERE store_id = $1', [store.id])
        ]);

        return {
          ...store,
          totalRatings: parseInt(storeRatings.rows[0].count),
          averageRating: parseFloat(storeAvgRating.rows[0].avg)
        };
      })
    );

    res.json({
      stores: storesWithRatings,
      statistics: {
        totalStores: storesResult.rows.length,
        totalRatings: parseInt(totalRatings.rows[0].count),
        averageRating: parseFloat(averageRating.rows[0].avg),
        recentRatings: parseInt(recentRatings.rows[0].count)
      }
    });
  } catch (error) {
    console.error('Store owner dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user dashboard
router.get('/user', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Only regular users can access this endpoint
    if (req.user.role !== 'user') {
      return res.status(403).json({ message: 'Access denied. User role required.' });
    }

    // Get user's rating statistics
    const [
      totalRatings,
      averageRating,
      recentRatings
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM ratings WHERE user_id = $1', [userId]),
      pool.query('SELECT COALESCE(AVG(rating), 0) as avg FROM ratings WHERE user_id = $1', [userId]),
      pool.query('SELECT COUNT(*) as count FROM ratings WHERE user_id = $1 AND created_at >= NOW() - INTERVAL \'7 days\'', [userId])
    ]);

    // Get user's recent ratings
    const recentUserRatings = await pool.query(`
      SELECT r.id, r.rating, r.created_at,
             s.name as store_name, s.address as store_address
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
      LIMIT 5
    `, [userId]);

    res.json({
      statistics: {
        totalRatings: parseInt(totalRatings.rows[0].count),
        averageRating: parseFloat(averageRating.rows[0].avg),
        recentRatings: parseInt(recentRatings.rows[0].count)
      },
      recentRatings: recentUserRatings.rows
    });
  } catch (error) {
    console.error('User dashboard error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
