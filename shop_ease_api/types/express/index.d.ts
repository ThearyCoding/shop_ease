import "express";

declare global {
  namespace Express {
    interface AuthUser {
      id: string;
      role?: string;
      iat?: number;
      exp?: number;
    }

    interface UploadedFile {
      buffer: Buffer;
      secure_url?: string;
      [key: string]: unknown;
    }

    interface Request {
      user?: AuthUser;
      file?: UploadedFile;
      files?: UploadedFile[] | { [fieldname: string]: UploadedFile[] };
    }
  }
}

export {};
