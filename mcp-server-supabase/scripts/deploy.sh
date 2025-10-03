#!/bin/bash

# MCP Server Deployment Script
# This script handles the deployment of the MCP server to various cloud platforms

set -e

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
DOCKER_IMAGE="scooter-diagnosis-mcp"
VERSION="${VERSION:-latest}"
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
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        log_error "Docker Compose is not installed"
        exit 1
    fi
    
    log_success "Prerequisites check passed"
}

# Validate environment variables
validate_environment() {
    log_info "Validating environment variables..."
    
    local required_vars=(
        "SUPABASE_URL"
        "SUPABASE_ANON_KEY"
        "SUPABASE_SERVICE_ROLE_KEY"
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

# Build Docker image
build_image() {
    log_info "Building Docker image..."
    
    cd "$PROJECT_DIR"
    
    docker build \
        --target production \
        --tag "$DOCKER_IMAGE:$VERSION" \
        --tag "$DOCKER_IMAGE:latest" \
        .
    
    log_success "Docker image built successfully"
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
    
    log_success "All tests passed"
}

# Deploy to local Docker
deploy_local() {
    log_info "Deploying to local Docker..."
    
    cd "$PROJECT_DIR"
    
    # Stop existing containers
    docker-compose -f docker-compose.prod.yml down || true
    
    # Start new containers
    docker-compose -f docker-compose.prod.yml up -d
    
    # Wait for health check
    log_info "Waiting for health check..."
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost:3001/health > /dev/null 2>&1; then
            log_success "MCP server is healthy"
            break
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            log_error "Health check failed after $max_attempts attempts"
            exit 1
        fi
        
        log_info "Health check attempt $attempt/$max_attempts..."
        sleep 2
        ((attempt++))
    done
    
    log_success "Local deployment completed"
}

# Deploy to AWS ECS
deploy_aws() {
    log_info "Deploying to AWS ECS..."
    
    # Check if AWS CLI is installed
    if ! command -v aws &> /dev/null; then
        log_error "AWS CLI is not installed"
        exit 1
    fi
    
    # Check if ECS CLI is installed
    if ! command -v ecs-cli &> /dev/null; then
        log_error "ECS CLI is not installed"
        exit 1
    fi
    
    # Push image to ECR
    log_info "Pushing image to ECR..."
    aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com
    docker tag "$DOCKER_IMAGE:$VERSION" $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/$DOCKER_IMAGE:$VERSION
    docker push $AWS_ACCOUNT_ID.dkr.ecr.us-east-1.amazonaws.com/$DOCKER_IMAGE:$VERSION
    
    # Update ECS service
    log_info "Updating ECS service..."
    aws ecs update-service \
        --cluster scooter-diagnosis-cluster \
        --service scooter-diagnosis-mcp \
        --force-new-deployment
    
    log_success "AWS ECS deployment completed"
}

# Deploy to Google Cloud Run
deploy_gcp() {
    log_info "Deploying to Google Cloud Run..."
    
    # Check if gcloud is installed
    if ! command -v gcloud &> /dev/null; then
        log_error "Google Cloud SDK is not installed"
        exit 1
    fi
    
    # Build and push to Google Container Registry
    log_info "Building and pushing to GCR..."
    gcloud builds submit --tag gcr.io/$GCP_PROJECT_ID/$DOCKER_IMAGE:$VERSION .
    
    # Deploy to Cloud Run
    log_info "Deploying to Cloud Run..."
    gcloud run deploy scooter-diagnosis-mcp \
        --image gcr.io/$GCP_PROJECT_ID/$DOCKER_IMAGE:$VERSION \
        --platform managed \
        --region us-central1 \
        --allow-unauthenticated \
        --port 3001 \
        --memory 1Gi \
        --cpu 1 \
        --max-instances 10 \
        --set-env-vars "NODE_ENV=production,PORT=3001,HOST=0.0.0.0" \
        --set-secrets "SUPABASE_URL=supabase-url:latest,SUPABASE_ANON_KEY=supabase-anon-key:latest,SUPABASE_SERVICE_ROLE_KEY=supabase-service-role-key:latest,MCP_AUTH_TOKEN=mcp-auth-token:latest"
    
    log_success "Google Cloud Run deployment completed"
}

# Deploy to Azure Container Instances
deploy_azure() {
    log_info "Deploying to Azure Container Instances..."
    
    # Check if Azure CLI is installed
    if ! command -v az &> /dev/null; then
        log_error "Azure CLI is not installed"
        exit 1
    fi
    
    # Create container group
    log_info "Creating container group..."
    az container create \
        --resource-group $AZURE_RESOURCE_GROUP \
        --name scooter-diagnosis-mcp \
        --image $DOCKER_IMAGE:$VERSION \
        --ports 3001 \
        --cpu 1 \
        --memory 1 \
        --environment-variables \
            NODE_ENV=production \
            PORT=3001 \
            HOST=0.0.0.0 \
        --secure-environment-variables \
            SUPABASE_URL="$SUPABASE_URL" \
            SUPABASE_ANON_KEY="$SUPABASE_ANON_KEY" \
            SUPABASE_SERVICE_ROLE_KEY="$SUPABASE_SERVICE_ROLE_KEY" \
            MCP_AUTH_TOKEN="$MCP_AUTH_TOKEN" \
        --restart-policy Always
    
    log_success "Azure Container Instances deployment completed"
}

# Rollback deployment
rollback() {
    log_info "Rolling back deployment..."
    
    case "$DEPLOYMENT_TARGET" in
        "local")
            cd "$PROJECT_DIR"
            docker-compose -f docker-compose.prod.yml down
            docker-compose -f docker-compose.prod.yml up -d
            ;;
        "aws")
            aws ecs update-service \
                --cluster scooter-diagnosis-cluster \
                --service scooter-diagnosis-mcp \
                --force-new-deployment
            ;;
        "gcp")
            gcloud run deploy scooter-diagnosis-mcp \
                --image gcr.io/$GCP_PROJECT_ID/$DOCKER_IMAGE:previous \
                --platform managed \
                --region us-central1
            ;;
        "azure")
            az container delete \
                --resource-group $AZURE_RESOURCE_GROUP \
                --name scooter-diagnosis-mcp \
                --yes
            ;;
    esac
    
    log_success "Rollback completed"
}

