# Asset Depreciation Feature - Deployment & Verification Checklist

## 📋 Pre-Deployment Checklist

### Code Quality & Testing
- [ ] Backend code compiles without errors
- [ ] Frontend code has no ESLint warnings
- [ ] All JUnit tests pass (if applicable)
- [ ] Code review completed
- [ ] No security vulnerabilities in dependencies
- [ ] No hardcoded values (config-driven)

### Documentation
- [ ] API documentation complete
- [ ] JavaDoc comments added
- [ ] React component documentation added
- [ ] Database schema documented
- [ ] Implementation guide created
- [ ] Architecture documentation complete

### File Verification
- [ ] DepreciationMethod.java exists
- [ ] DepreciationDetailsDTO.java exists
- [ ] Resource.java updated with new columns
- [ ] ResourceRequestDTO.java updated
- [ ] ResourceResponseDTO.java updated
- [ ] ResourceService.java updated with new methods
- [ ] ResourceServiceImpl.java updated with logic
- [ ] ResourceController.java updated with endpoints
- [ ] DepreciationDetails.jsx created
- [ ] ResourceForm.js updated
- [ ] add_depreciation_fields.sql created

---

## 🗄️ Database Migration Checklist

### Before Running Migration
- [ ] Backup database
- [ ] Test migration on dev environment first
- [ ] Plan maintenance window
- [ ] Notify users of downtime (if needed)
- [ ] Have rollback plan ready

### Running Migration
```bash
# Test on dev/staging
mysql -u user -p database < add_depreciation_fields.sql

# Verify migration success
mysql -u user -p database
SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
  WHERE TABLE_NAME = 'resources' 
  ORDER BY COLUMN_NAME;

# Should show new columns:
# - purchase_cost
# - purchase_date
# - useful_life_years
# - salvage_value
# - depreciation_method
# - current_value
```

### Post-Migration Verification
- [ ] No errors in migration log
- [ ] All 6 new columns exist in resources table
- [ ] Indexes created successfully
- [ ] Constraints applied correctly
- [ ] Existing data intact (count matches)
- [ ] NULL values set appropriately for existing records

### Migration Rollback (if needed)
```sql
-- Rollback script (if migration fails)
ALTER TABLE resources DROP INDEX idx_resources_depreciation;
ALTER TABLE resources DROP INDEX idx_resources_status_depreciation;
ALTER TABLE resources DROP CONSTRAINT chk_purchase_cost;
ALTER TABLE resources DROP CONSTRAINT chk_useful_life_years;
ALTER TABLE resources DROP CONSTRAINT chk_salvage_value;
ALTER TABLE resources DROP COLUMN purchase_cost;
ALTER TABLE resources DROP COLUMN purchase_date;
ALTER TABLE resources DROP COLUMN useful_life_years;
ALTER TABLE resources DROP COLUMN salvage_value;
ALTER TABLE resources DROP COLUMN depreciation_method;
ALTER TABLE resources DROP COLUMN current_value;
```

---

## 🚀 Backend Deployment

### Build & Package
- [ ] Run `mvn clean package` successfully
- [ ] JAR file generated without errors
- [ ] No warnings in build log
- [ ] JAR size is reasonable (no unexpected bloat)

### Server Preparation
- [ ] Server resources checked (disk, RAM, CPU)
- [ ] Java version compatible (Java 11+)
- [ ] Port 8080 available (or configured port)
- [ ] Previous version backed up

### Deployment
- [ ] Stop existing Spring Boot application
- [ ] Deploy new JAR to server
- [ ] Verify JAR permissions (executable)
- [ ] Start application with proper JVM args

### Startup Verification
```bash
# Monitor application startup
tail -f logs/application.log | grep -i "started"

# Expected message:
# "Started SmartCampusApplication in X seconds"

# Check health endpoint (if configured)
curl http://localhost:8080/actuator/health
```

### Application Ready Checks
- [ ] Application started successfully
- [ ] No ERROR logs on startup
- [ ] Database connection established
- [ ] Tables accessible
- [ ] Migrations applied (if auto-migration enabled)

---

## 🎨 Frontend Deployment

### Build Process
- [ ] Run `npm install` (if dependencies changed)
- [ ] Run `npm run build` successfully
- [ ] No ESLint/build errors
- [ ] Build directory created with all assets
- [ ] Source maps generated for debugging

### File Verification
- [ ] DepreciationDetails.jsx in components directory
- [ ] ResourceForm.js updated in pages directory
- [ ] All imports correct
- [ ] No missing dependencies

### Deployment
- [ ] Copy build artifacts to web server
- [ ] Update API endpoints if needed
- [ ] Clear CDN cache (if applicable)
- [ ] Update service workers (if applicable)

### Browser Testing
- [ ] Clear browser cache completely
- [ ] Hard refresh (Cmd+Shift+R or Ctrl+Shift+R)
- [ ] Check browser console for errors
- [ ] No 404 errors for resources

