# StatueStore - E-Commerce Website

A modern e-commerce website for selling statues and sculptures with admin panel and Google OAuth authentication.

## Features

- **User Authentication**: Google OAuth integration
- **Admin Dashboard**: Product management for administrators
- **Product Catalog**: Browse, search, and filter products
- **Image Upload**: Multiple image upload support for products
- **Responsive Design**: Works on desktop and mobile devices
- **MongoDB Integration**: Robust data storage

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **Authentication**: Passport.js with Google OAuth
- **Template Engine**: EJS
- **File Upload**: Multer
- **Styling**: Custom CSS with responsive design

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or cloud instance)
- Google OAuth credentials

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd E_commerce_Statue
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```
   MONGODB_URI=mongodb://localhost:27017/statue_store
   SESSION_SECRET=your_session_secret_key_here
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   PORT=3000
   ADMIN_EMAIL=admin@example.com
   ```

4. **Configure Google OAuth**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing one
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add authorized redirect URI: `http://localhost:3000/auth/google/callback`
   - Copy Client ID and Client Secret to your `.env` file

5. **Start MongoDB**
   Make sure MongoDB is running on your system.

6. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

7. **Access the application**
   - Open your browser and go to `http://localhost:3000`
   - Click "Login" and authenticate with Google
   - If your email matches `ADMIN_EMAIL` in `.env`, you'll have admin access

## Admin Features

- **Dashboard**: Overview of products and statistics
- **Add Products**: Create new product listings with images
- **Edit Products**: Modify existing product information
- **Delete Products**: Remove products from the catalog
- **Manage Status**: Control product availability and featured status

## Project Structure

```
E_commerce_Statue/
├── config/
│   ├── auth.js          # Authentication middleware
│   ├── database.js      # MongoDB connection
│   └── passport.js      # Passport configuration
├── models/
│   ├── Product.js       # Product model
│   └── User.js          # User model
├── routes/
│   ├── admin.js         # Admin routes
│   ├── auth.js          # Authentication routes
│   └── index.js         # Main routes
├── views/
│   ├── admin/           # Admin templates
│   ├── partials/        # Reusable templates
│   ├── error.ejs        # Error page
│   ├── index.ejs        # Homepage
│   └── login.ejs        # Login page
├── public/
│   ├── css/
│   ├── js/
│   └── uploads/         # Product images
├── server.js            # Main server file
└── package.json
```

## Usage

### For Regular Users
1. Visit the homepage to browse products
2. Login with Google to access full features
3. Browse products by category and material
4. Search for specific products

### For Administrators
1. Login with the admin email configured in `.env`
2. Access the Admin Dashboard from the navigation
3. Add new products with images and detailed information
4. Manage existing products (edit/delete)
5. Control product visibility and featured status

## Database Schema

### User Model
- Google ID, email, name, profile picture
- Admin status (determined by email match)

### Product Model
- Name, description, price, category, material
- Dimensions (height, width, depth)
- Weight, images array
- Stock status, featured status
- Creation timestamps

## Security Features

- Session management with MongoDB store
- File upload validation (size and type)
- Admin route protection
- Environment variable protection
- CSRF protection through method override

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues or questions, please create an issue in the GitHub repository.