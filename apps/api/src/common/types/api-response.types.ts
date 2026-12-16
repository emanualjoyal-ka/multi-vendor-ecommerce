export type ApiResponse<T> = {
  success: true;
  message?: string;
  data?: T;
};