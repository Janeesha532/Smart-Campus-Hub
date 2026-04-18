# Asset Depreciation Management Feature - Implementation Guide

## Overview

This document provides complete implementation details, API endpoints, and integration examples for the Asset Depreciation Management feature added to the Smart Campus system.

## 📊 Database Schema

### New Columns Added to `resources` Table

```sql
purchase_cost        DECIMAL(10, 2)    -- Initial cost of the asset
purchase_date        DATE              -- Date of purchase
useful_life_years    INT               -- Expected useful life in years
salvage_value        DECIMAL(10, 2)    -- Estimated salvage value (0 if null)
depreciation_method  VARCHAR(50)       -- Depreciation calculation method (currently: STRAIGHT_LINE)
current_value        DECIMAL(10, 2)    -- Calculated current value (auto-computed)
```

**Indexes Created:**
- `idx_resources_depreciation` - Speeds up depreciation value queries
- `idx_resources_status_depreciation` - Optimizes status + depreciation filtering

**Constraints:**
- `salvage_value >= 0`
- `purchase_cost >= 0`
- `useful_life_years > 0`

## 🧮 Depreciation Calculation Logic

### Straight-Line Depreciation Method

```
Annual Depreciation = (Purchase Cost - Salvage Value) / Useful Life Years

Current Value = Purchase Cost - (Years Used × Annual Depreciation)
  where Years Used = (Today - Purchase Date) / 365.25 days

Depreciation Percentage = (Purchase Cost - Current Value) / Purchase Cost × 100
```

**Business Logic:**
- If `Current Value < 20% of Purchase Cost` → Resource status automatically marked as **MAINTENANCE**
- Resources in MAINTENANCE status cannot be booked
- Depreciation ≥ 60% triggers "WARNING" status
- Depreciation ≥ 80% triggers "CRITICAL" status

## 🔄 Backend API Endpoints

### 1. Create Resource with Depreciation

**Endpoint:** `POST /api/resources`

