# Asset Depreciation Management - Architecture & Design

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          FRONTEND (React)                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────┐       ┌─────────────────────────┐  │
│  │   ResourceForm.jsx      │       │DepreciationDetails.jsx  │  │
│  ├─────────────────────────┤       ├─────────────────────────┤  │
│  │ • Name, Type, Location  │       │ • Current Value         │  │
│  │ • Room/Equipment Fields │       │ • Depreciation %        │  │
│  │ • Depreciation Fields   │       │ • Maintenance Status    │  │
│  │   - Purchase Cost       │       │ • Annual Depreciation   │  │
│  │   - Purchase Date       │       │ • Years Used            │  │
│  │   - Useful Life Years   │       │ • Progress Bar          │  │
│  │   - Salvage Value       │       │ • Status Indicators     │  │
│  └─────────────────────────┘       └─────────────────────────┘  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                    API Service Layer                        │  │
│  │              (axios/resourceService)                        │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
└───────────────────────────────┬───────────────────────────────────┘
                                │ HTTP REST
                                │
┌───────────────────────────────┴───────────────────────────────────┐
│                         BACKEND (Spring Boot)                      │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │              ResourceController                              │ │
│  ├──────────────────────────────────────────────────────────────┤ │
│  │ POST   /api/resources                (Create)               │ │
│  │ GET    /api/resources                (List)                 │ │
│  │ GET    /api/resources/{id}           (Get one)              │ │
│  │ PUT    /api/resources/{id}           (Update)               │ │
│  │ DELETE /api/resources/{id}           (Delete)               │ │
│  │ GET    /api/resources/{id}/deprecation        [NEW]         │ │
│  │ GET    /api/resources/depreciation/high       [NEW]         │ │
│  └──────────────────────────────────────────────────────────────┘ │
│                          │                                         │
│  ┌──────────────────────┴──────────────────────────────────────┐  │
│  │              ResourceService (Interface)                    │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ + createResource(dto)                                        │  │
│  │ + updateResource(id, dto)                                    │  │
│  │ + getResourceById(id)                                        │  │
│  │ + getAllResources(filters, page, size)                       │  │
│  │ + getDepreciationDetails(id)              [NEW]              │  │
│  │ + getHighDepreciationResources(page, size) [NEW]             │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                          │                                         │
│  ┌──────────────────────┴──────────────────────────────────────┐  │
│  │           ResourceServiceImpl (Implementation)               │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ [Existing Methods]                                           │  │
│  │ + createResource(dto)                                        │  │
│  │ + updateResource(id, dto)                                    │  │
│  │ + mapToDTO(entity)                                           │  │
│  │                                                               │  │
│  │ [NEW Depreciation Logic]                                     │  │
│  │ + calculateCurrentValue()         ← Main calculation        │  │
│  │ + calculateDepreciationPercentage()                          │  │
│  │ + getMaintenanceStatus()                                     │  │
│  │ + shouldBeMaintenance()                                      │  │
│  │ + validateDepreciationFields()                               │  │
│  │ + getDepreciationDetails(id)                                 │  │
│  │ + getHighDepreciationResources(page, size)                   │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                          │                                         │
│  ┌──────────────────────┴──────────────────────────────────────┐  │
│  │              ResourceRepository                             │  │
│  │          (Spring Data JPA interface)                        │  │
│  └──────────────────────────────────────────────────────────────┘  │
│                          │                                         │
└──────────────────────────┼─────────────────────────────────────────┘
                           │ JDBC
┌──────────────────────────┴─────────────────────────────────────────┐
│                      DATABASE (MySQL)                              │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │                    resources Table                          │   │
│  ├────────────────────────────────────────────────────────────┤   │
│  │ [Existing Columns]                                         │   │
│  │ • id (PK)                                                  │   │
│  │ • name, type, capacity, location, status                   │   │
│  │ • availability_start/end                                   │   │
│  │ • building, floor, roomNumber, hasProjector, hasAC         │   │
│  │ • quantity, storageLocation, brand, model                  │   │
│  │ • created_at, updated_at                                   │   │
│  │                                                             │   │
│  │ [NEW Columns for Depreciation]                             │   │
│  │ • purchase_cost (DECIMAL 10,2)                             │   │
│  │ • purchase_date (DATE)                                     │   │
│  │ • useful_life_years (INT)                                  │   │
│  │ • salvage_value (DECIMAL 10,2)                             │   │
│  │ • depreciation_method (VARCHAR 50)                         │   │
│  │ • current_value (DECIMAL 10,2)                             │   │
│  │                                                             │   │
│  │ [Indexes]                                                  │   │
│  │ • idx_resources_depreciation                               │   │
│  │ • idx_resources_status_depreciation                        │   │
│  │                                                             │   │
│  │ [Constraints]                                              │   │
│  │ • chk_purchase_cost: >= 0                                  │   │
│  │ • chk_useful_life_years: > 0                               │   │
│  │ • chk_salvage_value: >= 0                                  │   │
│  └────────────────────────────────────────────────────────────┘   │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

