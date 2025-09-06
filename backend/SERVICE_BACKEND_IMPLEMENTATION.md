# Service Backend Implementation

This document outlines the complete backend implementation for the ViewServices functionality, including models, controllers, routes, and data flow.

## 📁 File Structure

```
backend/src/
├── model/
│   └── ServiceModel.js                    # Service database model
├── controllers/
│   └── serviceControllers/
│       └── serviceController.js           # Service business logic
├── router/
│   └── services/
│       └── serviceRoutes.js               # Service API routes
├── middleware/
│   ├── validation-middleware/
│   │   └── serviceValidation.js           # Service data validation
│   └── profile-update-middleware/
│       └── profileUpdateMiddleware.js     # Profile update hooks
└── index.js                               # Main server file (updated)
```

## 🗄️ Database Model

### ServiceModel.js

**Schema Fields:**

- `userId` (ObjectId, required): Reference to user
- `providerName` (String): Provider display name
- `providerAvatar` (String): Provider avatar URL
- `title` (String, required, max 50 chars): Service title
- `subTitle` (String, required, max 100 chars): Service subtitle
- `category` (String, required): Service category
- `subCategory` (String, required): Service subcategory
- `description` (String, required, max 1000 chars): Service description
- `price` (Number, required, 500-1000000): Service price in yen
- `deliveryTime` (Number, required, 1-99): Delivery time in days
- `revisions` (Number, required, 0-10): Number of revisions
- `proposals` (Number, required, 1-20): Number of proposals
- `images` ([String]): Array of image URLs
- `status` (String, enum): "active", "inactive", "draft"
- `isPublished` (Boolean, default false): Publication status
- `rating` (Number, 0-5, default 0): Service rating
- `reviews` (Number, default 0): Number of reviews
- `createdAt`, `updatedAt` (Timestamps): Auto-generated

**Indexes:**

- `userId` + `status`
- `category` + `subCategory`
- `isPublished` + `status`
- `price`
- `rating`
- `createdAt`
- `deliveryTime`

**Static Methods:**

- `getPublishedServices(filters)`: Get published services with filtering
- `getServicesByUserId(userId, filters)`: Get user's services

**Instance Methods:**

- `updateProviderInfo()`: Update provider info from profile

## 🔧 Controllers

### serviceController.js

**Endpoints:**

#### Public Endpoints (No Authentication)

1. **GET /api/services/public** - Get published services

   - Query params: category, subCategory, minPrice, maxPrice, minRating, searchQuery, sortBy, sortOrder, page, limit
   - Returns: services array + pagination info

2. **GET /api/services/details/:serviceId** - Get service details

   - Returns: single service with provider info

3. **GET /api/services/categories** - Get categories and subcategories
   - Returns: categories array with subcategories

#### Protected Endpoints (Authentication Required)

1. **POST /api/services** - Create new service

   - Body: CreateServiceData interface
   - Returns: created service

2. **GET /api/services/user** - Get user's services

   - Query params: status, isPublished, page, limit
   - Returns: user's services + pagination

3. **GET /api/services/:serviceId** - Get specific service

   - Returns: service details

4. **PUT /api/services/:serviceId** - Update service

   - Body: partial service data
   - Returns: updated service

5. **DELETE /api/services/:serviceId** - Delete service
   - Returns: success message

## 🛣️ Routes

### serviceRoutes.js

**Route Configuration:**

- Public routes: `/public`, `/details/:serviceId`, `/categories`
- Protected routes: All CRUD operations with authentication
- Validation middleware applied to create and update operations

## 🔒 Middleware

### Validation Middleware

**serviceValidation.js:**

- `validateServiceData()`: Full validation for service creation
- `validateServiceUpdate()`: Partial validation for service updates

**Validation Rules:**

- Title: 1-50 characters
- Subtitle: 1-100 characters
- Description: 1-1000 characters
- Price: ¥500-¥1,000,000 (frontend sends as string)
- Delivery time: 1-99 days (frontend sends as string)
- Revisions: 0-10 (frontend sends as string)
- Proposals: 1-20 (frontend sends as string)
- Status: active/inactive/draft
- Category: predefined list
- Images: array of strings (optional)
- isPublished: boolean (optional)

### Profile Update Middleware

**profileUpdateMiddleware.js:**