---

## 🧪 Functional Testing

### Test Resource Creation

```bash
# Test 1: Create resource WITHOUT deprecation (backward compatibility)
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Room",
    "type": "LECTURE_HALL",
    "location": "Building A",
    "status": "ACTIVE",
    "capacity": 50,
    "availabilityStart": "08:00",
    "availabilityEnd": "18:00"
  }'

# Expected: 201 Created
# Check: currentValue should be null, maintenanceStatus should be null
```

```bash
# Test 2: Create resource WITH deprecation
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "type": "EQUIPMENT",
    "location": "IT Dept",
    "status": "ACTIVE",
    "quantity": 1,
    "purchaseCost": 2500.00,
    "purchaseDate": "2023-01-15",
    "usefulLifeYears": 5,
    "salvageValue": 300.00,
    "depreciationMethod": "STRAIGHT_LINE"
  }'

# Expected: 201 Created
# Check: currentValue calculated correctly
# Check: depreciationPercentage correct
# Check: maintenanceStatus is "GOOD"
```

### Test Depreciation Calculations

```bash
# Test Case: Resource purchased exactly 2 years ago
# Purchase Cost: $2500
# Useful Life: 5 years
# Salvage Value: $300
# Expected Annual Depreciation: (2500-300)/5 = $440
# Expected Current Value: 2500 - (2 × 440) = $1620
# Expected Depreciation %: (2500-1620)/2500 = 35.2%

# Test via API:
curl -X GET http://localhost:8080/api/resources/1 \
  -H "Authorization: Bearer {token}"

# Verify response includes:
# - currentValue: 1620.00 (approximately)
# - depreciationPercentage: 35.2 (approximately)
# - maintenanceStatus: "GOOD"
```

### Test Depreciation Details Endpoint

```bash
# Test: Get detailed depreciation info
curl -X GET http://localhost:8080/api/resources/1/depreciation \
  -H "Authorization: Bearer {token}"

# Expected: 200 OK
# Response should include:
# {
#   "resourceId": 1,
#   "resourceName": "Laptop",
#   "purchaseCost": 2500.00,
#   "currentValue": 1620.00,
#   "annualDepreciation": 440.00,
#   "yearsUsed": 2,
#   "depreciationPercentage": 35.2,
#   "maintenanceStatus": "GOOD",
#   "requiresMaintenance": false
# }
```

### Test High Depreciation Resources

```bash
# Create test resources with various depreciation levels
# Resource A: Depreciation = 30% → Status: GOOD
# Resource B: Depreciation = 65% → Status: WARNING  
# Resource C: Depreciation = 85% → Status: CRITICAL

# Test: Get high depreciation resources
curl -X GET "http://localhost:8080/api/resources/depreciation/high?page=0&size=10" \
  -H "Authorization: Bearer {token}"

# Expected: 200 OK
# Should return only resources with depreciation >= 60%
# (Resources B and C)
```

### Test Automatic MAINTENANCE Status

```bash
# Create resource with deprecation causing high depreciation
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Old Equipment",
    "type": "EQUIPMENT",
    "location": "Storage",
    "status": "ACTIVE",
    "quantity": 1,
    "purchaseCost": 1000.00,
    "purchaseDate": "2015-01-01",  # 9 years old
    "usefulLifeYears": 5,            # Only 5 year life
    "salvageValue": 50.00
  }'

# Expected: Status automatically set to MAINTENANCE
# (depreciation > 80%, currentValue < 20% of cost)

# Verify with GET:
curl -X GET http://localhost:8080/api/resources/{id} \
  -H "Authorization: Bearer {token}"

# Check: "status": "MAINTENANCE"
```

### Test Form Validation

**Frontend Validation Tests:**

1. **Empty Fields**
   - [ ] Submit form with empty purchaseCost → Should show error
   - [ ] Submit form with empty purchaseDate → Should show error
   - [ ] Submit form with empty usefulLifeYears → Should show error

2. **Invalid Values**
   - [ ] Enter negative purchase cost → Should show error
   - [ ] Enter 0 useful life years → Should show error
   - [ ] Enter negative salvage value → Should show error
   - [ ] Enter salvage > purchase cost → Should show error

3. **Valid Values**
   - [ ] Enter all valid values → Should submit successfully
   - [ ] Leave all fields empty → Should submit successfully (optional fields)
   - [ ] Mix of populated and empty → Should work appropriately

**Server-Side Validation Tests:**

```bash
# Test: Negative purchase cost
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{...
    "purchaseCost": -500.00
  ...}'

# Expected: 400 Bad Request
# Message: "Purchase cost must be 0 or greater"
```

```bash
# Test: Zero useful life years
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{...
    "usefulLifeYears": 0
  ...}'

# Expected: 400 Bad Request
# Message: "Useful life years must be greater than 0"
```

---

