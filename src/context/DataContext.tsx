import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Issue, Staff } from "../types";
import { loadData, saveData, generateId, validateIssue, validateStaff } from "../utils/storage";

interface DataContextType {
  issues: Issue[];
  staff: Staff[];
  isLoading: boolean;
  error: string | null;
  setIssues: (issues: Issue[]) => void;
  setStaff: (staff: Staff[]) => void;
  addIssue: (issue: Omit<Issue, 'id' | 'createdAt' | 'status'>) => Promise<boolean>;
  updateIssue: (id: number, updates: Partial<Issue>) => Promise<boolean>;
  deleteIssue: (id: number) => Promise<boolean>;
  addStaff: (staff: Omit<Staff, 'id'>) => Promise<boolean>;
  updateStaff: (id: number, updates: Partial<Staff>) => Promise<boolean>;
  deleteStaff: (id: number) => Promise<boolean>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType>({} as DataContextType);

export const DataProvider = ({ children }: any) => {
  const [issues, setIssuesState] = useState<Issue[]>([]);
  const [staff, setStaffState] = useState<Staff[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const loadedIssues = loadData<Issue[]>("issues", []);
      const loadedStaff = loadData<Staff[]>("staff", []);

      // Validate loaded data
      const validIssues = loadedIssues.filter(validateIssue);
      const validStaff = loadedStaff.filter(validateStaff);

      if (validIssues.length !== loadedIssues.length) {
        console.warn(`${loadedIssues.length - validIssues.length} invalid issues filtered out`);
      }
      if (validStaff.length !== loadedStaff.length) {
        console.warn(`${loadedStaff.length - validStaff.length} invalid staff filtered out`);
      }

      setIssuesState(validIssues);
      setStaffState(validStaff);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error loading initial data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = useCallback(async () => {
    await loadInitialData();
  }, []);

  // Save data when state changes
  useEffect(() => {
    if (!isLoading) {
      const success = saveData("issues", issues);
      if (!success) {
        setError('Failed to save issues data');
      }
    }
  }, [issues, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      const success = saveData("staff", staff);
      if (!success) {
        setError('Failed to save staff data');
      }
    }
  }, [staff, isLoading]);

  const setIssues = useCallback((newIssues: Issue[]) => {
    setIssuesState(newIssues);
  }, []);

  const setStaff = useCallback((newStaff: Staff[]) => {
    setStaffState(newStaff);
  }, []);

  const addIssue = useCallback(async (issueData: Omit<Issue, 'id' | 'createdAt' | 'status'>): Promise<boolean> => {
    try {
      // Validate input
      if (!issueData.title?.trim() || !issueData.description?.trim()) {
        throw new Error('Title and description are required');
      }

      const newIssue: Issue = {
        id: generateId(),
        ...issueData,
        status: "Open",
        createdAt: new Date().toISOString(),
      };

      // Validate the new issue
      if (!validateIssue(newIssue)) {
        throw new Error('Invalid issue data');
      }

      setIssuesState(prev => [...prev, newIssue]);
      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add issue';
      setError(message);
      console.error('Error adding issue:', err);
      return false;
    }
  }, []);

  const updateIssue = useCallback(async (id: number, updates: Partial<Issue>): Promise<boolean> => {
    try {
      setIssuesState(prev => {
        const updated = prev.map(issue =>
          issue.id === id ? { ...issue, ...updates, updatedAt: new Date().toISOString() } : issue
        );

        // Validate the updated issue
        const targetIssue = updated.find(issue => issue.id === id);
        if (targetIssue && !validateIssue(targetIssue)) {
          throw new Error('Invalid issue update');
        }

        return updated;
      });

      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update issue';
      setError(message);
      console.error('Error updating issue:', err);
      return false;
    }
  }, []);

  const deleteIssue = useCallback(async (id: number): Promise<boolean> => {
    try {
      setIssuesState(prev => prev.filter(issue => issue.id !== id));
      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete issue';
      setError(message);
      console.error('Error deleting issue:', err);
      return false;
    }
  }, []);

  const addStaff = useCallback(async (staffData: Omit<Staff, 'id'>): Promise<boolean> => {
    try {
      // Validate input
      if (!staffData.name?.trim()) {
        throw new Error('Name is required');
      }

      const newStaff: Staff = {
        id: generateId(),
        ...staffData,
      };

      // Validate the new staff
      if (!validateStaff(newStaff)) {
        throw new Error('Invalid staff data');
      }

      setStaffState(prev => [...prev, newStaff]);
      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add staff';
      setError(message);
      console.error('Error adding staff:', err);
      return false;
    }
  }, []);

  const updateStaff = useCallback(async (id: number, updates: Partial<Staff>): Promise<boolean> => {
    try {
      setStaffState(prev => {
        const updated = prev.map(staff =>
          staff.id === id ? { ...staff, ...updates } : staff
        );

        // Validate the updated staff
        const targetStaff = updated.find(staff => staff.id === id);
        if (targetStaff && !validateStaff(targetStaff)) {
          throw new Error('Invalid staff update');
        }

        return updated;
      });

      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update staff';
      setError(message);
      console.error('Error updating staff:', err);
      return false;
    }
  }, []);

  const deleteStaff = useCallback(async (id: number): Promise<boolean> => {
    try {
      setStaffState(prev => prev.filter(staff => staff.id !== id));
      setError(null);
      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete staff';
      setError(message);
      console.error('Error deleting staff:', err);
      return false;
    }
  }, []);

  return (
    <DataContext.Provider value={{
      issues,
      staff,
      isLoading,
      error,
      setIssues,
      setStaff,
      addIssue,
      updateIssue,
      deleteIssue,
      addStaff,
      updateStaff,
      deleteStaff,
      refreshData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => useContext(DataContext);