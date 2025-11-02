# Critical Issues Found in Tutoring App

## 🚨 High Priority Issues

### 1. Student Controller Parameter Mismatch

**File**: `tutoring-app/backend/src/modules/student/controllers/studentController.js`

**Problem**: Fastify uses `(request, reply)` parameters, but the student controller uses Express-style `(req, res)` parameter names.

**Affected Functions**:
- `createProfile` (line 106)
- `getProfile` (line 185)
- `updateProfile` (line 218)
- `getAllStudents` (line 315)
- `getStudentById` (line 360)
- `getRecommendedTutors` (line 397)
- `searchTutors` (line 429)
- `deleteProfile` (line 489)
- `getGradeLevels` (line 520)
- `getLearningGoalTemplates` (line 562)
- `getAvailableSchools` (line 594)
- `getAvailableLocations` (line 636)
- `getPaymentPreferences` (line 688)

**Example Issue**:
```javascript
// Line 108 - WRONG
static async createProfile(req, res) {
  try {
    const userId = request.user.id;  // ❌ 'request' not defined!
```

**Fix Required**:
```javascript
// CORRECT
static async createProfile(request, reply) {
  try {
    const userId = request.user.id;  // ✅ 'request' defined
```

**Impact**: All student endpoints will fail with `ReferenceError: request is not defined`

---

### 2. Missing Model Methods

**File**: `tutoring-app/backend/src/modules/student/models/StudentPrisma.js`

**Issue**: Student controller calls methods that don't exist in the model

**Missing Methods**:
- `getProfileWithUser()` - Called on lines 165, 197, 295, 372
- `getStatistics()` - Called on lines 198, 203, 373
- `getRecommendedTutors()` - Called on line 410
- `searchTutors()` - Called on line 465

**Current Methods in StudentPrisma**:
- ✅ `create()`, `findById()`, `findByUserId()`, `findAll()`, `update()`
- ✅ `getStatistics()` - Actually exists on line 289!
- ❌ `getProfileWithUser()` - Does NOT exist
- ❌ `getRecommendedTutors()` - Does NOT exist  
- ❌ `searchTutors()` - Does NOT exist

**Impact**: Student endpoints will fail when these methods are called

---

### 3. Frontend Missing Student API Methods

**File**: `tutoring-app/frontend/lib/shared/services/api_service.dart`

**Issue**: Backend has student endpoints, but frontend doesn't call them

**Missing Frontend Methods**:
- Student profile creation
- Student profile updates
- Get student profile
- Get recommended tutors
- Search tutors
- Student payment history

**Existing Frontend Methods**:
- ✅ Tutor registration, login, profile
- ✅ Assessment start, submit, complete
- ✅ Generic GET request

**Impact**: Frontend cannot interact with student features

---

### 4. Redundant Import

**File**: `tutoring-app/backend/src/modules/student/controllers/studentController.js`

**Issue**: 
- Line 2: `const Student = require('../models/StudentPrisma');`
- Line 28: `const User = require('../models/UserPrisma');` - Redundant!

**Also**: UserPrisma is incorrectly imported from wrong path
- Line 28: `require('../models/UserPrisma')`
- Should be: `require('../../../models/UserPrisma')` (needs to go up 3 levels)

**Impact**: Student controller cannot find UserPrisma model

---

### 5. Test Database Config Reference

**File**: `tutoring-app/backend/src/modules/student/controllers/studentController.js`

**Line 502**: `const db = require('../config/testDatabaseConfig');`

**Issue**: Uses test database config instead of production

**Impact**: Student profile deletion uses wrong database connection

---

## ⚠️ Medium Priority Issues

### 6. Assessment Route Schema Mismatch

**File**: `assessmentRoutes.js` vs `api_service.dart`

**Backend** (assessmentRoutes.js:72-74):
```javascript
assessmentType: { 
  type: 'string', 
  enum: ['ONBOARDING', 'PERIODIC', 'SKILL_TEST'],  // Only 3 options
}
```

**Frontend** (api_service.dart:363):
```javascript
{String assessmentType = 'ONBOARDING'}  // Default is ONBOARDING
```

**Issue**: Frontend passes `assessmentType = 'ONBOARDING'` but backend only accepts 3 specific values. This should work, but enum mismatch could cause issues.

---

### 7. Tutor Assessment Model

**File**: Database schema vs Prisma schema

**SQL Schema** (schema.sql:292):
```sql
question_id uuid not null
```

**Prisma Model** (schema.prisma:259):
```prisma
questionId     String         @map("question_id") @db.Uuid
```

**Issue**: SQL uses `uuid` but Prisma maps to `String`. Prisma doesn't have native UUID type, so it's stored as String. Should work, but be aware.

---

## 📊 Statistics

### Endpoints Analysis
- **Total Backend Routes**: 5 route groups
- **Total Endpoints**: ~40 endpoints
- **Frontend Implemented**: ~15 endpoints
- **Missing in Frontend**: ~25 endpoints (mostly student-related)

### Files with Issues
- Student Controller: ❌ 12 functions with parameter mismatch
- Student Model: ❌ 3 missing methods
- Frontend API Service: ❌ Missing 10+ methods
- Import paths: ❌ 2 wrong paths

---

## 🔧 Quick Fix Checklist

### Immediate Fixes Needed

1. ✅ Fix Student Controller parameters (`req, res` → `request, reply`)
   - **Files**: `studentController.js` (all 12 functions)
   - **Time**: ~10 minutes

2. ✅ Fix Import Paths
   - **Line 28**: Change to correct path for UserPrisma
   - **Line 502**: Change to production database config
   - **Time**: ~2 minutes

3. ⚠️ Implement Missing Model Methods
   - Add `getProfileWithUser()` to StudentPrisma
   - Add `getRecommendedTutors()` to StudentPrisma
   - Add `searchTutors()` to StudentPrisma
   - **Time**: ~30 minutes

4. ⚠️ Add Frontend API Methods
   - Add student registration
   - Add student profile methods
   - Add tutor search methods
   - **Time**: ~1 hour

### Testing Required After Fixes

1. Test all student registration endpoints
2. Test student profile endpoints
3. Test tutor search functionality
4. Verify database connections
5. Test authentication flow

---

## 📝 Recommendations

1. **Standardize Error Handling**: All controllers should use consistent error handling
2. **Add TypeScript**: Would catch these type errors at compile time
3. **Add Unit Tests**: Would catch these issues earlier
4. **Code Review Process**: Need better review before merging
5. **API Documentation**: Generate OpenAPI docs to keep frontend/backend in sync

---

**Summary**: The app has good architecture but student-related functionality has critical bugs that prevent it from working. Most issues are simple fixes (parameter names, import paths).

**Priority**: Fix student controller parameters immediately - this breaks all student endpoints.