### Creating a Resource with Depreciation

```
User Input (Frontend)
        │
        ▼
┌───────────────────────┐
│ ResourceForm          │
│ - Name, Type, etc.    │
│ - purchaseCost        │
│ - purchaseDate        │
│ - usefulLifeYears     │
│ - salvageValue        │
└───────┬───────────────┘
        │
        ▼ Form Submit (POST /api/resources)
┌───────────────────────┐
│ ResourceController    │
│ + @PostMapping        │
│ + @PreAuthorize       │
└───────┬───────────────┘
        │
        ▼ Call Service
┌───────────────────────────────────────┐
│ ResourceServiceImpl.createResource()   │
│                                       │
│ 1. validateDepreciationFields()       │
│    ✓ Cost >= 0                        │
│    ✓ Life > 0                         │
│    ✓ Salvage < Cost                   │
│                                       │
│ 2. calculateCurrentValue()            │
│    Formula: Cost - (YearsUsed × Ann.) │
│    Returns: BigDecimal currentValue   │
│                                       │
│ 3. shouldBeMaintenance()              │
│    If currentValue < 20% of cost      │
│    ✓ Set status = MAINTENANCE         │
│                                       │
│ 4. Build Resource Entity              │
│    - All basic fields                 │
│    - Depreciation fields              │
│    - Calculated currentValue          │
│                                       │
│ 5. Save to Repository                 │
└───────┬───────────────────────────────┘
        │
        ▼ JDBC
┌───────────────────────┐
│ Database Insert       │
│ INSERT INTO resources │
│ VALUES (...)          │
└───────┬───────────────┘
        │
        ▼ mapToDTO()
┌───────────────────────┐
│ ResourceResponseDTO   │
│ - All resource data   │
│ - currentValue        │
│ - depreciationPct     │
│ - maintenanceStatus   │
└───────┬───────────────┘
        │
        ▼ HTTP 201 Created
    Frontend
        │
        ▼
    Update UI
```

### Retrieving Depreciation Details

```
User Request (GET /api/resources/{id}/depreciation)
        │
        ▼
┌──────────────────────────────┐
│ ResourceController           │
│ + @GetMapping("/depreciation")
│ + @PreAuthorize("hasRole")   │
└───────────┬──────────────────┘
            │
            ▼ Call Service
┌─────────────────────────────────────────┐
│ ResourceServiceImpl.getDepreciationDetails()
│                                         │
│ 1. Load Resource from DB                │
│    SELECT * FROM resources WHERE id=?   │
│                                         │
│ 2. Calculate Depreciation Metrics       │
│    - yearsUsed: ChronoUnit.between()    │
│    - annualDepreciation: (Cost-Salvage)/Life
│    - depreciationPercentage: calculated│
│    - maintenanceStatus: determined      │
│    - requiresMaintenance: check         │
│                                         │
│ 3. Build DepreciationDetailsDTO         │
│    Complete with all calculated fields  │
│                                         │
│ 4. Return DTO                           │
└──────────┬────────────────────────────────┘
           │
           ▼ HTTP 200 OK
       Frontend
           │
           ▼
   DepreciationDetails.jsx
   Renders:
   - Current Value Display
   - Progress Bar
   - Status Indicator
   - Annual Depreciation
   - Years Used
```

---

## 📐 Class Diagram