**Request Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Laptop - Dell XPS 15",
  "type": "EQUIPMENT",
  "location": "IT Department",
  "status": "ACTIVE",
  "quantity": 5,
  "brand": "Dell",
  "model": "XPS 15",
  "storageLocation": "Cabinet A",
  
  "purchaseCost": 2500.00,
  "purchaseDate": "2021-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 300.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "name": "Laptop - Dell XPS 15",
  "type": "EQUIPMENT",
  "location": "IT Department",
  "status": "ACTIVE",
  "quantity": 5,
  "brand": "Dell",
  "model": "XPS 15",
  "storageLocation": "Cabinet A",
  
  "purchaseCost": 2500.00,
  "purchaseDate": "2021-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 300.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "currentValue": 1650.00,
  "depreciationPercentage": 34.0,
  "maintenanceStatus": "GOOD",
  
  "createdAt": "2024-04-18T10:30:00",
  "updatedAt": "2024-04-18T10:30:00"
}
```

### 2. Update Resource Depreciation Info

**Endpoint:** `PUT /api/resources/{id}`

**Request:**
```json
{
  "name": "Laptop - Dell XPS 15",
  "type": "EQUIPMENT",
  "location": "IT Department",
  "status": "ACTIVE",
  "quantity": 5,
  "brand": "Dell",
  "model": "XPS 15",
  "storageLocation": "Cabinet A",
  
  "purchaseCost": 2500.00,
  "purchaseDate": "2021-06-15",
  "usefulLifeYears": 4,
  "salvageValue": 300.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
```

### 3. Get Resource with Depreciation Info

**Endpoint:** `GET /api/resources/{id}`

**Response:**
```json
{
  "id": 1,
  "name": "Laptop - Dell XPS 15",
  "type": "EQUIPMENT",
  "status": "ACTIVE",
  
  "purchaseCost": 2500.00,
  "purchaseDate": "2021-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 300.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "currentValue": 1650.00,
  "depreciationPercentage": 34.0,
  "maintenanceStatus": "GOOD"
}
```

### 4. Get Detailed Depreciation Information

**Endpoint:** `GET /api/resources/{id}/depreciation`

**Response (200 OK):**
```json
{
  "resourceId": 1,
  "resourceName": "Laptop - Dell XPS 15",
  "purchaseCost": 2500.00,
  "purchaseDate": "2021-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 300.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "currentValue": 1650.00,
  "annualDepreciation": 440.00,
  "yearsUsed": 2,
  "depreciationPercentage": 34.0,
  "maintenanceStatus": "GOOD",
  "requiresMaintenance": false
}
```

**Maintenance Status Meanings:**
- `GOOD` - Depreciation < 60% (Normal condition)
- `WARNING` - Depreciation 60-80% (Schedule maintenance soon)
- `CRITICAL` - Depreciation ≥ 80% (Immediate maintenance/replacement needed)

### 5. Get All High-Depreciation Resources

**Endpoint:** `GET /api/resources/depreciation/high?page=0&size=10`

**Description:** Returns paginated list of resources with depreciation ≥ 60%

**Response (200 OK):**
```json
{
  "content": [
    {
      "id": 5,
      "name": "Old Printer HP LJ Pro",
      "type": "EQUIPMENT",
      "location": "Admin Office",
      "status": "MAINTENANCE",
      "currentValue": 120.00,
      "depreciationPercentage": 76.0,
      "maintenanceStatus": "CRITICAL",
      "purchaseCost": 500.00,
      "purchaseDate": "2016-01-15"
    },
    {
      "id": 8,
      "name": "Conference Room Projector",
      "type": "EQUIPMENT",
      "location": "Building B",
      "status": "ACTIVE",
      "currentValue": 450.00,
      "depreciationPercentage": 62.5,
      "maintenanceStatus": "WARNING",
      "purchaseCost": 1200.00,
      "purchaseDate": "2019-03-20"
    }
  ],
  "totalElements": 2,
  "totalPages": 1,
  "currentPage": 0,
  "pageSize": 10
}
```

## 🎨 Frontend Integration

### Resource Form Component

The `ResourceForm.jsx` component now includes:

1. **New Depreciation Section** with inputs for:
   - Purchase Cost (number, min: 0)
   - Purchase Date (date picker)
   - Useful Life Years (number, min: 1)
   - Salvage Value (number, min: 0)
   - Depreciation Method (dropdown, default: STRAIGHT_LINE)

2. **Live Calculation Preview** showing depreciation formula

3. **Depreciation Details Component**

### Using DepreciationDetails Component

```jsx
import DepreciationDetails from '../components/DepreciationDetails';

// In your resource list/detail page:
<DepreciationDetails resourceId={123} compact={false} />

// Compact view for resource cards:
<DepreciationDetails resourceId={123} compact={true} />
```

**Component Props:**
- `resourceId` (required): The resource ID to fetch depreciation for
- `compact` (optional, default: false): Show compact or full view

**Compact View Output:**
- Current value display
- Depreciation percentage progress bar
- Maintenance status indicator

**Full View Output:**
- All depreciation metrics
- Visual progress bar
- Annual depreciation amount
- Maintenance recommendation
- Purchase date information

## 🧪 Example Use Cases

### Use Case 1: Track Equipment Depreciation

**Scenario:** Admin wants to track laptop depreciation for financial reporting

```javascript
// Create laptop with depreciation tracking
const newLaptop = {
  name: "Dell XPS 15",
  type: "EQUIPMENT",
  location: "IT Department",
  quantity: 1,
  brand: "Dell",
  model: "XPS 15",
  purchaseCost: 2500.00,
  purchaseDate: "2023-01-15",
  usefulLifeYears: 5,
  salvageValue: 300.00
};

await resourceService.create(newLaptop);

// After 2.5 years, check depreciation
const details = await axios.get('/api/resources/1/depreciation');
// Current Value: $1,650.00 (34% depreciated)
// Annual Depreciation: $440.00
// Maintenance Status: GOOD
```

### Use Case 2: Identify Resources Needing Replacement

**Scenario:** Admin wants to find equipment that's heavily depreciated and needs replacement

```javascript
// Fetch all resources with depreciation >= 60%
const response = await axios.get('/api/resources/depreciation/high?page=0&size=20');

response.data.content.forEach(resource => {
  if (resource.maintenanceStatus === 'CRITICAL') {
    console.log(`⚠️ ${resource.name} needs immediate replacement`);
    console.log(`   Current Value: $${resource.currentValue}`);
    console.log(`   Depreciation: ${resource.depreciationPercentage}%`);
  }
});
```

### Use Case 3: Automatic Maintenance Flagging

**Scenario:** When a resource's depreciation exceeds threshold, it's automatically marked as MAINTENANCE

```javascript
// Update old laptop
const updateData = {
  name: "Old Laptop",
  type: "EQUIPMENT",
  purchaseCost: 3000.00,
  purchaseDate: "2015-06-15",  // 9 years old
  usefulLifeYears: 5,           // Expected life: 5 years
  salvageValue: 100.00
};

await resourceService.update(resourceId, updateData);
// Automatically sets status to MAINTENANCE (depreciation > 80%)
// Bookings for this resource will be prevented
```

## ✅ Validation Rules

### Client-Side Validation (Frontend)

The ResourceForm validates:
- `purchaseCost`: Must be >= 0
- `usefulLifeYears`: Must be > 0
- `salvageValue`: Must be >= 0 and <= purchaseCost
- Date fields: Standard date validation

### Server-Side Validation (Backend)

In `ResourceServiceImpl.validateDepreciationFields()`:

1. **Purchase Cost Validation:**
   - Must be >= 0
   - Error: "Purchase cost must be 0 or greater"

2. **Useful Life Years Validation:**
   - Must be > 0
   - Error: "Useful life years must be greater than 0"

3. **Salvage Value Validation:**
   - Must be >= 0
   - Must be < purchase cost
   - Error: "Salvage value cannot exceed purchase cost"

4. **Cross-field Validation:**
   - If any depreciation field is provided, validates all required ones
   - Prevents partial depreciation data

## 📚 Integration with Booking System

### Automatic Booking Prevention for MAINTENANCE Resources

When a resource's depreciation status is marked as MAINTENANCE:

```java
// In BookingService - prevent bookings for MAINTENANCE resources
if (resource.getStatus() == ResourceStatus.MAINTENANCE) {
    throw new ConflictException("Resource is under maintenance and cannot be booked");
}
```

**Implementation Location:** [BookingServiceImpl.java](booking-service)

## 🔧 Extension Points

### Future Enhancements

1. **Additional Depreciation Methods:**
   - Declining Balance Method
   - Units of Production Method
   - Sum-of-Years-Digits Method

2. **Advanced Features:**
   - Depreciation schedules with custom intervals
   - Revaluation of assets
   - Depreciation expense reports
   - Tax depreciation calculations

3. **Notifications:**
   - Alert admins when depreciation reaches WARNING threshold
   - Scheduled reports on high-depreciation assets
   - End-of-life reminders

4. **Integration:**
   - Export depreciation data for accounting systems
   - Integration with Financial Management System
   - Audit trail for depreciation changes

## 🛠️ Configuration

### Application Properties

Optional configuration in `application.properties`:

```properties
# Depreciation settings (optional)
campus.depreciation.maintenance-threshold=0.20
campus.depreciation.warning-threshold=0.60
campus.depreciation.critical-threshold=0.80
```

### Default Values

- **Maintenance Threshold:** 20% remaining value (80% depreciated)
- **Warning Threshold:** 40% remaining value (60% depreciated)
- **Critical Threshold:** 20% remaining value (80% depreciated)

## 📊 Sample Data

### Test Resources with Depreciation

```sql
INSERT INTO resources (
  name, type, location, status, 
  purchase_cost, purchase_date, useful_life_years, salvage_value, 
  depreciation_method, current_value, created_at, updated_at
) VALUES
(
  'Laptop Dell XPS 15', 'EQUIPMENT', 'IT Dept', 'ACTIVE',
  2500.00, '2021-06-15', 5, 300.00,
  'STRAIGHT_LINE', 1650.00, NOW(), NOW()
),
(
  'Conference Room Projector', 'EQUIPMENT', 'Building B', 'ACTIVE',
  1200.00, '2019-03-20', 8, 150.00,
  'STRAIGHT_LINE', 450.00, NOW(), NOW()
),
(
  'Old Printer HP LJ Pro', 'EQUIPMENT', 'Admin', 'MAINTENANCE',
  500.00, '2016-01-15', 5, 50.00,
  'STRAIGHT_LINE', 120.00, NOW(), NOW()
);
```

## 🧪 Testing the Feature

### API Testing with cURL

```bash
# Create resource with depreciation
curl -X POST http://localhost:8080/api/resources \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Equipment",
    "type": "EQUIPMENT",
    "location": "Lab 1",
    "status": "ACTIVE",
    "quantity": 1,
    "purchaseCost": 5000.00,
    "purchaseDate": "2020-01-01",
    "usefulLifeYears": 5,
    "salvageValue": 500.00
  }'

