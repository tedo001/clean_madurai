export interface UserProfile {
  uid: string;
  name: string;
  phone?: string;
  email: string;
  role: 'user' | 'admin' | 'worker';
  ward?: number;
  createdAt: any;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  issueType: 'Garbage' | 'Drainage' | 'Sewage' | 'Other';
  description: string;
  imageUrl?: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  ward: number;
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved';
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  assignedTo?: string; // worker uid
  upvotes: string[]; // array of user uids
  createdAt: any;
  updatedAt: any;
  resolvedAt?: any;
  resolutionImageUrl?: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  complaintId: string;
  message: string;
  read: boolean;
  createdAt: any;
}
