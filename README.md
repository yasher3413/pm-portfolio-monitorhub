# 🖥️ MonitorHub - Product Aggregator Portfolio

A full-stack product aggregation platform demonstrating technical PM skills including full-stack development, API integration, system optimization, and deployment automation.

## 🚀 Live Demo

- **Frontend**: React application with real-time product search
- **Backend**: Node.js/Express API with product aggregation
- **Features**: Search, filtering, product comparison, and external links

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Tailwind CSS** - Utility-first CSS framework
- **Redux Toolkit** - State management
- **Axios** - HTTP client for API calls

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe development
- **Prisma** - Database ORM
- **Redis** - Caching layer
- **JWT** - Authentication

### Infrastructure
- **Docker** - Containerization
- **Kubernetes** - Container orchestration
- **Nginx** - Reverse proxy and load balancer
- **Jenkins** - CI/CD pipeline
- **PostgreSQL** - Primary database

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Git

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd pm-portfolio
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 3. Environment Setup
```bash
# Copy environment files
cp server/env.example server/.env
cp client/env.example client/.env
```

### 4. Start Development Servers
```bash
# From root directory - starts both frontend and backend
npm run dev

# Or start individually:
# Backend (port 5001)
cd server && npm run dev

# Frontend (port 3000)
cd client && npm start
```

### 5. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001
- **API Docs**: http://localhost:5001/api-docs

## 🔧 Available Scripts

### Root Level
```bash
npm run dev          # Start both frontend and backend
npm run build        # Build both applications
npm run test         # Run tests for both applications
```

### Backend (server/)
```bash
npm run dev          # Start development server
npm run build        # Build TypeScript
npm run start        # Start production server
npm run test         # Run backend tests
```

### Frontend (client/)
```bash
npm start            # Start development server
npm run build        # Build for production
npm test             # Run frontend tests
npm run eject        # Eject from Create React App
```

## 📁 Project Structure

```
pm-portfolio/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── store/          # Redux store and slices
│   │   └── utils/          # Utility functions
│   ├── public/             # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Express middleware
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   └── index.ts        # Server entry point
│   ├── prisma/             # Database schema
│   └── package.json
├── docker/                 # Docker configurations
├── k8s/                   # Kubernetes manifests
├── jenkins/               # CI/CD pipeline
├── docs/                  # Documentation
└── package.json           # Root package.json
```

## 🌟 Key Features

### Product Aggregation
- **Real-time Search**: Search across multiple product sources
- **Price Comparison**: Compare prices from different retailers
- **Product Details**: Comprehensive product information
- **External Links**: Direct links to purchase products

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Fast Loading**: Optimized with caching and CDN
- **Intuitive Search**: Smart search with filters
- **Product Cards**: Beautiful product display with ratings

### Technical Features
- **API Integration**: RESTful API with proper error handling
- **State Management**: Redux for predictable state updates
- **Authentication**: JWT-based user authentication
- **Caching**: Redis for improved performance
- **Analytics**: Google Analytics integration

## 🚀 Deployment

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:5001
```

### Kubernetes Deployment
```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment status
kubectl get pods -n pm-portfolio
```

### Production Deployment
```bash
# Build for production
npm run build

# Start production servers
npm run start:prod
```

## 📊 Performance Optimizations

- **CDN Integration**: Static asset delivery optimization
- **Redis Caching**: API response caching
- **Image Optimization**: Compressed and optimized images
- **Code Splitting**: Lazy loading for better performance
- **Database Indexing**: Optimized database queries

## 🔒 Security Features

- **JWT Authentication**: Secure user authentication
- **Input Validation**: Sanitized user inputs
- **CORS Configuration**: Cross-origin request security
- **Environment Variables**: Secure configuration management
- **HTTPS Ready**: SSL/TLS configuration

## 📈 Analytics & Monitoring

- **Google Analytics**: User behavior tracking
- **Custom Events**: Product interaction tracking
- **Error Logging**: Comprehensive error monitoring
- **Performance Metrics**: Application performance tracking

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎯 Portfolio Highlights

This project demonstrates the following PM-relevant technical skills:

- ✅ **Full-Stack Development**: Complete React + Node.js application
- ✅ **API Design**: RESTful API with proper documentation
- ✅ **System Optimization**: Caching, CDN, and performance optimization
- ✅ **DevOps**: Docker, Kubernetes, and CI/CD pipeline
- ✅ **User Experience**: Responsive design and intuitive interface
- ✅ **Data Integration**: Real-time product aggregation
- ✅ **Security**: Authentication and input validation
- ✅ **Analytics**: User tracking and behavior analysis

## 📞 Contact

**Your Name** - [your-email@example.com](mailto:your-email@example.com)

Project Link: [https://github.com/yourusername/pm-portfolio](https://github.com/yourusername/pm-portfolio)