# Health check
health_check() {
    log_info "Performing health check..."
    
    local health_url=""
    case "$DEPLOYMENT_TARGET" in
        "local")
            health_url="http://localhost:3001/health"
            ;;
        "aws")
            health_url="$AWS_LOAD_BALANCER_URL/health"
            ;;
        "gcp")
            health_url="$GCP_CLOUD_RUN_URL/health"
            ;;
        "azure")
            health_url="$AZURE_CONTAINER_URL/health"
            ;;
    esac
    
    if curl -f "$health_url" > /dev/null 2>&1; then
        log_success "Health check passed"
    else
        log_error "Health check failed"
        exit 1
    fi
}

# Main deployment function
deploy() {
    log_info "Starting deployment process..."
    log_info "Environment: $ENVIRONMENT"
    log_info "Version: $VERSION"
    log_info "Target: ${DEPLOYMENT_TARGET:-local}"
    
    check_prerequisites
    validate_environment
    build_image
    run_tests
    
    case "${DEPLOYMENT_TARGET:-local}" in
        "local")
            deploy_local
            ;;
        "aws")
            deploy_aws
            ;;
        "gcp")
            deploy_gcp
            ;;
        "azure")
            deploy_azure
            ;;
        *)
            log_error "Unknown deployment target: $DEPLOYMENT_TARGET"
            exit 1
            ;;
    esac
    
    health_check
    
    log_success "Deployment completed successfully!"
}

# Parse command line arguments
case "${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "rollback")
        rollback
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
        echo "Usage: $0 {deploy|rollback|health|test}"
        echo ""
        echo "Commands:"
        echo "  deploy   - Deploy the MCP server (default)"
        echo "  rollback - Rollback to previous version"
        echo "  health   - Perform health check"
        echo "  test     - Run tests only"
        echo ""
        echo "Environment Variables:"
        echo "  DEPLOYMENT_TARGET - Deployment target (local|aws|gcp|azure)"
        echo "  VERSION          - Docker image version"
        echo "  ENVIRONMENT      - Environment (production|staging)"
        exit 1
        ;;
esac
