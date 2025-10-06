# 📝 Frontend Review System Integration Guide

**Status**: ✅ **READY FOR INTEGRATION**  
**Date**: October 6, 2025  
**Backend Version**: Fully Tested & Working  

---

## 🎯 Overview

The backend review system is **fully functional and tested**. This guide provides everything the frontend team needs to integrate product reviews into the application.

## 🔐 Authentication Requirements

### ⚠️ **IMPORTANT**: Authentication is **REQUIRED** for review submission

- ✅ **Both regular users AND admins can submit reviews**
- ✅ **Valid JWT token must be included in all review submission requests**
- ❌ **Unauthenticated requests will be rejected with 401 error**

### JWT Token Format
```javascript
Headers: {
  'Authorization': 'Bearer <your-jwt-token>',
  'Content-Type': 'application/json'
}
```

---

## 📡 API Endpoints

### 1. 📖 Get Product Reviews
**Endpoint**: `GET /api/products/:productId/reviews`  
**Authentication**: ❌ Not Required  
**Description**: Retrieve all reviews for a specific product

#### Query Parameters
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | number | 1 | Page number for pagination |
| `limit` | number | 20 | Number of reviews per page |
| `rating` | number | - | Filter by specific rating (1-5) |

#### Example Request
```javascript
// Get first page of reviews
fetch('/api/products/68da56fc0561b958f6694e31/reviews?page=1&limit=10')

// Get 5-star reviews only
fetch('/api/products/68da56fc0561b958f6694e31/reviews?rating=5&limit=5')
```

#### Success Response (200)
```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "68e306e76c5c215db3281eb3",
        "_id": "68e306e76c5c215db3281eb3",
        "userId": "68cd71f3f31eb5d72a6c8e25",
        "userName": "Admin User",
        "name": "Admin User",
        "rating": 4,
        "title": "Excellent quality",
        "comment": "Great product! Really satisfied with the quality.",
        "content": "Great product! Really satisfied with the quality.",
        "reviewText": "Great product! Really satisfied with the quality.",
        "helpful": 0,
        "helpfulCount": 0,
        "verified": true,
        "isVerified": true,
        "hasPhotos": false,
        "photos": [],
        "size": 3,
        "comfort": 4,
        "durability": 5,
        "detailedRatingsSubmitted": true,
        "createdAt": "2025-10-06T00:01:43.428Z",
        "date": "2025-10-06T00:01:43.428Z"
      }
    ],
    "totalReviews": 1,
    "currentPage": 1,
    "totalPages": 1
  },
  "message": "Reviews retrieved successfully"
}
```

---

### 2. 📊 Get Product Rating Statistics
**Endpoint**: `GET /api/products/:productId/rating-stats`  
**Authentication**: ❌ Not Required  
**Description**: Get rating statistics and distribution for a product

#### Example Request
```javascript
fetch('/api/products/68da56fc0561b958f6694e31/rating-stats')
```

#### Success Response (200)
```json
{
  "success": true,
  "data": {
    "averageRating": 4.2,
    "totalReviews": 15,
    "recommendationPercentage": 87,
    "ratingDistribution": {
      "1": 1,
      "2": 0,
      "3": 2,
      "4": 7,
      "5": 5
    }
  },
  "message": "Rating statistics retrieved successfully"
}
```

---

### 3. ✍️ Submit Product Review
**Endpoint**: `POST /api/products/:productId/reviews`  
**Authentication**: ✅ **REQUIRED** (Bearer Token)  
**Description**: Submit a new review for a product

#### Request Headers
```javascript
{
  'Content-Type': 'application/json',
  'Authorization': 'Bearer <your-jwt-token>'
}
```

#### Request Body
```json
{
  "rating": 4,
  "comment": "Great product! Really satisfied with the quality.",
  "title": "Excellent quality",
  "images": [],
  "size": 3,
  "comfort": 4,
  "durability": 5,
  "detailedRatingsSubmitted": true
}
```

#### Field Specifications
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `rating` | number | ✅ Yes | Rating from 1-5 |
| `comment` | string | ✅ Yes | Review comment (cannot be empty) |
| `title` | string | ❌ No | Optional review title |
| `images` | array | ❌ No | Array of image URLs (max 2) |
| `size` | number | ❌ No | Size rating 1-5 |
| `comfort` | number | ❌ No | Comfort rating 1-5 |
| `durability` | number | ❌ No | Durability rating 1-5 |
| `detailedRatingsSubmitted` | boolean | ❌ No | Whether detailed ratings were provided |

