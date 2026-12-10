# ClickAFix — Shared Data & Service API Contract

All UI components must use `src/services/*` rather than querying Supabase directly.

## 1. Canonical Enums
- **Roles (`profiles.role`):** `'citizen' | 'official'`
- **Categories (`complaints.category`):**
  - `'Garbage & Waste Management'`
  - `'Roads & Public Infrastructure'`
  - `'Water Supply & Drainage'`
  - `'Electricity'`
  - `'Other'`
- **Severities (`complaints.severity`):** `'low' | 'medium' | 'high'`
- **Departments (`complaints.department`):**
  - `'Municipal Corporation (Sanitation Wing)'`
  - `'Municipal Corporation / PWD (Roads & Electrical Wing)'`
  - `'Water Supply & Sewerage Board'`
  - `'Electricity Distribution Company (Discom)'`
  - `'Municipal Corporation (General Grievance Cell)'`
- **Statuses (`complaints.status`):** `'Reported' | 'In Progress' | 'Resolved'`

## 2. Service Layer Functions
- `src/services/authService.js`: `signUpCitizen({ name, email, password })`, `signInUser({ email, password })`, `signOutUser()`, `getCurrentUserProfile()`
- `src/services/profileService.js`: `getProfile(userId)`, `updateProfileName(userId, fullName)`
- `src/services/storageService.js`: `uploadIssuePhoto(file, userId, folder = 'complaints' | 'resolutions')` → `{ path, publicUrl }`
- `src/services/complaintService.js`:
  - `createComplaint(payload)` → `Complaint`
  - `listAllComplaints()` → `Complaint[]`
  - `listMyComplaints(citizenId)` → `Complaint[]`
  - `listDepartmentComplaints(department)` → `Complaint[]`
  - `updateComplaintStatus({ dbId, officialId, oldStatus, newStatus, remarks, resolutionImageUrl })` → `Complaint`

## 3. Standard `Complaint` Object Returned by Services
```json
{
  "dbId": "uuid",
  "id": "CAF-00100001",
  "status": "Reported",
  "createdAt": "2026-12-09T16:30:00Z",
  "updatedAt": "2026-12-09T16:30:00Z",
  "category": "Garbage & Waste Management",
  "severity": "medium",
  "department": "Municipal Corporation (Sanitation Wing)",
  "aiConfidence": 0.92,
  "aiFallbackUsed": false,
  "description": "Overflowing garbage bin near main road",
  "photo": "https://<project>.supabase.co/storage/v1/object/public/complaint-images/complaints/<uid>/<uuid>.jpg",
  "citizenId": "uuid",
  "reportedBy": "citizen@example.com",
  "reportedByName": "Citizen Name",
  "assignedTo": "",
  "assignedToId": null,
  "location": {
    "latitude": 17.4474,
    "longitude": 78.5312,
    "manualDescription": "Malkajgiri Main Road",
    "source": "gps"
  },
  "updates": [],
  "resolutionPhotos": []
}