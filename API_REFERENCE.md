# Asset Accounting API Reference

## Overview
All endpoints require admin authorization: `Authorization: Bearer {admin_token}`
Base URL: `/api/admin/assets`

---

## Endpoint: Create Depreciation Configuration

### Request
```http
POST /admin/assets/{resourceId}/depreciation
Content-Type: application/json
Authorization: Bearer {admin_token}

{
  "resourceId": 1,
  "usefulLifeYears": 5,
  "salvageValue": 500.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
```

### Response: 201 Created
```json
{
  "id": 1,
  "resourceId": 1,
  "resourceName": "Dell XPS 13 Laptop",
  "resourceType": "EQUIPMENT",
  "purchaseCost": 2500.00,
  "purchaseDate": "2023-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 500.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "annualDepreciation": 400.00,
  "yearsUsed": 2.5,
  "currentValue": 1500.00,
  "depreciationPercentage": 40.0,
  "maintenanceStatus": "GOOD",
  "maintenanceStatusDescription": "Asset is in good condition",
  "maintenanceStatusColor": "#15803d",
  "requiresMaintenance": false,
  "remainingYears": 2.5,
  "lastCalculatedDate": "2026-04-18T10:30:00",
  "createdAt": "2026-04-18T10:30:00",
  "updatedAt": "2026-04-18T10:30:00"
}
```

### Error Response: 400 Bad Request
```json
{
  "status": 400,
  "message": "Salvage value must be less than purchase cost",
  "timestamp": "2026-04-18T10:30:00"
}
```

### Error Response: 404 Not Found
```json
{
  "status": 404,
  "message": "Resource with ID 999 not found",
  "timestamp": "2026-04-18T10:30:00"
}
```

---

## Endpoint: Get Depreciation Configuration

### Request
```http
GET /admin/assets/{resourceId}/depreciation
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "id": 1,
  "resourceId": 1,
  "resourceName": "Dell XPS 13 Laptop",
  "resourceType": "EQUIPMENT",
  "purchaseCost": 2500.00,
  "purchaseDate": "2023-06-15",
  "usefulLifeYears": 5,
  "salvageValue": 500.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "annualDepreciation": 400.00,
  "yearsUsed": 2.5,
  "currentValue": 1500.00,
  "depreciationPercentage": 40.0,
  "maintenanceStatus": "GOOD",
  "maintenanceStatusDescription": "Asset is in good condition",
  "maintenanceStatusColor": "#15803d",
  "requiresMaintenance": false,
  "remainingYears": 2.5,
  "lastCalculatedDate": "2026-04-18T10:30:00",
  "createdAt": "2026-04-18T10:30:00",
  "updatedAt": "2026-04-18T10:30:00"
}
```

### Note
The response always contains fresh calculations based on current date, not cached values.

---

## Endpoint: Update Depreciation Configuration

### Request
```http
PUT /admin/assets/{resourceId}/depreciation
Content-Type: application/json
Authorization: Bearer {admin_token}

{
  "resourceId": 1,
  "usefulLifeYears": 7,
  "salvageValue": 250.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
```

### Response: 200 OK
```json
{
  "id": 1,
  "resourceId": 1,
  "resourceName": "Dell XPS 13 Laptop",
  "resourceType": "EQUIPMENT",
  "purchaseCost": 2500.00,
  "purchaseDate": "2023-06-15",
  "usefulLifeYears": 7,
  "salvageValue": 250.00,
  "depreciationMethod": "STRAIGHT_LINE",
  "annualDepreciation": 321.43,
  "yearsUsed": 2.5,
  "currentValue": 1696.43,
  "depreciationPercentage": 32.14,
  "maintenanceStatus": "GOOD",
  "maintenanceStatusDescription": "Asset is in good condition",
  "maintenanceStatusColor": "#15803d",
  "requiresMaintenance": false,
  "remainingYears": 4.5,
  "lastCalculatedDate": "2026-04-18T10:35:00",
  "createdAt": "2026-04-18T10:30:00",
  "updatedAt": "2026-04-18T10:35:00"
}
```

---

## Endpoint: Delete Depreciation Configuration

### Request
```http
DELETE /admin/assets/{resourceId}/depreciation
Authorization: Bearer {admin_token}
```

### Response: 204 No Content
(Empty body, resource deleted)

### Side Effect
Resource status reverts from MAINTENANCE to ACTIVE

---

## Endpoint: Get High Depreciation Assets

