# JCB Frontend

## SpeedDial Component

The SpeedDial component is a floating action button that provides quick navigation to all major pages in the application. It appears at the bottom-right corner of all pages except the homepage.

### Features

- **Fixed Position**: Always visible at bottom-right corner
- **Quick Navigation**: Access to all major pages with one click
- **Material Design**: Built using MUI (Material-UI) components
- **Responsive**: Works on all screen sizes
- **Accessible**: Proper ARIA labels and keyboard navigation

### Navigation Items

The SpeedDial includes the following navigation options:

1. **Home** - Navigate to homepage
2. **Browse Services** - View and filter all available services
3. **Create Service** - Navigate to service creation page
4. **Profile** - Navigate to user profile page
5. **Logout** - Clear authentication tokens and return to homepage

### Usage

The SpeedDial component is automatically included in the following pages:

- `/services` - ViewServices component
- `/create-service` - CreateService component
- `/profile` - Profile component
- `/login` - Login component
- `/register` - Register component

### Implementation

```tsx
import SpeedDial from "../../components/atoms/SpeedDial";

// Add to your component
<SpeedDial />;
```

### Styling

The SpeedDial uses MUI's theme system with custom colors that match the application's green theme:

- Primary: `#10b981` (Green)
- Secondary: `#059669` (Darker Green)

### Dependencies

- `@mui/material` - Core Material-UI components
- `@mui/icons-material` - Material Design icons
- `@emotion/react` & `@emotion/styled` - CSS-in-JS styling
- `react-router-dom` - Navigation functionality
- `react-redux` - State management for logout functionality

### Customization

To customize the SpeedDial:

1. Modify the `actions` array in `SpeedDial.tsx`
2. Update the theme colors in `main.tsx`
3. Adjust positioning via the `sx` prop
4. Add/remove navigation items as needed

### Logout Functionality

The Logout action in the SpeedDial:

- Dispatches the `logout` action to clear authentication state
- Removes user token and data from localStorage
- Resets Redux auth state
- Redirects user to homepage

## Categories System

The application uses a comprehensive category and subcategory system for services, defined in `src/constants/categories.ts`.

### Category Structure

Categories include:

- **IT & Programming** - Web development, mobile apps, AI/ML, etc.
- **Design** - Logo design, UI/UX, graphic design, etc.
- **Writing & Translation** - Content writing, translation services, etc.
- **Digital Marketing** - SEO, social media, email marketing, etc.
- **Video & Animation** - Video editing, animation, photography, etc.
- **Business Services** - Business plans, market research, etc.
- **Casual Counselling** - Love consultation, life advice, etc.
- And many more...

### Usage

```tsx
import { CATEGORIES, getSubCategories } from "../../constants/categories";

// Get all categories
const allCategories = CATEGORIES;

// Get subcategories for a specific category
const subCategories = getSubCategories("it-programming");
```

## ViewServices Component

A comprehensive service browsing interface with advanced filtering and search capabilities.

### Features

- **Left Sidebar Filtering**: Category, subcategory, price range, rating filters
- **Search Functionality**: Text-based service search
- **Sorting Options**: Sort by price, rating, delivery time, or creation date
- **Responsive Grid Layout**: Displays services in an attractive card format
- **Service Information**: Shows title, subtitle, description, price, delivery time, rating, and reviews

### Service Display

Each service card shows:

- Service image
- Title and subtitle
- Star rating with review count
- Delivery time and revision count
- Provider information
- Price
- View Details button

### Filtering System

- **Category Filter**: Select from main service categories
- **Subcategory Filter**: Refine by specific service types
- **Price Range**: Set minimum and maximum price limits
- **Rating Filter**: Filter by minimum star rating
- **Search**: Text-based search across titles and descriptions

### Implementation

```tsx
import ViewServices from "./app/view-services/ViewServices";

// Route in App.tsx
<Route path="/services" element={<ViewServices />} />;
```

## Service Model

The Service interface includes all necessary fields for both creation and viewing:

```tsx
interface Service {
  _id: string;
  userId: string;
  title: string;
  subTitle: string;
  category: string;
  subCategory: string;
  description: string;
  price: number;
  deliveryTime: number;
  revisions: number;
  proposals: number;
  images: string[];
  status: "active" | "inactive" | "draft";
  isPublished: boolean;
  rating: number;
  reviews: number;
  createdAt: string;
  updatedAt: string;
}
```

### Backend Integration

The backend Service model has been updated to include:

- `status` field for service state management
- `isPublished` field for publication control
- `rating` field for service ratings
- `reviews` field for review count
- Proper indexing for performance optimization
