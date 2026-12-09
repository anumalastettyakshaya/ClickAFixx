export const ALLOWED_CATEGORIES = [
  "Garbage & Waste Management",
  "Roads & Public Infrastructure",
  "Water Supply & Drainage",
  "Electricity",
  "Other",
];

export const ALLOWED_SEVERITIES = ["high", "medium", "low"];

export const CATEGORY_TO_DEPARTMENT = {
  "Garbage & Waste Management": "Municipal Corporation (Sanitation Wing)",
  "Roads & Public Infrastructure": "Municipal Corporation / PWD (Roads & Electrical Wing)",
  "Water Supply & Drainage": "Water Supply & Sewerage Board",
  "Electricity": "Electricity Distribution Company (Discom)",
  "Other": "Municipal Corporation (General Grievance Cell)",
};

export function resolveDepartment(category) {
  return CATEGORY_TO_DEPARTMENT[category] || CATEGORY_TO_DEPARTMENT["Other"];
}
