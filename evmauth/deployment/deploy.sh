#!/bin/bash

# EVMAuth Stealth Permission System Deployment Script
# Usage: ./deploy.sh [network] [keystore_address]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
NETWORK=${1:-"baseSepolia"}
KEYSTORE_ADDRESS=${2:-""}

echo -e "${BLUE}🚀 EVMAuth Stealth Permission System Deployment${NC}"
echo -e "${BLUE}================================================${NC}"

# Check if we're in the right directory
if [ ! -f "contracts/package.json" ]; then
    echo -e "${RED}❌ Error: Please run this script from the evmauth root directory${NC}"
    exit 1
fi

# Change to contracts directory
cd contracts

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from .env.example...${NC}"
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo -e "${YELLOW}📝 Please edit .env file with your configuration${NC}"
        exit 1
    else
        echo -e "${RED}❌ No .env.example file found${NC}"
        exit 1
    fi
fi

# Source environment variables
source .env

# Validate required environment variables
if [ -z "$PRIVATE_KEY" ]; then
    echo -e "${RED}❌ Error: PRIVATE_KEY not set in .env file${NC}"
    exit 1
fi

# Get keystore address
if [ -z "$KEYSTORE_ADDRESS" ] && [ -z "$2" ]; then
    echo -e "${YELLOW}⚠️  No keystore address provided${NC}"
    echo -e "${YELLOW}📝 Please provide keystore address as second argument or set KEYSTORE_ADDRESS in .env${NC}"
    echo -e "${YELLOW}Usage: ./deploy.sh $NETWORK <keystore_address>${NC}"
    exit 1
fi

if [ -n "$2" ]; then
    export KEYSTORE_ADDRESS=$2
fi

echo -e "${GREEN}✅ Configuration validated${NC}"
echo -e "${BLUE}Network: $NETWORK${NC}"
echo -e "${BLUE}Keystore: $KEYSTORE_ADDRESS${NC}"
echo

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing dependencies...${NC}"
    npm install
fi

# Compile contracts
echo -e "${YELLOW}🔨 Compiling contracts...${NC}"
npx hardhat compile

# Run deployment
echo -e "${YELLOW}🚀 Deploying contracts to $NETWORK...${NC}"
npx hardhat run scripts/deploy.js --network $NETWORK

# Check if deployment was successful
if [ $? -eq 0 ]; then
    echo
    echo -e "${GREEN}✅ Deployment successful!${NC}"
    echo
    
    # Show deployment files
    echo -e "${BLUE}📄 Deployment files created:${NC}"
    if [ -f "deployment/deployment-$NETWORK.json" ]; then
        echo -e "${GREEN}  - deployment/deployment-$NETWORK.json${NC}"
    fi
    if [ -f "deployment/addresses-$NETWORK.ts" ]; then
        echo -e "${GREEN}  - deployment/addresses-$NETWORK.ts${NC}"
    fi
    
    echo
    echo -e "${BLUE}📋 Next steps:${NC}"
    echo -e "${YELLOW}1. Copy deployment addresses to your frontend .env file${NC}"
    echo -e "${YELLOW}2. Update your frontend to use the new contract addresses${NC}"
    echo -e "${YELLOW}3. Verify contracts on Basescan (see deployment output)${NC}"
    echo -e "${YELLOW}4. Test the integration with the example app${NC}"
    
    # Show addresses from deployment
    if [ -f "deployment/addresses-$NETWORK.ts" ]; then
        echo
        echo -e "${BLUE}🔗 Contract Addresses:${NC}"
        grep "export const" "deployment/addresses-$NETWORK.ts" | sed 's/export const /  /' | sed 's/;$//'
    fi
    
else
    echo
    echo -e "${RED}❌ Deployment failed!${NC}"
    echo -e "${RED}Please check the error messages above${NC}"
    exit 1
fi

echo
echo -e "${BLUE}🎉 EVMAuth deployment complete!${NC}"