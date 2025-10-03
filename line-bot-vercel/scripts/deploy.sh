#!/bin/bash

# LINE Bot Vercel Deployment Script
# This script handles the deployment of the LINE bot to Vercel

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
VERCEL_PROJECT="scooter-diagnosis-bot"
ENVIRONMENT="${ENVIRONMENT:-production}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    if ! command -v node &> /dev/null; then
        log_error "Node.js is not installed"
        exit 1
    fi
    
    if ! command -v npm &> /dev/null; then
        log_error "npm is not installed"
        exit 1
    fi
    
    if ! command -v vercel &> /dev/null; then
        log_error "Vercel CLI is not installed. Install with: npm install -g vercel"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Validate environment variables
validate_environment() {
    log_info "Validating environment variables..."
    
    local required_vars=(
        "LINE_CHANNEL_ACCESS_TOKEN"
        "LINE_CHANNEL_SECRET"
        "OPENAI_API_KEY"
        "MCP_SERVER_URL"
        "MCP_AUTH_TOKEN"
    )
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            log_error "Required environment variable $var is not set"
            exit 1
        fi
    done
    
    log_success "Environment variables validation passed"
}

# Install dependencies
install_dependencies() {
    log_info "Installing dependencies..."
    
    cd "$PROJECT_DIR"
    
    if ! npm ci; then
        log_error "Failed to install dependencies"
        exit 1
    fi
    
    log_success "Dependencies installed successfully"
}

# Run tests
run_tests() {
    log_info "Running tests..."
    
    cd "$PROJECT_DIR"
    
    # Run unit tests
    if ! npm test; then
        log_error "Unit tests failed"
        exit 1
    fi
    
    # Run integration tests
    if ! npm run test:integration; then
        log_error "Integration tests failed"
        exit 1
    fi
    
    # Run security tests
    if ! npm run test:security; then
        log_error "Security tests failed"
        exit 1
    fi
    
    log_success "All tests passed"
}

# Build the application
build_application() {
    log_info "Building application..."
    
    cd "$PROJECT_DIR"
    
    if ! npm run build; then
        log_error "Build failed"
        exit 1
    fi
    
    log_success "Application built successfully"
}

# Login to Vercel
vercel_login() {
    log_info "Logging in to Vercel..."
    
    if ! vercel whoami > /dev/null 2>&1; then
        log_info "Please login to Vercel..."
        vercel login
    fi
    
    log_success "Logged in to Vercel"
}

# Set up Vercel project
setup_vercel_project() {
    log_info "Setting up Vercel project..."
    
    cd "$PROJECT_DIR"
    
    # Link to existing project or create new one
    if ! vercel link --yes; then
        log_info "Creating new Vercel project..."
        vercel --yes
    fi
    
    log_success "Vercel project setup completed"
}

# Set environment variables
set_environment_variables() {
    log_info "Setting environment variables..."
    
    cd "$PROJECT_DIR"
    
    # Set production environment variables
    vercel env add LINE_CHANNEL_ACCESS_TOKEN production <<< "$LINE_CHANNEL_ACCESS_TOKEN"
    vercel env add LINE_CHANNEL_SECRET production <<< "$LINE_CHANNEL_SECRET"
    vercel env add OPENAI_API_KEY production <<< "$OPENAI_API_KEY"
    vercel env add MCP_SERVER_URL production <<< "$MCP_SERVER_URL"
    vercel env add MCP_AUTH_TOKEN production <<< "$MCP_AUTH_TOKEN"
    vercel env add NODE_ENV production <<< "production"
    vercel env add LOG_LEVEL production <<< "info"
    
    # Set staging environment variables (same as production for now)
    vercel env add LINE_CHANNEL_ACCESS_TOKEN preview <<< "$LINE_CHANNEL_ACCESS_TOKEN"
    vercel env add LINE_CHANNEL_SECRET preview <<< "$LINE_CHANNEL_SECRET"
    vercel env add OPENAI_API_KEY preview <<< "$OPENAI_API_KEY"
    vercel env add MCP_SERVER_URL preview <<< "$MCP_SERVER_URL"
    vercel env add MCP_AUTH_TOKEN preview <<< "$MCP_AUTH_TOKEN"
    vercel env add NODE_ENV preview <<< "staging"
    vercel env add LOG_LEVEL preview <<< "debug"
    
    log_success "Environment variables set successfully"
}

