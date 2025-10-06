#!/bin/bash

# Load environment variables
if [ -f .env ]; then
    export $(cat .env | grep -v '#' | xargs)
fi

echo "🔧 Configuring Contabo S3 for Public Access via HTTP API"
echo "📦 Bucket: $AWS_BUCKET_NAME"
echo "🌐 Endpoint: $S3_ENDPOINT"

# Function to sign request (simplified for Contabo)
sign_request() {
    local method="$1"
    local resource="$2"
    local date_header="$3"
    
    # Simple AWS signature v2 (some S3-compatible services prefer this)
    local string_to_sign="${method}\n\n\n${date_header}\n${resource}"
    local signature=$(echo -n "$string_to_sign" | openssl dgst -sha1 -hmac "$AWS_SECRET_ACCESS_KEY" -binary | base64)
    echo "AWS $AWS_ACCESS_KEY_ID:$signature"
}

# Test connection first
echo "🚀 Testing connection to bucket..."
DATE_HEADER=$(date -u '+%a, %d %b %Y %H:%M:%S GMT')
RESOURCE="/$AWS_BUCKET_NAME/"
AUTH_HEADER=$(sign_request "GET" "$RESOURCE" "$DATE_HEADER")

response=$(curl -s -w "%{http_code}" -H "Date: $DATE_HEADER" -H "Authorization: $AUTH_HEADER" "$S3_ENDPOINT/$AWS_BUCKET_NAME/" | tail -c 3)

if [ "$response" = "200" ]; then
    echo "✅ Connection successful!"
else
    echo "❌ Connection failed with status: $response"
    echo "🔍 Let's try with existing bucket policy method..."
fi

