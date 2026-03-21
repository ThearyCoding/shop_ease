import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    interface AuthUser extends JwtPayload {
      id: string;
      role?: string;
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