## 🔒 Security Testing

- [ ] Only admins can create/update depreciation
- [ ] Non-admins cannot access depreciation endpoints
- [ ] SQL injection prevented (use parameterized queries)
- [ ] XSS prevention verified (React escaping works)
- [ ] CSRF tokens valid (if not using stateless auth)
- [ ] No sensitive data in logs
- [ ] API rate limiting working (if configured)

### Test Authorization

```bash
# Test: Non-admin user tries to create resource with deprecation
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {non-admin-token}" \
  -H "Content-Type: application/json" \
  -d '{...resource data...}'

# Expected: 403 Forbidden
# Message: "Access Denied" or "Insufficient permissions"
```

---

## 📱 UI/UX Testing

### ResourceForm.jsx
- [ ] Depreciation section appears
- [ ] All depreciation fields visible
- [ ] Form fields properly styled
- [ ] Icons display correctly
- [ ] Depreciation formula explanation visible
- [ ] Form validation works
- [ ] Form submits successfully
- [ ] Response displays success message

### DepreciationDetails Component
- [ ] Component loads without errors
- [ ] Shows correct current value
- [ ] Progress bar displays correctly
- [ ] Maintenance status shows correct color
- [ ] All metrics displayed accurately
- [ ] Compact view works
- [ ] Full view works
- [ ] Loading state appears briefly
- [ ] Error state displays gracefully

### Integration
- [ ] Resource list shows deprecation indicators
- [ ] Resource detail page shows deprecation info
- [ ] Can navigate between resources
- [ ] Can update resource with deprecation changes
- [ ] Can create new resource with deprecation

---

## 📊 Performance Testing

- [ ] Page load time acceptable (<2 seconds)
- [ ] API response time for depreciation endpoint < 500ms
- [ ] Database queries optimized with indexes
- [ ] No N+1 queries
- [ ] Memory usage stable
- [ ] No memory leaks over extended use

```bash
# Test query performance
EXPLAIN SELECT * FROM resources 
WHERE current_value < (purchase_cost * 0.2)
ORDER BY depreciation DESC;

# Should use index: idx_resources_depreciation
```

---

## 🔄 Rollback Plan

### If Issues Occur

1. **Frontend Issues**
   ```bash
   # Revert to previous build
   git revert {commit-hash}
   npm run build
   # Redeploy
   ```

2. **Backend Issues**
   ```bash
   # Stop application
   systemctl stop smart-campus-backend
   
   # Restore previous JAR
   cp /backup/smart-campus-backend-old.jar smart-campus-backend.jar
   
   # Start application
   systemctl start smart-campus-backend
   ```

3. **Database Issues**
   ```bash
   # Run rollback SQL
   mysql -u user -p database < rollback_depreciation.sql
   ```

4. **Complete Rollback**
   - [ ] Stop application
   - [ ] Restore database backup
   - [ ] Restore previous code
   - [ ] Restart services
   - [ ] Verify functionality

---

## ✅ Post-Deployment Verification

### Day 1 (Critical)
- [ ] Application running without errors
- [ ] All endpoints accessible
- [ ] Database healthy (queries responding)
- [ ] No 500 errors in logs
- [ ] API tests passing
- [ ] UI rendering correctly
- [ ] No network requests failing

### Day 2-7 (Monitoring)
- [ ] Monitor error logs daily
- [ ] Check application performance metrics
- [ ] Verify database backup successful
- [ ] Monitor user feedback
- [ ] Check deprecation calculations accuracy

### Week 2+ (Long-term)
- [ ] Continue monitoring error logs
- [ ] Collect depreciation report samples
- [ ] Verify maintenance status updates
- [ ] Check booking prevention working
- [ ] Monitor resource usage trends

---

## 📞 Support & Troubleshooting

### Common Issues & Solutions

| Issue | Symptom | Solution |
|-------|---------|----------|
| Deprecation fields not saving | currentValue always null | Check all 3 required fields provided |
| 400 Bad Request on create | Invalid deprecation data | Check validation errors in response |
| Endpoints return 403 | Non-admin user accessing | Use admin token |
| UI not updating | Stale cache | Clear browser cache & hard refresh |
| Database error on migration | Column already exists | Check if migration ran twice |
| Form won't submit | Validation errors | Check browser console for details |
| Maintenance status wrong | Incorrect calculation | Verify purchaseDate and usefulLifeYears |

---

## 📝 Sign-Off

- [ ] Database migration successful: __________ (Date/Time)
- [ ] Backend deployment successful: __________ (Date/Time)  
- [ ] Frontend deployment successful: __________ (Date/Time)
- [ ] All tests passing: __________ (Date/Time)
- [ ] Production verified: __________ (Date/Time)

**Deployed By:** __________________
**Tested By:** __________________
**Approved By:** __________________

---

**Deployment Checklist Version:** 1.0.0
**Last Updated:** April 18, 2026