# Method 1: Try to set bucket policy using AWS CLI if available
echo "📋 Method 1: Trying with AWS CLI..."
if command -v aws &> /dev/null; then
    echo "AWS CLI found, configuring..."
    
    # Configure AWS CLI for this session
    export AWS_ENDPOINT_URL=$S3_ENDPOINT
    
    # Create bucket policy JSON
    cat > /tmp/bucket-policy-temp.json << EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::$AWS_BUCKET_NAME/*"
        }
    ]
}
EOF

    # Apply bucket policy
    echo "Applying bucket policy..."
    aws s3api put-bucket-policy --bucket "$AWS_BUCKET_NAME" --policy file:///tmp/bucket-policy-temp.json --endpoint-url "$S3_ENDPOINT"
    
    if [ $? -eq 0 ]; then
        echo "✅ Bucket policy applied via AWS CLI"
    else
        echo "❌ Failed to apply bucket policy via AWS CLI"
    fi
    
    # Clean up temp file
    rm -f /tmp/bucket-policy-temp.json
else
    echo "AWS CLI not found, skipping..."
fi

# Method 2: Set ACL on existing objects
echo "📋 Method 2: Setting ACL on a few objects directly..."

# Get some object keys to test
echo "Getting object list..."
response=$(curl -s -H "Date: $DATE_HEADER" -H "Authorization: $AUTH_HEADER" "$S3_ENDPOINT/$AWS_BUCKET_NAME/?max-keys=3")

if echo "$response" | grep -q "<Key>"; then
    echo "Found objects, trying to set ACL..."
    
    # Extract first object key (simplified parsing)
    object_key=$(echo "$response" | grep -oP '<Key>\K[^<]+' | head -1)
    
    if [ ! -z "$object_key" ]; then
        echo "Setting ACL for object: $object_key"
        
        # Set ACL to public-read
        DATE_HEADER2=$(date -u '+%a, %d %b %Y %H:%M:%S GMT')
        RESOURCE2="/$AWS_BUCKET_NAME/$object_key?acl"
        AUTH_HEADER2=$(sign_request "PUT" "$RESOURCE2" "$DATE_HEADER2")
        
        acl_xml='<AccessControlPolicy><Owner><ID>owner-id</ID><DisplayName>owner</DisplayName></Owner><AccessControlList><Grant><Grantee xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:type="Group"><URI>http://acs.amazonaws.com/groups/global/AllUsers</URI></Grantee><Permission>READ</Permission></Grant></AccessControlList></AccessControlPolicy>'
        
        acl_response=$(curl -s -w "%{http_code}" -X PUT \
            -H "Date: $DATE_HEADER2" \
            -H "Authorization: $AUTH_HEADER2" \
            -H "Content-Type: application/xml" \
            -d "$acl_xml" \
            "$S3_ENDPOINT/$AWS_BUCKET_NAME/$object_key?acl" | tail -c 3)
        
        if [ "$acl_response" = "200" ]; then
            echo "✅ ACL set successfully"
            
            # Test the public URL
            public_url="$S3_ENDPOINT/$AWS_BUCKET_NAME/$object_key"
            echo "🧪 Testing public access: $public_url"
            
            test_response=$(curl -s -w "%{http_code}" -I "$public_url" | tail -c 3)
            
            if [ "$test_response" = "200" ]; then
                echo "🎉 SUCCESS! Object is now publicly accessible!"
                echo "✅ Public URL working: $public_url"
            else
                echo "❌ Public access test failed with status: $test_response"
            fi
        else
            echo "❌ Failed to set ACL, status: $acl_response"
        fi
    fi
else
    echo "No objects found in bucket"
fi

# Method 3: Try a manual test upload with public-read ACL
echo "📋 Method 3: Testing upload with public-read ACL..."

# Create a small test file
echo "Test file for public access" > /tmp/test-public-access.txt

DATE_HEADER3=$(date -u '+%a, %d %b %Y %H:%M:%S GMT')
TEST_KEY="test-uploads/public-test-$(date +%s).txt"
RESOURCE3="/$AWS_BUCKET_NAME/$TEST_KEY"
AUTH_HEADER3=$(sign_request "PUT" "$RESOURCE3" "$DATE_HEADER3")

upload_response=$(curl -s -w "%{http_code}" -X PUT \
    -H "Date: $DATE_HEADER3" \
    -H "Authorization: $AUTH_HEADER3" \
    -H "Content-Type: text/plain" \
    -H "x-amz-acl: public-read" \
    --data-binary @/tmp/test-public-access.txt \
    "$S3_ENDPOINT/$AWS_BUCKET_NAME/$TEST_KEY" | tail -c 3)

if [ "$upload_response" = "200" ]; then
    echo "✅ Test file uploaded successfully"
    
    # Test public access
    test_url="$S3_ENDPOINT/$AWS_BUCKET_NAME/$TEST_KEY"
    echo "🧪 Testing public access: $test_url"
    
    sleep 2  # Wait a moment for propagation
    
    public_test=$(curl -s -w "%{http_code}" -I "$test_url" | tail -c 3)
    
    if [ "$public_test" = "200" ]; then
        echo "🎉 SUCCESS! Test upload is publicly accessible!"
        echo "✅ This means new uploads should work with public-read ACL"
        echo "📝 Configure your application to use ACL: 'public-read' on upload"
        
        # Clean up test file
        echo "🧹 Cleaning up test file..."
        DATE_HEADER4=$(date -u '+%a, %d %b %Y %H:%M:%S GMT')
        AUTH_HEADER4=$(sign_request "DELETE" "$RESOURCE3" "$DATE_HEADER4")
        curl -s -X DELETE -H "Date: $DATE_HEADER4" -H "Authorization: $AUTH_HEADER4" "$S3_ENDPOINT/$AWS_BUCKET_NAME/$TEST_KEY"
        
    else
        echo "❌ Test upload not publicly accessible, status: $public_test"
    fi
else
    echo "❌ Test upload failed, status: $upload_response"
fi

# Clean up temp files
rm -f /tmp/test-public-access.txt

echo "🏁 Configuration attempt completed!"
echo ""
echo "📝 SUMMARY:"
echo "   - Your S3 utility is already configured to use ACL: 'public-read'"
echo "   - The backend should automatically make new uploads public"
echo "   - Existing images may need individual ACL updates"
echo ""
echo "💡 Next steps:"
echo "   1. Test uploading a new image through admin panel"
echo "   2. Check if the new image URL is publicly accessible"
echo "   3. If still not working, check Contabo S3 documentation for public access"