### Request
```http
GET /admin/assets/high-depreciation?page=0&size=10
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "content": [
    {
      "id": 5,
      "resourceId": 10,
      "resourceName": "Projector (Room 201)",
      "resourceType": "EQUIPMENT",
      "purchaseCost": 2500.00,
      "purchaseDate": "2019-03-10",
      "usefulLifeYears": 5,
      "salvageValue": 300.00,
      "depreciationMethod": "STRAIGHT_LINE",
      "annualDepreciation": 440.00,
      "yearsUsed": 7.15,
      "currentValue": 436.40,
      "depreciationPercentage": 82.54,
      "maintenanceStatus": "CRITICAL",
      "maintenanceStatusDescription": "Asset requires immediate replacement",
      "maintenanceStatusColor": "#dc2626",
      "requiresMaintenance": true,
      "remainingYears": 0,
      "lastCalculatedDate": "2026-04-18T10:30:00",
      "createdAt": "2024-03-10T14:20:00",
      "updatedAt": "2026-04-18T10:30:00"
    },
    {
      "id": 6,
      "resourceId": 11,
      "resourceName": "Air Conditioner (Room 105)",
      "resourceType": "EQUIPMENT",
      "purchaseCost": 3000.00,
      "purchaseDate": "2020-01-20",
      "usefulLifeYears": 5,
      "salvageValue": 200.00,
      "depreciationMethod": "STRAIGHT_LINE",
      "annualDepreciation": 560.00,
      "yearsUsed": 6.25,
      "currentValue": 499.50,
      "depreciationPercentage": 83.35,
      "maintenanceStatus": "CRITICAL",
      "maintenanceStatusDescription": "Asset requires immediate replacement",
      "maintenanceStatusColor": "#dc2626",
      "requiresMaintenance": true,
      "remainingYears": 0,
      "lastCalculatedDate": "2026-04-18T10:30:00",
      "createdAt": "2024-01-20T09:15:00",
      "updatedAt": "2026-04-18T10:30:00"
    }
  ],
  "totalElements": 25,
  "totalPages": 3,
  "currentPage": 0,
  "pageSize": 10
}
```

### Filter Description
Returns assets with WARNING (60-80%) or CRITICAL (≥80%) depreciation status.

---

## Endpoint: Get Critical Assets

### Request
```http
GET /admin/assets/critical?page=0&size=10
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "content": [
    {
      "id": 5,
      "resourceId": 10,
      "resourceName": "Projector (Room 201)",
      "resourceType": "EQUIPMENT",
      "depreciationPercentage": 82.54,
      "maintenanceStatus": "CRITICAL",
      "currentValue": 436.40,
      "requiresMaintenance": true
    },
    {
      "id": 6,
      "resourceId": 11,
      "resourceName": "Air Conditioner (Room 105)",
      "resourceType": "EQUIPMENT",
      "depreciationPercentage": 83.35,
      "maintenanceStatus": "CRITICAL",
      "currentValue": 499.50,
      "requiresMaintenance": true
    }
  ],
  "totalElements": 12,
  "totalPages": 2,
  "currentPage": 0,
  "pageSize": 10
}
```

### Filter Description
Returns only assets with ≥80% depreciation that require immediate replacement.

---

## Endpoint: Get Assets by Maintenance Status

### Request
```http
GET /admin/assets/by-status?status=WARNING&page=0&size=10
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "content": [
    {
      "id": 3,
      "resourceId": 7,
      "resourceName": "Whiteboard (Room 150)",
      "resourceType": "EQUIPMENT",
      "purchaseCost": 800.00,
      "currentValue": 160.00,
      "depreciationPercentage": 80.00,
      "maintenanceStatus": "WARNING",
      "maintenanceStatusDescription": "Asset requires scheduled maintenance",
      "maintenanceStatusColor": "#d97706",
      "requiresMaintenance": true,
      "remainingYears": 0.4
    }
  ],
  "totalElements": 8,
  "totalPages": 1,
  "currentPage": 0,
  "pageSize": 10
}
```

### Status Filter Values
- `GOOD`: Less than 60% depreciated
- `WARNING`: 60-80% depreciated
- `CRITICAL`: 80% or more depreciated

---

## Endpoint: Recalculate Single Asset Depreciation

### Request
```http
POST /admin/assets/{resourceId}/recalculate
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "id": 1,
  "resourceId": 1,
  "resourceName": "Dell XPS 13 Laptop",
  "resourceType": "EQUIPMENT",
  "purchaseCost": 2500.00,
  "currentValue": 1380.00,
  "depreciationPercentage": 44.80,
  "maintenanceStatus": "GOOD",
  "maintenanceStatusColor": "#15803d",
  "yearsUsed": 2.78,
  "annualDepreciation": 400.00,
  "lastCalculatedDate": "2026-04-18T11:00:00"
}
```