# Deploy to Vercel
deploy_vercel() {
    log_info "Deploying to Vercel..."
    
    cd "$PROJECT_DIR"
    
    local deploy_command="vercel"
    
    if [ "$ENVIRONMENT" = "production" ]; then
        deploy_command="vercel --prod"
    fi
    
    if ! $deploy_command; then
        log_error "Deployment failed"
        exit 1
    fi
    
    log_success "Deployment completed successfully"
}

# Get deployment URL
get_deployment_url() {
    log_info "Getting deployment URL..."
    
    cd "$PROJECT_DIR"
    
    local url=$(vercel ls --json | jq -r '.[0].url' 2>/dev/null || echo "")
    
    if [ -n "$url" ]; then
        log_success "Deployment URL: https://$url"
        echo "https://$url" > deployment-url.txt
    else
        log_warning "Could not retrieve deployment URL"
    fi
}

# Configure LINE webhook
configure_line_webhook() {
    log_info "Configuring LINE webhook..."
    
    local webhook_url=""
    if [ -f "deployment-url.txt" ]; then
        webhook_url=$(cat deployment-url.txt)
    else
        log_warning "Deployment URL not found. Please configure LINE webhook manually."
        return
    fi
    
    log_info "LINE webhook URL: $webhook_url/api/line/webhook"
    log_info "Please update your LINE channel webhook URL to: $webhook_url/api/line/webhook"
    
    # Save webhook URL for reference
    echo "$webhook_url/api/line/webhook" > webhook-url.txt
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    local health_url=""
    if [ -f "deployment-url.txt" ]; then
        health_url="https://$(cat deployment-url.txt)/api/health"
    else
        log_warning "Deployment URL not found. Skipping health check."
        return
    fi
    
    local max_attempts=10
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f "$health_url" > /dev/null 2>&1; then
            log_success "Health check passed"
            return
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            log_error "Health check failed after $max_attempts attempts"
            exit 1
        fi
        
        log_info "Health check attempt $attempt/$max_attempts..."
        sleep 5
        ((attempt++))
    done
}

# Rollback deployment
rollback() {
    log_info "Rolling back deployment..."
    
    cd "$PROJECT_DIR"
    
    # Get previous deployment
    local previous_deployment=$(vercel ls --json | jq -r '.[1].url' 2>/dev/null || echo "")
    
    if [ -n "$previous_deployment" ]; then
        log_info "Rolling back to: https://$previous_deployment"
        # Note: Vercel doesn't have a direct rollback command
        # You would need to redeploy the previous commit
        log_warning "Manual rollback required. Redeploy previous commit."
    else
        log_error "No previous deployment found"
        exit 1
    fi
}

# Show deployment status
show_status() {
    log_info "Deployment status:"
    
    cd "$PROJECT_DIR"
    
    vercel ls
}

# Main deployment function
deploy() {
    log_info "Starting Vercel deployment process..."
    log_info "Environment: $ENVIRONMENT"
    log_info "Project: $VERCEL_PROJECT"
    
    check_prerequisites
    validate_environment
    install_dependencies
    run_tests
    build_application
    vercel_login
    setup_vercel_project
    set_environment_variables
    deploy_vercel
    get_deployment_url
    configure_line_webhook
    health_check
    
    log_success "Vercel deployment completed successfully!"
    log_info "Next steps:"
    log_info "1. Update LINE channel webhook URL"
    log_info "2. Test the bot with a message"
    log_info "3. Monitor logs in Vercel dashboard"
}

# Parse command line arguments
case "${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "rollback")
        rollback
        ;;
    "status")
        show_status
        ;;
    "health")
        health_check
        ;;
    "test")
        check_prerequisites
        validate_environment
        run_tests
        ;;
    *)
        echo "Usage: $0 {deploy|rollback|status|health|test}"
        echo ""
        echo "Commands:"
        echo "  deploy   - Deploy the LINE bot to Vercel (default)"
        echo "  rollback - Rollback to previous deployment"
        echo "  status   - Show deployment status"
        echo "  health   - Perform health check"
        echo "  test     - Run tests only"
        echo ""
        echo "Environment Variables:"
        echo "  ENVIRONMENT - Deployment environment (production|staging)"
        echo "  LINE_CHANNEL_ACCESS_TOKEN - LINE channel access token"
        echo "  LINE_CHANNEL_SECRET - LINE channel secret"
        echo "  OPENAI_API_KEY - OpenAI API key"
        echo "  MCP_SERVER_URL - MCP server URL"
        echo "  MCP_AUTH_TOKEN - MCP authentication token"
        exit 1
        ;;
esac
