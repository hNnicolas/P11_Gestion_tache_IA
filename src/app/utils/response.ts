export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  statusCode?: number;
}

export const sendSuccess = <T>(
  message: string,
  data?: T,
  statusCode: number = 200
): ApiResponse<T> => {
  return {
    success: true,
    message,
    data,
    statusCode,
  };
};

export const sendError = (
  message: string,
  error?: string,
  statusCode: number = 400
): ApiResponse<never> => {
  return {
    success: false,
    message,
    error,
    statusCode,
  };
};

// ---- Erreur de validation ----
export const sendValidationError = (
  message: string,
  errors: { message: string }[]
): ApiResponse<never> => {
  return {
    success: false,
    message: errors.map((e) => e.message).join("\n") || message,
    error: "Validation failed",
    statusCode: 400,
  };
};

export const sendServerError = (
  message: string = "Erreur interne du serveur",
  error?: string
): ApiResponse<never> => {
  return {
    success: false,
    message,
    error,
    statusCode: 500,
  };
};

export const sendAuthError = (
  message: string = "Non autorisé"
): ApiResponse<never> => {
  return {
    success: false,
    message,
    error: "Authentication failed",
    statusCode: 401,
  };
};
