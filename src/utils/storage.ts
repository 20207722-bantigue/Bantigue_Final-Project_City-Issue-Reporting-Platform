// Data version for migration support
const DATA_VERSION = 1;

interface StorageData<T> {
  version: number;
  data: T;
  lastModified: string;
}

import type { Issue, Staff } from "../types";

export const loadData = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return defaultValue;

    const parsed: StorageData<T> = JSON.parse(stored);

    // Handle multiple possible stored shapes for backwards compatibility:
    // 1) New wrapped format: { version, data, lastModified }
    // 2) Legacy raw array saved directly
    // 3) Wrapped object missing version but with .data array

    // If parsed is an array, return it (legacy format)
    if (Array.isArray(parsed)) {
      return parsed as unknown as T;
    }

    // If parsed has a .data array, prefer that (wrapped or semi-wrapped)
    if (parsed && (parsed as any).data && Array.isArray((parsed as any).data)) {
      const wrapped = parsed as unknown as StorageData<T>;
      if (wrapped.version !== undefined && wrapped.version !== DATA_VERSION) {
        console.warn(`Data version mismatch for ${key}. Expected ${DATA_VERSION}, got ${wrapped.version}`);
        // Return the wrapped data so user data isn't lost; app may handle migrations
      }
      return wrapped.data;
    }

    console.warn(`Invalid data structure for ${key}`);
    return defaultValue;
  } catch (error) {
    console.error(`Error loading data for ${key}:`, error);
    return defaultValue;
  }
};

export const saveData = <T>(key: string, data: T): boolean => {
  try {
    const storageData: StorageData<T> = {
      version: DATA_VERSION,
      data,
      lastModified: new Date().toISOString(),
    };

    localStorage.setItem(key, JSON.stringify(storageData));
    return true;
  } catch (error) {
    console.error(`Error saving data for ${key}:`, error);
    // Check if storage is full
    if (error instanceof DOMException && error.code === 22) {
      console.error('Storage quota exceeded');
    }
    return false;
  }
};

export const loadUser = () => {
  try {
    const stored = localStorage.getItem("user");
    if (!stored) return null;

    const parsed = JSON.parse(stored);

    // Basic validation
    if (typeof parsed === 'object' && parsed.username && parsed.role) {
      return parsed;
    }

    console.warn('Invalid user data structure');
    return null;
  } catch (error) {
    console.error('Error loading user data:', error);
    return null;
  }
};

export const saveUser = (user: any): boolean => {
  try {
    if (user && typeof user === 'object' && user.username && user.role) {
      localStorage.setItem("user", JSON.stringify(user));
      return true;
    } else if (user === null) {
      localStorage.removeItem("user");
      return true;
    }
    console.warn('Invalid user data');
    return false;
  } catch (error) {
    console.error('Error saving user data:', error);
    return false;
  }
};

// Utility to generate unique IDs
export const generateId = (): number => {
  return Date.now() + Math.floor(Math.random() * 1000);
};

// Data validation helpers
export const validateIssue = (issue: any): issue is Issue => {
  return (
    typeof issue === 'object' &&
    typeof issue.id === 'number' &&
    typeof issue.title === 'string' &&
    typeof issue.description === 'string' &&
    typeof issue.category === 'string' &&
    typeof issue.location === 'string' &&
    ['Open', 'In Progress', 'Resolved'].includes(issue.status) &&
    typeof issue.createdAt === 'string' &&
    (issue.assignedDepartment === undefined || typeof issue.assignedDepartment === 'string') &&
    (issue.resolutionTimeline === undefined || typeof issue.resolutionTimeline === 'string')
  );
};

export const validateStaff = (staff: any): staff is Staff => {
  return (
    typeof staff === 'object' &&
    typeof staff.id === 'number' &&
    typeof staff.name === 'string' &&
    typeof staff.role === 'string' &&
    typeof staff.contact === 'string' &&
    typeof staff.available === 'boolean' &&
    Array.isArray(staff.taskHistory)
  );
};