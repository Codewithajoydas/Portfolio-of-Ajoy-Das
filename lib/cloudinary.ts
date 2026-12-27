import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface CloudinaryUploadResult {
  secure_url: string;
  public_id: string;
  duration?: number;
  bytes: number;
  format: string;
}

/**
 * Streams a file Buffer directly to Cloudinary without writing to disk.
 * Audio files must use resource_type: "video".
 */
export function uploadBufferToCloudinary(
  buffer: Buffer,
  options: {
    folder: string;
    resource_type: "video" | "image" | "auto";
    public_id?: string;
  },
): Promise<CloudinaryUploadResult> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        resource_type: options.resource_type,
        public_id: options.public_id,
      },
      (error, result) => {
        if (error || !result) {
          return reject(error ?? new Error("Cloudinary upload failed"));
        }
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          duration: result.duration,
          bytes: result.bytes,
          format: result.format,
        });
      },
    );

    stream.end(buffer);
  });
}

export default cloudinary;