```
┌─────────────────────────────┐
│    DepreciationMethod       │
│         (Enum)              │
├─────────────────────────────┤
│ STRAIGHT_LINE               │
└─────────────────────────────┘
        △
        │ uses
        │
┌─────────────────────────────┐
│       Resource (Entity)      │
├─────────────────────────────┤
│ - id                         │
│ - name                       │
│ - type: ResourceType         │
│ - status: ResourceStatus     │
│ - capacity, location         │
│ - building, floor, etc       │
│ - quantity, brand, model     │
│                              │
│ [NEW]                        │
│ - purchaseCost               │
│ - purchaseDate               │
│ - usefulLifeYears            │
│ - salvageValue               │
│ - depreciationMethod         │
│ - currentValue               │
│ - createdAt, updatedAt       │
├─────────────────────────────┤
│ + onCreate()                 │
│ + onUpdate()                 │
└─────────────┬───────────────┘
              │
              │ mapped to
              │
┌─────────────┴────────────────────────┐
│   ResourceResponseDTO                │
├──────────────────────────────────────┤
│ - id, name, type, status             │
│ - capacity, location                 │
│ - building, floor, etc               │
│ - quantity, brand, model              │
│                                      │
│ [NEW]                                │
│ - purchaseCost                       │
│ - purchaseDate                       │
│ - usefulLifeYears                    │
│ - salvageValue                       │
│ - depreciationMethod                 │
│ - currentValue                       │
│ - depreciationPercentage             │
│ - maintenanceStatus                  │
├──────────────────────────────────────┤
│ + formatTime(LocalTime)              │
└──────────────────────────────────────┘

┌──────────────────────────────────────────┐
│    DepreciationDetailsDTO (NEW)          │
├──────────────────────────────────────────┤
│ - resourceId                             │
│ - resourceName                           │
│ - purchaseCost                           │
│ - purchaseDate                           │
│ - usefulLifeYears                        │
│ - salvageValue                           │
│ - depreciationMethod                     │
│ - currentValue                           │
│ - annualDepreciation                     │
│ - yearsUsed                              │
│ - depreciationPercentage                 │
│ - maintenanceStatus                      │
│ - requiresMaintenance                    │
├──────────────────────────────────────────┤
│ + getDepreciationPercentage()            │
│ + getMaintenanceStatus()                 │
│ + getRequiresMaintenance()               │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│       ResourceService (Interface)        │
├──────────────────────────────────────────┤
│ + createResource()                       │
│ + updateResource()                       │
│ + deleteResource()                       │
│ + getResourceById()                      │
│ + getAllResources()                      │
│ + getAnalytics()                         │
│ + getDepreciationDetails()   [NEW]       │
│ + getHighDepreciationResources()[NEW]    │
└──────┬───────────────────────────────────┘
       │
       │ implements
       │
┌──────┴──────────────────────────────────┐
│   ResourceServiceImpl (Implementation)   │
├──────────────────────────────────────────┤
│ - resourceRepository                     │
│ - bookingRepository                      │
│ - notificationService                    │
├──────────────────────────────────────────┤
│ + createResource()                       │
│ + updateResource()                       │
│ + getResourceById()                      │
│ + getAllResources()                      │
│ + deleteResource()                       │
│ + getAnalytics()                         │
│ + getDepreciationDetails()   [NEW]       │
│ + getHighDepreciationResources()[NEW]    │
│                                          │
│ [NEW Helper Methods]                     │
│ - calculateCurrentValue()                │
│ - calculateDepreciationPercentage()      │
│ - getMaintenanceStatus()                 │
│ - shouldBeMaintenance()                  │
│ - validateDepreciationFields()           │
│ - mapToDTO()                             │
├──────────────────────────────────────────┤
│ + parseStatus()                          │
│ + requireRoomAvailabilityTimes()         │
│ + validateTimeRange()                    │
└──────────────────────────────────────────┘
```

---

## 🔀 Sequence Diagram - Create Resource with Deprecation

```
User          Browser       Controller    Service         Repository   Database
 │               │              │            │               │            │
 │ Fill Form     │              │            │               │            │
 │────────────────────→         │            │               │            │
 │               │ POST /api/resources      │               │            │
 │               │──────────────────────────→               │            │
 │               │              │ Validate  │               │            │
 │               │              │ DTO       │               │            │
 │               │              │────┐      │               │            │
 │               │              │    │      │               │            │
 │               │              │←───┘      │               │            │
 │               │              │ Valid ✓   │               │            │
 │               │              │ Call createResource()     │            │
 │               │              │──────────────────────────→│            │
 │               │              │           │               │            │
 │               │              │           │ validateDepreciationFields()
 │               │              │           │────┐          │            │
 │               │              │           │    │          │            │
 │               │              │           │←───┘          │            │
 │               │              │           │ Valid ✓       │            │
 │               │              │           │               │            │
 │               │              │           │ calculateCurrentValue()
 │               │              │           │────┐          │            │
 │               │              │           │    │ (formula)│            │
 │               │              │           │←───┘          │            │
 │               │              │           │               │            │
 │               │              │           │ shouldBeMaintenance()
 │               │              │           │────┐          │            │
 │               │              │           │    │          │            │
 │               │              │           │←───┘          │            │
 │               │              │           │               │            │
 │               │              │           │ Build Entity  │            │
 │               │              │           │ & Save        │            │
 │               │              │           │───────────────────────────→│
 │               │              │           │               │ INSERT ... │
 │               │              │           │               │────────────→
 │               │              │           │               │←────────────
 │               │              │           │←───────────────────────────│
 │               │              │           │ Return saved  │            │
 │               │              │ mapToDTO()│               │            │
 │               │              │←──────────│               │            │
 │               │← 201 Created │           │               │            │
 │← Response JSON│               │            │               │            │
 │               │ currentValue  │            │               │            │
 │ Show Success  │ deprPct       │            │               │            │
 │               │ status        │            │               │            │
 │               │               │            │               │            │
```