- Automatically updates service provider info when user profile is updated
- Runs asynchronously to avoid blocking profile updates

## 📤 File Upload

### Service Images Upload

**Endpoint:** `POST /api/upload/service-images`

- Accepts multiple images (up to 10)
- Stores in `/public/upload/service-images/`
- Returns array of file URLs

**Configuration:**

- File size limit: 100MB
- Supported formats: All image types
- Unique filename generation with timestamp

## 🔄 Data Flow

### 1. Service Creation Flow

```
Frontend → POST /api/services → Validation → Controller → Database → Response
```

### 2. Service Listing Flow

```
Frontend → GET /api/services/public → Controller → Database Query → Filtering → Pagination → Response
```

### 3. Profile Update Flow

```
Profile Update → Middleware → Update Service Provider Info → Database Update
```

### 4. Image Upload Flow

```
Frontend → POST /api/upload/service-images → Multer → File Storage → URL Response
```

## 📊 Filtering & Search

### Published Services Filtering

- **Category/Subcategory**: Exact match
- **Price Range**: Min/Max price filtering
- **Rating**: Minimum rating filter
- **Search**: Text search in title, subtitle, description
- **Sorting**: By price, rating, createdAt, deliveryTime
- **Pagination**: Page-based with configurable limit

### Query Parameters

```javascript
{
  category: "it-programming",
  subCategory: "web-development",
  minPrice: 1000,
  maxPrice: 50000,
  minRating: 4,
  searchQuery: "web design",
  sortBy: "price",
  sortOrder: "asc",
  page: 1,
  limit: 10
}
```

## 🔗 Integration Points

### Profile Integration

- Services automatically populate provider info from user profiles
- Provider info updates when profile changes
- Virtual population for real-time provider data

### Authentication Integration

- JWT token validation for protected routes
- User ID extraction from token for service ownership

### File Upload Integration

- Static file serving for uploaded images
- Automatic directory creation
- Error handling for upload failures

## 🚀 Performance Optimizations

### Database

- Strategic indexes for common queries
- Lean queries for read operations
- Pagination to limit result sets

### Caching

- Provider info caching in service documents
- Efficient population of related data

### File Handling

- Asynchronous file operations
- Proper error handling and cleanup

## 🔧 Configuration

### Environment Variables

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017/jcb
CORS_ORIGIN=http://localhost:3000
```

### File Upload Limits

- Max file size: 100MB
- Max files per upload: 10
- Supported formats: All image types

## 🧪 Testing Considerations

### API Testing

- Test all CRUD operations
- Validate filtering and search
- Test file upload functionality
- Verify authentication requirements

### Data Validation

- Test boundary conditions
- Verify category/subcategory validation
- Test price and numeric field validation

### Error Handling

- Test invalid data scenarios
- Verify proper error responses
- Test file upload failures

## 📝 API Response Format

### Success Response

```javascript
{
  success: true,
  message: "Operation successful",
  data: {...},
  pagination: {...} // if applicable
}
```

### Error Response

```javascript
{
  success: false,
  message: "Error description",
  error: "Detailed error message"
}
```

### Validation Error Response

```javascript
{
  success: false,
  message: "Validation failed",
  errors: ["Error 1", "Error 2"]
}
```

## 🎯 Frontend Integration

### CreateServiceData Interface

The backend now fully supports the frontend `CreateServiceData` interface:

```typescript
interface CreateServiceData {
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: string; // Frontend sends as string
  deliveryTime: string; // Frontend sends as string
  revisions: string; // Frontend sends as string
  proposals: string; // Frontend sends as string
  images: string[]; // Array of full URL paths
  status: "active" | "inactive" | "draft";
  isPublished: boolean;
}
```

### Key Features for Frontend Compatibility

- **String to Number Conversion**: Backend automatically converts string values to numbers for numeric fields
- **Partial Updates**: Update endpoint supports partial data updates
- **Image Handling**: Supports array of image URLs from frontend upload
- **Validation**: Comprehensive validation matching frontend requirements
- **Error Handling**: Detailed error messages for frontend display
- **Provider Info**: Automatic population and updates from user profiles

This implementation provides a complete, scalable backend for the ViewServices functionality with proper validation, authentication, file handling, and performance optimizations, fully compatible with the frontend requirements.
