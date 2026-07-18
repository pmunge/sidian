export interface RegisterRequest {
  id: number;
  firstName: string;
  secondName: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  licenseNumber: string;
  specialization: string;
  token: string;
}
export interface LoginRequest {
    email: string;
    password: string;
}
export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  role?: string;
  roles?: string[];
  userId?: number;
  data?: {
    token?: string;
    role?: string;
    roles?: string[];
    user?: {
      role?: string;
      roles?: string[];
    };
  };
  
}
export interface RegisterResponse {
    success: boolean;
    message: string;
}