---

## 🔌 Integration Points

### 1. With BookingService

```java
// In BookingService, when checking if resource can be booked:
if (resource.getStatus() == ResourceStatus.MAINTENANCE) {
    throw new ConflictException(
        "Resource is under maintenance and cannot be booked"
    );
}
```

### 2. With NotificationService

```java
// When resource status changes due to depreciation:
if (wasAutoSetToMaintenance) {
    notificationService.notifyOnResourceCatalogChanged(
        "Resource marked MAINTENANCE due to high depreciation",
        resource
    );
}
```

### 3. With Global Exception Handler

```java
// In GlobalExceptionHandler:
@ExceptionHandler(BadRequestException.class)
public ResponseEntity<ErrorResponse> handleBadRequest(
    BadRequestException ex
) {
    // Returns 400 with detailed depreciation validation errors
}
```

---

## 📊 Data Transformation Pipeline

```
ResourceRequestDTO
    │
    ├─ name, type, location, etc. (existing fields)
    │
    ├─ purchaseCost
    ├─ purchaseDate
    ├─ usefulLifeYears
    ├─ salvageValue
    ├─ depreciationMethod
    │
    ▼ Validation & Calculation
        │
        ├─ validateDepreciationFields()
        │
        ├─ calculateCurrentValue()
        │   └─ Returns: BigDecimal
        │
        ├─ shouldBeMaintenance()
        │   └─ Returns: boolean
        │
        └─ Set appropriate status (MAINTENANCE or from DTO)
            │
            ▼
    Resource Entity
        │
        ├─ All basic fields
        ├─ currentValue (calculated)
        ├─ status (possibly overridden)
        │
        ▼ Save to DB
            │
            ▼ Retrieve & mapToDTO()
                │
                ├─ calculateDepreciationPercentage()
                ├─ getMaintenanceStatus()
                │
                ▼
        ResourceResponseDTO
            ├─ All basic fields
            ├─ currentValue
            ├─ depreciationPercentage (calculated)
            ├─ maintenanceStatus (calculated)
            │
            ▼ Send to Frontend
                │
                ▼ DepreciationDetails.jsx renders
                    └─ Visual indicators, progress bar, etc.
```

---

## 🧪 State Transitions

### Resource Status Based on Depreciation

```
                    ┌─────────────────────┐
                    │  Create Resource    │
                    │  with Depreciation  │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Calculate Current   │
                    │ Value &             │
                    │ Depreciation %      │
                    └──────────┬──────────┘
                               │
                    ┌──────────▼──────────────────┐
                    │ Is Depreciation >= 80%?     │
                    └──────────┬──────────────────┘
                               │
                  ┌────────────┴────────────┐
                  │                         │
                  ▼ YES                      ▼ NO
         ┌─────────────────┐        ┌──────────────────┐
         │  Status:        │        │  Status: User's  │
         │  MAINTENANCE    │        │  Selection       │
         │  (forced)       │        │  (ACTIVE/etc)    │
         └─────────────────┘        └──────────────────┘
                  │                         │
                  └────────────┬────────────┘
                               │
                    ┌──────────▼──────────┐
                    │ Resource Created    │
                    │ with Status Set     │
                    └────────────────────┘
```

---

## ✨ Design Decisions

### 1. **BigDecimal for Financial Calculations**
   - Reason: Avoids floating-point precision errors
   - Alternative Rejected: double (precision loss)

### 2. **Automatic Status Management**
   - Reason: Ensures consistency, prevents booking of degraded assets
   - Alternative Rejected: Manual status updates (error-prone)

### 3. **Calculated CurrentValue Field**
   - Reason: Reflects real-time asset value, drives business logic
   - Alternative Rejected: Only calculate on-demand (stale data)

### 4. **365.25 Days Per Year**
   - Reason: Standard financial calculation (accounts for leap years)
   - Alternative Rejected: 365 days (less accurate)

### 5. **Separate DepreciationDetailsDTO**
   - Reason: Encapsulation, calculated fields, clear contract
   - Alternative Rejected: Put in ResourceResponseDTO (single responsibility)

### 6. **Admin-Only Depreciation Endpoints**
   - Reason: Security - prevents unauthorized access to financial data
   - Scope: All depreciation management is admin-only

---

**Last Updated:** April 18, 2026
**Architecture Version:** 1.0.0