#### Example Request
```javascript
const reviewData = {
  rating: 4,
  comment: "Great product! The quality exceeded my expectations.",
  title: "Excellent quality",
  size: 3,
  comfort: 4,
  durability: 5,
  detailedRatingsSubmitted: true
};

fetch('/api/products/68da56fc0561b958f6694e31/reviews', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${userToken}`
  },
  body: JSON.stringify(reviewData)
})
```

#### Success Response (201)
```json
{
  "success": true,
  "message": "Review submitted successfully",
  "reviewId": "68e306e76c5c215db3281eb3",
  "review": {
    "id": "68e306e76c5c215db3281eb3",
    "_id": "68e306e76c5c215db3281eb3",
    "userId": "68cd71f3f31eb5d72a6c8e25",
    "userName": "Admin User",
    "rating": 4,
    "comment": "Great product! The quality exceeded my expectations.",
    "title": "Excellent quality",
    "images": [],
    "helpful": 0,
    "verified": true,
    "size": 3,
    "comfort": 4,
    "durability": 5,
    "detailedRatingsSubmitted": true,
    "createdAt": "2025-10-06T00:01:43.428Z"
  }
}
```

---

### 4. 👍 Mark Review as Helpful
**Endpoint**: `POST /api/reviews/:reviewId/helpful`  
**Authentication**: ✅ **REQUIRED** (Bearer Token)  
**Description**: Mark a specific review as helpful

#### Example Request
```javascript
fetch('/api/reviews/68e306e76c5c215db3281eb3/helpful', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${userToken}`
  },
  body: JSON.stringify({})
})
```

#### Success Response (200)
```json
{
  "success": true,
  "data": {
    "reviewId": "68e306e76c5c215db3281eb3",
    "newHelpfulCount": 1
  },
  "message": "Review marked as helpful"
}
```

---

## 🚨 Error Handling

### Authentication Errors

#### 401 - No Token
```json
{
  "message": "Token missing, please login again"
}
```

#### 401 - Invalid Token
```json
{
  "message": "Invalid Token, please login again"
}
```

#### 401 - Expired Token
```json
{
  "message": "Token expired, please login again"
}
```

### Validation Errors

#### 400 - Invalid Rating
```json
{
  "success": false,
  "message": "Rating must be between 1 and 5"
}
```

#### 400 - Missing Comment
```json
{
  "success": false,
  "message": "Comment is required"
}
```

#### 400 - Duplicate Review
```json
{
  "success": false,
  "message": "You have already reviewed this product"
}
```

#### 400 - Already Marked Helpful
```json
{
  "success": false,
  "message": "You have already marked this review as helpful"
}
```

### Resource Errors

#### 404 - Product Not Found
```json
{
  "success": false,
  "message": "Product not found"
}
```

#### 404 - Review Not Found
```json
{
  "success": false,
  "message": "Review not found"
}
```

### Server Errors

#### 500 - Internal Server Error
```json
{
  "success": false,
  "message": "Failed to submit review. Please try again later."
}
```

---

## 💻 Frontend Implementation Examples

### React Hook for Reviews
```javascript
import { useState, useEffect } from 'react';

export const useProductReviews = (productId) => {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch reviews
  const fetchReviews = async (page = 1, limit = 10, rating = null) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit });
      if (rating) params.append('rating', rating);
      
      const response = await fetch(`/api/products/${productId}/reviews?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setReviews(data.data.reviews);
        setError(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch reviews');
    } finally {
      setLoading(false);
    }
  };

  // Fetch rating statistics
  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/products/${productId}/rating-stats`);
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch rating stats:', err);
    }
  };

  // Submit new review
  const submitReview = async (reviewData, authToken) => {
    try {
      const response = await fetch(`/api/products/${productId}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(reviewData)
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh reviews after successful submission
        await fetchReviews();
        await fetchStats();
        return { success: true, data: result };
      } else {
        return { success: false, error: result.message };
      }
    } catch (err) {
      return { success: false, error: 'Failed to submit review' };
    }
  };

  // Mark review as helpful
  const markHelpful = async (reviewId, authToken) => {
    try {
      const response = await fetch(`/api/reviews/${reviewId}/helpful`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({})
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh reviews to show updated helpful count
        await fetchReviews();
        return { success: true };
      } else {
        return { success: false, error: result.message };
      }
    } catch (err) {
      return { success: false, error: 'Failed to mark as helpful' };
    }
  };

  useEffect(() => {
    if (productId) {
      fetchReviews();
      fetchStats();
    }
  }, [productId]);

  return {
    reviews,
    stats,
    loading,
    error,
    fetchReviews,
    submitReview,
    markHelpful
  };
};
```

### Usage Example
```javascript
import React from 'react';
import { useProductReviews } from './hooks/useProductReviews';
import { useAuth } from './contexts/AuthContext';

