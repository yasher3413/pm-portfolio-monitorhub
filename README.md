# MonitorHub - Product Aggregator Portfolio

A full-stack product aggregation platform demonstrating modern web development skills for Product Management applications.

## 🚀 Live Demo

- **Frontend**: React application with modern UI/UX
- **Backend**: Node.js API with product aggregation
- **Features**: Search, filtering, product comparison, user authentication

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **Redux Toolkit** - State management
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **Prisma** - Database ORM
- **Redis** - Caching layer
- **JWT** - Authentication tokens

### DevOps & Deployment
- **Docker** - Containerization
- **Kubernetes** - Container orchestration
- **Jenkins** - CI/CD pipeline
- **Nginx** - Reverse proxy
- **Google Analytics** - User tracking

## 📁 Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── store/          # Redux store and slices
│   │   └── utils/          # Utility functions
│   └── public/             # Static assets
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utility functions
│   └── prisma/             # Database schema
├── docker/                 # Docker configurations
├── k8s/                    # Kubernetes manifests
├── jenkins/                # CI/CD pipeline
└── docs/                   # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd pm-portfolio-aggregator
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd client && npm install
   cd ../server && npm install
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5001

## 🎯 Features

### Product Aggregation
- ✅ Real-time product search across multiple retailers
- ✅ Advanced filtering (price, brand, rating, specifications)
- ✅ Product comparison and recommendations
- ✅ Price tracking and alerts

### User Experience
- ✅ Responsive design for all devices
- ✅ Intuitive search and navigation
- ✅ Fast loading with optimized performance
- ✅ Accessibility features

### Authentication & Security
- ✅ OAuth2 integration (Google, GitHub)
- ✅ JWT-based session management
- ✅ Rate limiting and security headers
- ✅ Input validation and sanitization

### Analytics & Monitoring
- ✅ Google Analytics integration
- ✅ Custom event tracking
- ✅ Performance monitoring
- ✅ Error tracking and logging

## 🏗️ Architecture

### System Design
- **Microservices Architecture**: Separated frontend and backend services
- **API-First Design**: RESTful APIs with proper versioning
- **Caching Strategy**: Redis for search results and session data
- **Database Design**: PostgreSQL with Prisma ORM

### Performance Optimization
- **CDN Integration**: Static asset delivery
- **Image Optimization**: Compressed and responsive images
- **Code Splitting**: Lazy loading for better performance
- **Caching**: Multi-layer caching strategy

## 🚀 Deployment

### Docker Deployment
```bash
docker-compose up -d
```

### Kubernetes Deployment
```bash
kubectl apply -f k8s/
```

### CI/CD Pipeline
- Automated testing on pull requests
- Docker image building and pushing
- Kubernetes deployment automation
- Environment-specific configurations

## 📊 API Documentation

### Endpoints

#### Products
- `GET /api/products/search` - Search products with filters
- `GET /api/products/:id` - Get product details
- `GET /api/products/meta/trending` - Get trending products
- `GET /api/products/meta/categories` - Get categories and filters

#### Authentication
- `GET /api/auth/google` - Google OAuth login
- `GET /api/auth/github` - GitHub OAuth login
- `GET /api/auth/verify` - Verify JWT token

#### Analytics
- `POST /api/analytics/track` - Track custom events
- `POST /api/analytics/ga` - Google Analytics events

## 🧪 Testing

```bash
# Run all tests
npm test

# Run frontend tests
cd client && npm test

# Run backend tests
cd server && npm test
```

## 📈 Performance Metrics

- **Lighthouse Score**: 95+ (Performance, Accessibility, Best Practices, SEO)
- **API Response Time**: <200ms average
- **Search Results**: <500ms with caching
- **Page Load Time**: <2s initial load

## 🔧 Development

### Code Quality
- ESLint configuration for consistent code style
- Prettier for code formatting
- Husky for git hooks
- TypeScript for type safety

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Your Name** - Product Manager Portfolio Project

## 🙏 Acknowledgments

- Unsplash for product images
- Tailwind CSS for the design system
- React and Node.js communities
- All the open-source libraries used

---

**Built with ❤️ for Product Management applications**