### Purpose
Forces immediate recalculation of depreciation fields for a single asset.

---

## Endpoint: Batch Recalculate All Depreciation

### Request
```http
POST /admin/assets/recalculate-all
Authorization: Bearer {admin_token}
```

### Response: 200 OK
```json
{
  "message": "Depreciation recalculated for 42 assets",
  "count": 42,
  "timestamp": "2026-04-18T02:00:00",
  "duration": "2.34 seconds"
}
```

### Purpose
Recalculates depreciation for ALL assets in the system. Useful for:
- Scheduled nightly maintenance
- After major configuration changes
- Manual updates when needed

### Execution Details
- Processes in batches of 100 assets
- Updates: annualDepreciation, currentValue, yearsUsed, maintenanceStatus, lastCalculatedDate
- Returns count of successfully processed assets

---

## Status Code Reference

| Code | Meaning | Scenario |
|------|---------|----------|
| 200 | OK | Successful GET, PUT, POST (recalculate) |
| 201 | Created | Successfully created depreciation config |
| 204 | No Content | Successfully deleted (empty response) |
| 400 | Bad Request | Validation failed (salvage ≥ cost, usefulYears ≤ 0, etc.) |
| 403 | Forbidden | User is not admin |
| 404 | Not Found | Resource or depreciation config doesn't exist |
| 409 | Conflict | Depreciation config already exists for resource |
| 500 | Server Error | Unexpected error (check logs) |

---

## Request Validation Rules

All requests are validated before processing:

```javascript
// usefulLifeYears validation
- Required (non-null)
- Must be > 0
- Typically 3-10 years for most assets

// salvageValue validation
- Must be >= 0
- Must be < purchaseCost
- Can be 0 for full depreciation

// depreciationMethod validation
- Must be one of: ["STRAIGHT_LINE"]
- Currently only STRAIGHT_LINE supported

// resourceId validation
- Required (non-null)
- Resource must exist
- Resource must have purchaseCost set
- Depreciation config must not already exist (for POST)
```

---

## Example: Complete Workflow

### 1. Create Resource
```bash
POST /api/resources
{
  "name": "Conference Room Monitor",
  "type": "EQUIPMENT",
  "purchaseCost": 8000.00,
  "purchaseDate": "2024-01-15"
}
# Returns: resourceId = 42
```

### 2. Create Depreciation Configuration
```bash
POST /admin/assets/42/depreciation
{
  "resourceId": 42,
  "usefulLifeYears": 5,
  "salvageValue": 1000.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
# Returns: currentValue = 7000.00 (newly created)
```

### 3. Check Asset Status (2 years later)
```bash
GET /admin/assets/42/depreciation
# Returns: currentValue = 5200.00, depreciationPercentage = 35.0%, maintenanceStatus = GOOD
```

### 4. Update Configuration (extend useful life)
```bash
PUT /admin/assets/42/depreciation
{
  "resourceId": 42,
  "usefulLifeYears": 7,
  "salvageValue": 1000.00,
  "depreciationMethod": "STRAIGHT_LINE"
}
# Returns: updated config with new annualDepreciation = 1000.00
```

### 5. List All Assets Needing Attention
```bash
GET /admin/assets/high-depreciation?page=0&size=50
# Returns all WARNING + CRITICAL assets
```

### 6. Trigger Batch Recalculation
```bash
POST /admin/assets/recalculate-all
# Returns: "Recalculated 127 assets"
```

---

## Curl Examples

### Create Depreciation
```bash
curl -X POST http://localhost:8080/admin/assets/1/depreciation \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": 1,
    "usefulLifeYears": 5,
    "salvageValue": 500.00,
    "depreciationMethod": "STRAIGHT_LINE"
  }'
```

### Get Depreciation
```bash
curl -X GET http://localhost:8080/admin/assets/1/depreciation \
  -H "Authorization: Bearer {token}"
```

### Get Critical Assets (Paginated)
```bash
curl -X GET "http://localhost:8080/admin/assets/critical?page=0&size=20" \
  -H "Authorization: Bearer {token}"
```

### Recalculate All
```bash
curl -X POST http://localhost:8080/admin/assets/recalculate-all \
  -H "Authorization: Bearer {token}"
```

### Delete Depreciation
```bash
curl -X DELETE http://localhost:8080/admin/assets/1/depreciation \
  -H "Authorization: Bearer {token}"
```

---

**API Version**: 1.0
**Last Updated**: April 18, 2026
**Authentication**: Bearer Token (admin role required)
