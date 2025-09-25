#!/bin/bash

# PM Portfolio Setup Script
# This script sets up the development environment for the PM Portfolio project

set -e

echo "🚀 Setting up PM Portfolio Development Environment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if required tools are installed
check_requirements() {
    print_status "Checking system requirements..."
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
        exit 1
    fi
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm."
        exit 1
    fi
    
    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_warning "Docker is not installed. Docker is required for containerization."
        print_warning "Please install Docker from https://docker.com/"
    fi
    
    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        print_warning "Docker Compose is not installed."
        print_warning "Please install Docker Compose from https://docker.com/"
    fi
    
    print_status "System requirements check completed"
}

# Install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    
    # Install root dependencies
    npm install
    
    # Install backend dependencies
    cd server
    npm install
    cd ..
    
    # Install frontend dependencies
    cd client
    npm install
    cd ..
    
    print_status "Dependencies installed successfully"
}

# Setup environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    # Create backend .env file if it doesn't exist
    if [ ! -f "server/.env" ]; then
        cp server/env.example server/.env
        print_warning "Created server/.env from template. Please update with your actual values."
    fi
    
    # Create frontend .env file if it doesn't exist
    if [ ! -f "client/.env" ]; then
        cat > client/.env << EOF
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXXXX
EOF
        print_warning "Created client/.env. Please update with your actual values."
    fi
    
    print_status "Environment variables setup completed"
}

# Setup database
setup_database() {
    print_status "Setting up database..."
    
    # Check if PostgreSQL is running
    if command -v pg_isready &> /dev/null; then
        if pg_isready -q; then
            print_status "PostgreSQL is running"
        else
            print_warning "PostgreSQL is not running. Please start PostgreSQL service."
        fi
    else
        print_warning "PostgreSQL is not installed. Please install PostgreSQL."
    fi
    
    # Check if Redis is running
    if command -v redis-cli &> /dev/null; then
        if redis-cli ping &> /dev/null; then
            print_status "Redis is running"
        else
            print_warning "Redis is not running. Please start Redis service."
        fi
    else
        print_warning "Redis is not installed. Please install Redis."
    fi
    
    print_status "Database setup completed"
}

# Build the project
build_project() {
    print_status "Building the project..."
    
    # Build backend
    cd server
    npm run build
    cd ..
    
    # Build frontend
    cd client
    npm run build
    cd ..
    
    print_status "Project built successfully"
}

# Run tests
run_tests() {
    print_status "Running tests..."
    
    # Run backend tests
    cd server
    npm test -- --passWithNoTests
    cd ..
    
    # Run frontend tests
    cd client
    npm test -- --watchAll=false --passWithNoTests
    cd ..
    
    print_status "Tests completed"
}

# Main execution
main() {
    echo "Starting PM Portfolio setup..."
    
    check_requirements
    install_dependencies
    setup_environment
    setup_database
    build_project
    run_tests
    
    print_status "Setup completed successfully!"
    
    echo ""
    echo "🎉 PM Portfolio is ready for development!"
    echo ""
    echo "Next steps:"
    echo "1. Update server/.env with your actual API keys and database URLs"
    echo "2. Update client/.env with your actual configuration"
    echo "3. Start the development servers with: npm run dev"
    echo "4. Visit http://localhost:3000 to see the application"
    echo ""
    echo "For production deployment:"
    echo "1. Run: docker-compose up -d"
    echo "2. Apply Kubernetes manifests: kubectl apply -f k8s/"
    echo ""
}

# Run main function
main "$@"
