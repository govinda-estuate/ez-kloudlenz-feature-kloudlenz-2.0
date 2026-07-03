#!/bin/bash

# KloudLenz Deployment Script
# This script builds and deploys both backend and frontend applications

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BACKEND_DIR="kloudlenz"
FRONTEND_DIR="kloudlenzui"
BUILD_ONLY=false
RUN_BACKEND=false
RUN_FRONTEND=false

# Function to print colored messages
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_section() {
    echo -e "\n${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}\n"
}

# Function to check prerequisites
check_prerequisites() {
    print_section "Checking Prerequisites"
    
    # Check Java
    if ! command -v java &> /dev/null; then
        print_error "Java is not installed. Please install Java 8 or higher."
        exit 1
    fi
    JAVA_VERSION=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}')
    print_message "Java version: $JAVA_VERSION"
    
    # Check Maven
    if ! command -v mvn &> /dev/null && [ ! -f "$BACKEND_DIR/mvnw" ]; then
        print_error "Maven is not installed and mvnw wrapper not found."
        exit 1
    fi
    if command -v mvn &> /dev/null; then
        MVN_CMD="mvn"
        print_message "Using system Maven"
    else
        MVN_CMD="./mvnw"
        print_message "Using Maven wrapper"
    fi
    
    # Check Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js is not installed. Please install Node.js."
        exit 1
    fi
    NODE_VERSION=$(node --version)
    print_message "Node.js version: $NODE_VERSION"
    
    # Check npm
    if ! command -v npm &> /dev/null; then
        print_error "npm is not installed. Please install npm."
        exit 1
    fi
    NPM_VERSION=$(npm --version)
    print_message "npm version: $NPM_VERSION"
    
    print_message "All prerequisites are met!"
}

# Function to build backend
build_backend() {
    print_section "Building Backend (Spring Boot)"
    
    cd "$BACKEND_DIR"
    
    print_message "Cleaning previous builds..."
    $MVN_CMD clean
    
    print_message "Building Spring Boot application..."
    $MVN_CMD package -DskipTests
    
    if [ $? -eq 0 ]; then
        print_message "Backend build completed successfully!"
        JAR_FILE=$(find target -name "kloud-*.jar" -not -name "*-sources.jar" | head -n 1)
        if [ -n "$JAR_FILE" ]; then
            print_message "JAR file created: $JAR_FILE"
        fi
    else
        print_error "Backend build failed!"
        exit 1
    fi
    
    cd ..
}

# Function to build frontend
build_frontend() {
    print_section "Building Frontend (React + Vite)"
    
    cd "$FRONTEND_DIR"
    
    print_message "Checking if node_modules exists..."
    if [ ! -d "node_modules" ]; then
        print_warning "node_modules not found. Installing dependencies..."
        npm install
    else
        print_message "Dependencies already installed. Skipping npm install."
    fi
    
    print_message "Building React application with Vite..."
    npm run build
    
    if [ $? -eq 0 ]; then
        print_message "Frontend build completed successfully!"
        if [ -d "build" ]; then
            print_message "Build output directory: build/"
        elif [ -d "dist" ]; then
            print_message "Build output directory: dist/"
        fi
    else
        print_error "Frontend build failed!"
        exit 1
    fi
    
    cd ..
}

# Function to run backend
run_backend() {
    print_section "Starting Backend Server"
    
    cd "$BACKEND_DIR"
    
    JAR_FILE=$(find target -name "kloud-*.jar" -not -name "*-sources.jar" | head -n 1)
    
    if [ -z "$JAR_FILE" ]; then
        print_warning "JAR file not found. Building backend first..."
        build_backend
        JAR_FILE=$(find target -name "kloud-*.jar" -not -name "*-sources.jar" | head -n 1)
    fi
    
    print_message "Starting Spring Boot application..."
    print_message "Backend will run on: http://localhost:8080"
    print_warning "Press Ctrl+C to stop the backend server"
    
    java -jar "$JAR_FILE" &
    BACKEND_PID=$!
    echo $BACKEND_PID > ../backend.pid
    print_message "Backend started with PID: $BACKEND_PID"
    
    cd ..
}