const ProductReviews = ({ productId }) => {
  const { reviews, stats, loading, submitReview } = useProductReviews(productId);
  const { user, token } = useAuth();
  
  const handleSubmitReview = async (reviewData) => {
    if (!user || !token) {
      alert('Please login to submit a review');
      return;
    }

    const result = await submitReview(reviewData, token);
    
    if (result.success) {
      alert('Review submitted successfully!');
    } else {
      alert(`Error: ${result.error}`);
    }
  };

  if (loading) return <div>Loading reviews...</div>;

  return (
    <div>
      {/* Rating Statistics */}
      {stats && (
        <div className="rating-stats">
          <h3>Average Rating: {stats.averageRating}/5</h3>
          <p>{stats.totalReviews} reviews</p>
          <p>{stats.recommendationPercentage}% recommend this product</p>
        </div>
      )}

      {/* Reviews List */}
      <div className="reviews-list">
        {reviews.map(review => (
          <div key={review.id} className="review-item">
            <h4>{review.userName}</h4>
            <div>Rating: {review.rating}/5</div>
            {review.title && <h5>{review.title}</h5>}
            <p>{review.comment}</p>
            <small>Posted on {new Date(review.createdAt).toLocaleDateString()}</small>
            
            {/* Detailed Ratings */}
            {review.detailedRatingsSubmitted && (
              <div className="detailed-ratings">
                {review.size && <span>Size: {review.size}/5</span>}
                {review.comfort && <span>Comfort: {review.comfort}/5</span>}
                {review.durability && <span>Durability: {review.durability}/5</span>}
              </div>
            )}
            
            <button onClick={() => markHelpful(review.id, token)}>
              Helpful ({review.helpful})
            </button>
          </div>
        ))}
      </div>

      {/* Review Submission Form */}
      <ReviewForm onSubmit={handleSubmitReview} />
    </div>
  );
};
```

---

## 🧪 Testing

### Test Product ID
Use this product ID for testing: `68da56fc0561b958f6694e31`

### Test User Credentials
```javascript
// Admin User (can post reviews)
{
  "_id": "68cd71f3f31eb5d72a6c8e25",
  "email": "admin@yoraa.com",
  "name": "Admin User",
  "phNo": "7006114695",
  "isAdmin": true
}
```

### cURL Test Commands

#### Get Reviews
```bash
curl "http://localhost:8001/api/products/68da56fc0561b958f6694e31/reviews"
```

#### Get Rating Stats
```bash
curl "http://localhost:8001/api/products/68da56fc0561b958f6694e31/rating-stats"
```

#### Submit Review (with valid token)
```bash
curl -X POST "http://localhost:8001/api/products/68da56fc0561b958f6694e31/reviews" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "rating": 4,
    "comment": "Great product!",
    "title": "Love it!",
    "size": 3,
    "comfort": 4,
    "durability": 5,
    "detailedRatingsSubmitted": true
  }'
```

---

## ✅ Integration Checklist

### Authentication Setup
- [ ] Ensure user authentication system provides JWT tokens
- [ ] Include JWT token in Authorization header for review submissions
- [ ] Handle authentication errors (401, 403)
- [ ] Implement login redirect for unauthenticated users

### Review Display
- [ ] Implement reviews list with pagination
- [ ] Display rating statistics
- [ ] Show detailed ratings (size, comfort, durability)
- [ ] Handle empty states (no reviews)

### Review Submission
- [ ] Create review submission form
- [ ] Validate required fields (rating, comment)
- [ ] Handle detailed ratings input
- [ ] Show success/error messages
- [ ] Prevent duplicate submissions

### Error Handling
- [ ] Handle network errors
- [ ] Display user-friendly error messages
- [ ] Implement retry mechanisms
- [ ] Validate user input before submission

### User Experience
- [ ] Show loading states
- [ ] Implement optimistic updates
- [ ] Add confirmation dialogs
- [ ] Mobile-responsive design

---

## 🔧 Environment Configuration

### Base URL
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8001';
```

### API Endpoints
```javascript
const ENDPOINTS = {
  GET_REVIEWS: (productId) => `/api/products/${productId}/reviews`,
  GET_RATING_STATS: (productId) => `/api/products/${productId}/rating-stats`,
  SUBMIT_REVIEW: (productId) => `/api/products/${productId}/reviews`,
  MARK_HELPFUL: (reviewId) => `/api/reviews/${reviewId}/helpful`
};
```

---

## 📞 Support & Questions

If you encounter any issues during integration:

1. **Check Authentication**: Ensure valid JWT tokens are being sent
2. **Verify User Exists**: Confirm the user ID in the token exists in the database  
3. **Check Product ID**: Ensure the product exists in the database
4. **Review Console Logs**: Backend logs detailed error information
5. **Test with cURL**: Use the provided cURL commands to isolate issues

---

## 🎉 Final Notes

- ✅ **Backend is fully tested and working**
- ✅ **All endpoints return expected response formats**
- ✅ **Authentication and authorization working correctly**
- ✅ **Error handling implemented**
- ✅ **Both users and admins can submit reviews**
- ✅ **Duplicate review prevention working**
- ✅ **Input validation working**

The review system is ready for frontend integration! 🚀
