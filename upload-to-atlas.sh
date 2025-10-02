#!/bin/bash

# MongoDB Atlas Upload Script
echo "🚀 Uploading database to MongoDB Atlas..."

# Use environment variables to avoid special character issues
export MONGODB_URI="mongodb+srv://insomniaccoin:R%402727thik@cluster0.yuzdh.mongodb.net/yoraa1?retryWrites=true&w=majority"

# Upload the database
mongorestore --uri="$MONGODB_URI" ./database_backup/yoraa1

if [ $? -eq 0 ]; then
    echo "✅ Database uploaded successfully!"
else
    echo "❌ Upload failed. Trying alternative method..."
    # Try with mongoimport for individual collections
    mongoimport --uri="$MONGODB_URI" --collection categories --file ./database_backup/yoraa1/categories.json --jsonArray 2>/dev/null || echo "Categories upload failed"
fi

echo "🧪 Testing Atlas connection..."
mongosh "$MONGODB_URI" --eval "db.categories.find().limit(1)"
