export type Status = "Open" | "In Progress" | "Resolved";

export interface Issue {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  status: Status;
  assignedTo?: number;
  assignedDepartment?: string;
  resolutionTimeline?: string;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt?: string;
  photo?: string;
}

export interface Staff {
  id: number;
  name: string;
  role: string;
  contact: string;
  available: boolean;
  taskHistory: number[]; // issue IDs
}

export interface User {
  username: string;
  role: "admin" | "user" | "staff";
}