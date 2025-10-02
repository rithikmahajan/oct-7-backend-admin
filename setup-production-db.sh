#!/bin/bash

echo "🔄 Setting up production database with categories..."

# Export categories from local database
echo "📤 Exporting categories from local database..."
mongodump --host localhost:27017 --db yoraa1 --collection categories --out ./db-backup/

echo "📥 Copying categories to production server..."
scp -r ./db-backup/ root@185.193.19.244:/tmp/

echo "📥 Importing categories to production database..."
ssh root@185.193.19.244 << 'EOF'
# Install MongoDB if not installed
if ! command -v mongod &> /dev/null; then
    echo "Installing MongoDB..."
    curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
    echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | tee /etc/apt/sources.list.d/mongodb-org-7.0.list
    apt-get update
    apt-get install -y mongodb-org
    systemctl start mongod
    systemctl enable mongod
fi

# Import the categories
cd /tmp
mongorestore --host localhost:27017 --db yoraa1 --collection categories db-backup/yoraa1/categories.bson

echo "✅ Database setup completed"
EOF

echo "🎉 Production database setup completed!"
