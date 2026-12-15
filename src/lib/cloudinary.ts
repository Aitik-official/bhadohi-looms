import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export async function uploadRemoteImage(
  imageUrl: string,
  publicId: string,
  folder = 'carpet-haven'
): Promise<string> {
  try {
    const result = await cloudinary.uploader.upload(imageUrl, {
      folder,
      public_id: publicId,
      overwrite: false,
      unique_filename: false,
      resource_type: 'image',
    });
    return result.secure_url;
  } catch (err) {
    console.warn(`Cloudinary upload fallback for ${publicId}:`, err);
    return imageUrl;
  }
}

export { cloudinary };