# Get depreciation details
curl -X GET http://localhost:8080/api/resources/1/depreciation \
  -H "Authorization: Bearer {token}"

# Get high depreciation resources
curl -X GET "http://localhost:8080/api/resources/depreciation/high?page=0&size=10" \
  -H "Authorization: Bearer {token}"
```

## 📋 Checklist for Deployment

- [ ] Run database migration: `add_depreciation_fields.sql`
- [ ] Deploy backend JAR with updated classes
- [ ] Deploy frontend with updated React components
- [ ] Clear browser cache and hard refresh
- [ ] Test creating resource with depreciation fields
- [ ] Test depreciation detail endpoint
- [ ] Test high-depreciation resources endpoint
- [ ] Test automatic MAINTENANCE status setting (if depreciation > 80%)
- [ ] Verify booking prevention for MAINTENANCE resources
- [ ] Test UI with various depreciation scenarios

## 🐛 Troubleshooting

### Issue: "Cannot find symbol: DepreciationMethod"
**Solution:** Ensure the enum file is in correct location: `entity/DepreciationMethod.java`

### Issue: "Depreciation fields not visible in form"
**Solution:** Clear browser cache, restart development server

### Issue: "Current value always null"
**Solution:** Ensure all three fields (purchaseCost, purchaseDate, usefulLifeYears) are provided

### Issue: "Cannot book MAINTENANCE resource"
**Solution:** This is intentional - update resource status to ACTIVE first

---

**Last Updated:** April 18, 2026
**Version:** 1.0.0
