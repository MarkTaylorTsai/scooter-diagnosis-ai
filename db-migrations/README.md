# Database Migrations and Seed Data

This repository contains database migrations, seed data, and documentation for the Scooter Diagnosis system. It provides a centralized location for managing the database schema and initial data.

## Project Structure

```
db-migrations/
├── migrations/             # SQL migration files
│   ├── 001_initial_schema.sql
│   ├── 002_indexes.sql
│   ├── 003_full_text_search.sql
│   └── 004_security_policies.sql
├── seed/                  # Seed data files
│   ├── symptoms.sql
│   ├── causes.sql
│   ├── questions.sql
│   ├── resolutions.sql
│   └── parts.sql
├── scripts/               # Migration and utility scripts
│   ├── migrate.js
│   ├── seed.js
│   ├── reset.js
│   ├── generate-erd.js
│   └── validate.js
├── docs/                  # Documentation
│   ├── schema.md
│   ├── relationships.md
│   └── erd.png
└── package.json
```

## Database Schema

The database uses a normalized schema optimized for diagnostic workflows:

### Core Entities
- **symptoms**: Canonical problem descriptions
- **symptom_phrases**: Multi-language phrase variations
- **causes**: Potential root causes with metadata
- **symptom_causes**: Many-to-many with prior probabilities
- **questions**: Diagnostic questions for disambiguation
- **question_answers**: Answer options with evidence scores
- **resolutions**: Repair instructions and cost estimates
- **parts**: Replacement parts catalog
- **cause_parts**: Parts required for each cause

### Session Tracking
- **users**: LINE user profiles
- **sessions**: Diagnostic conversation sessions
- **session_events**: Detailed interaction logs
- **feedbacks**: User ratings and corrections

### Pricing Data
- **parts_price_history**: Time-series pricing data

## Environment Variables

Copy `env.example` to `.env` and configure:

```bash
# Supabase Configuration
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/scooter_diagnosis

# Environment
NODE_ENV=development
```

## Usage

### Installation

```bash
npm install
```

### Run Migrations

```bash
# Run all pending migrations
npm run migrate

# Run specific migration
node scripts/migrate.js --migration 001_initial_schema
```

### Seed Data

```bash
# Seed all data
npm run seed

# Seed specific data
node scripts/seed.js --table symptoms
```

### Reset Database

```bash
# Reset database (WARNING: This will delete all data)
npm run reset
```

### Generate ER Diagram

```bash
# Generate ER diagram
npm run generate-erd
```

### Validate Schema

```bash
# Validate database schema
npm run validate
```

## Migration Files

### 001_initial_schema.sql
Creates the core database schema with all tables, foreign keys, and constraints.

### 002_indexes.sql
Adds performance indexes for frequently queried columns.

### 003_full_text_search.sql
Sets up full-text search capabilities using PostgreSQL tsvector.

### 004_security_policies.sql
Creates Row Level Security (RLS) policies for data protection.

## Seed Data

The seed data includes:

### Symptoms
- Common scooter problems with multiple language phrases
- Categorized by system (engine, electrical, mechanical, etc.)

### Causes
- Potential root causes with prior probabilities
- Linked to symptoms with relationship weights

### Questions
- Diagnostic questions for disambiguation
- Answer options with evidence scores
- Question chains for complex diagnostics

### Resolutions
- Step-by-step repair instructions
- Labor time estimates
- Parts requirements and cost estimates

### Parts
- Replacement parts catalog
- SKU numbers and descriptions
- Default pricing and vendor information

## Security

- Row Level Security (RLS) policies
- Service role authentication
- Input validation and sanitization
- No sensitive data in logs

## Documentation

- **schema.md**: Detailed table documentation
- **relationships.md**: Entity relationship descriptions
- **erd.png**: Visual ER diagram

## License

MIT
