#!/bin/bash

echo "========================================"
echo "Store Ratings App Setup Script"
echo "========================================"
echo

echo "Installing root dependencies..."
npm install

echo
echo "Installing server dependencies..."
cd server
npm install

echo
echo "Installing client dependencies..."
cd ../client
npm install

echo
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo
echo "Next steps:"
echo "1. Create a PostgreSQL database named 'store_ratings_db'"
echo "2. Run the SQL script: server/config/init.sql"
echo "3. Create a .env file in the server directory"
echo "4. Run: npm run dev"
echo
echo "Default admin login:"
echo "Email: admin@store-ratings.com"
echo "Password: admin123!"
echo