# Function to run frontend
run_frontend() {
    print_section "Starting Frontend Development Server (Vite)"
    
    cd "$FRONTEND_DIR"
    
    print_message "Checking if node_modules exists..."
    if [ ! -d "node_modules" ]; then
        print_warning "node_modules not found. Installing dependencies..."
        npm install
    fi
    
    print_message "Starting Vite development server..."
    print_message "Frontend will run on: http://localhost:3000 (or configured port)"
    print_warning "Press Ctrl+C to stop the frontend server"
    
    npm start &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > ../frontend.pid
    print_message "Frontend started with PID: $FRONTEND_PID"
    
    cd ..
}

# Function to stop running services
stop_services() {
    print_section "Stopping Services"
    
    if [ -f "backend.pid" ]; then
        BACKEND_PID=$(cat backend.pid)
        if ps -p $BACKEND_PID > /dev/null 2>&1; then
            print_message "Stopping backend (PID: $BACKEND_PID)..."
            kill $BACKEND_PID
            rm backend.pid
        else
            print_warning "Backend process not running"
            rm backend.pid
        fi
    fi
    
    if [ -f "frontend.pid" ]; then
        FRONTEND_PID=$(cat frontend.pid)
        if ps -p $FRONTEND_PID > /dev/null 2>&1; then
            print_message "Stopping frontend (PID: $FRONTEND_PID)..."
            kill $FRONTEND_PID
            rm frontend.pid
        else
            print_warning "Frontend process not running"
            rm frontend.pid
        fi
    fi
    
    # Also try to kill any remaining Java/Node processes
    pkill -f "kloud-.*\.jar" 2>/dev/null || true
    pkill -f "vite" 2>/dev/null || true
    
    print_message "Services stopped"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --build-only)
            BUILD_ONLY=true
            shift
            ;;
        --run-backend)
            RUN_BACKEND=true
            shift
            ;;
        --run-frontend)
            RUN_FRONTEND=true
            shift
            ;;
        --stop)
            stop_services
            exit 0
            ;;
        --help|-h)
            echo "Usage: ./deploy.sh [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  --build-only      Only build both applications, don't run them"
            echo "  --run-backend     Build and run the backend server"
            echo "  --run-frontend    Build and run the frontend development server"
            echo "  --stop            Stop all running services"
            echo "  --help, -h        Show this help message"
            echo ""
            echo "Examples:"
            echo "  ./deploy.sh                    # Build both applications"
            echo "  ./deploy.sh --build-only        # Build only, don't run"
            echo "  ./deploy.sh --run-backend       # Build and run backend"
            echo "  ./deploy.sh --run-frontend      # Build and run frontend"
            echo "  ./deploy.sh --stop              # Stop all services"
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Main execution
print_section "KloudLenz Deployment Script"

# Check prerequisites
check_prerequisites

# Build applications
build_backend
build_frontend

# Run services if requested
if [ "$BUILD_ONLY" = false ]; then
    if [ "$RUN_BACKEND" = true ] || [ "$RUN_FRONTEND" = true ]; then
        if [ "$RUN_BACKEND" = true ]; then
            run_backend
        fi
        if [ "$RUN_FRONTEND" = true ]; then
            run_frontend
        fi
        
        print_section "Deployment Complete"
        print_message "Services are running in the background"
        print_message "Use './deploy.sh --stop' to stop all services"
        print_message "Check backend.pid and frontend.pid files for process IDs"
    else
        print_section "Build Complete"
        print_message "Both applications have been built successfully!"
        print_message "To run the applications, use:"
        print_message "  ./deploy.sh --run-backend    # Run backend"
        print_message "  ./deploy.sh --run-frontend   # Run frontend"
    fi
else
    print_section "Build Complete"
    print_message "Both applications have been built successfully!"
fi

print_message "Deployment script completed!"

