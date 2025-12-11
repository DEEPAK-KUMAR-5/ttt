# Database Seeding Guide

This guide explains how to populate the Altitude Prep database with sample data for testing and development.

## Available Seed Scripts

### 1. Basic Seed (`npm run seed`)

- **File**: `src/utils/seed.js`
- **Purpose**: Populates the database with essential sample data
- **Data Included**:
  - 4 users (admin, trial user, basic user, free user)
  - 5 subjects (Private Pilot, Commercial Pilot, ATPL, Instrument Rating, Multi-Engine)
  - 24 topics across all subjects
  - 10 sample questions
  - 5 test templates
  - 3 subscriptions

### 2. Extended Seed (`npm run seed:extended`)

- **File**: `src/utils/seed-extended.js`
- **Purpose**: Populates the database with comprehensive sample data
- **Data Included**:
  - 4 users (admin, trial user, basic user, free user)
  - 5 subjects (Private Pilot, Commercial Pilot, ATPL, Instrument Rating, Multi-Engine)
  - 24 topics across all subjects
  - 25+ sample questions with detailed explanations
  - 5 test templates
  - 3 subscriptions

## Usage

### Prerequisites

1. Ensure MongoDB is running
2. Set up environment variables in `.env` file
3. Install dependencies: `npm install`

### Running Seed Scripts

#### Basic Seed

```bash
npm run seed
```

#### Extended Seed

```bash
npm run seed:extended
```

#### Reset and Seed

```bash
npm run seed:reset
```

## Sample Data Details

### Users

| Email                   | Password    | Role  | Subscription |
| ----------------------- | ----------- | ----- | ------------ |
| admin@altitudeprep.com  | admin123    | admin | premium      |
| john.doe@example.com    | password123 | user  | trial        |
| jane.smith@example.com  | password123 | user  | basic        |
| mike.wilson@example.com | password123 | user  | free         |

### Subjects

1. **Private Pilot** (✈️) - PPL preparation
2. **Commercial Pilot** (🛩️) - CPL preparation
3. **Airline Transport Pilot** (✈️) - ATPL preparation
4. **Instrument Rating** (📡) - IR preparation
5. **Multi-Engine Rating** (🛩️) - ME preparation

### Topics by Subject

#### Private Pilot

- Aerodynamics
- Aircraft Systems
- Weather
- Navigation
- Regulations
- Human Factors

#### Commercial Pilot

- Advanced Aerodynamics
- Commercial Operations
- Advanced Weather
- Advanced Navigation
- Commercial Regulations

#### ATPL

- Air Law
- Aircraft General Knowledge
- Flight Planning
- Performance
- Mass and Balance
- Radio Navigation

#### Instrument Rating

- Instrument Systems
- IFR Procedures
- Approach Procedures
- IFR Weather

#### Multi-Engine Rating

- Multi-Engine Systems
- Engine Failure Procedures
- Performance Calculations

### Test Templates

1. **Private Pilot Practice Test** - 50 questions, 30 minutes
2. **Commercial Pilot Practice Test** - 60 questions, 35 minutes
3. **ATPL Theory Test** - 100 questions, 60 minutes
4. **Instrument Rating Practice** - 40 questions, 20 minutes
5. **Multi-Engine Rating Test** - 30 questions, 15 minutes

### Question Types

- Multiple choice questions
- Difficulty levels: easy, medium, hard
- Detailed explanations
- Subject and topic categorization
- Tags for better organization

## Database Schema

The seed scripts create data for the following collections:

- `users` - User accounts and profiles
- `subjects` - Aviation subjects
- `topics` - Topics within subjects
- `questions` - Test questions
- `testtemplates` - Test configuration templates
- `subscriptions` - User subscription plans

## Customization

To add your own sample data:

1. **Add Users**: Modify the `sampleUsers` array
2. **Add Subjects**: Modify the `sampleSubjects` array
3. **Add Topics**: Modify the `sampleTopics` array
4. **Add Questions**: Modify the `sampleQuestions` or `extendedQuestions` array
5. **Add Test Templates**: Modify the `sampleTestTemplates` array
6. **Add Subscriptions**: Modify the `sampleSubscriptions` array

## Troubleshooting

### Common Issues

1. **MongoDB Connection Error**

   - Ensure MongoDB is running
   - Check connection string in `.env` file
   - Verify database permissions

2. **Validation Errors**

   - Check that all required fields are provided
   - Ensure data types match schema requirements
   - Verify references between documents

3. **Memory Issues**
   - For large datasets, consider running seed scripts in batches
   - Monitor memory usage during seeding

### Logs

The seed scripts provide detailed logging:

- ✅ Success messages for each created item
- ❌ Error messages with details
- 📊 Summary of created data
- 🔑 Test credentials for login

## Development Workflow

1. **Initial Setup**: Run `npm run seed:extended` for comprehensive data
2. **Testing**: Use the provided test credentials to test functionality
3. **Development**: Add more data as needed for specific features
4. **Reset**: Use `npm run seed:reset` to clear and reseed data

## Production Considerations

⚠️ **Warning**: These seed scripts are designed for development and testing only. Do not run them in production environments as they will clear existing data.

For production data:

- Use proper data migration scripts
- Implement data validation
- Create backup procedures
- Use production-safe data sources







