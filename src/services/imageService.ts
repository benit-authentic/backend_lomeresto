import sharp from 'sharp';
import cloudinary from '../config/cloudinary.js';
import fs from 'fs/promises';
import type { ImageUploadResult } from '../types/index.js';

/**
 * Compresse et upload une image vers Cloudinary
 */
export const uploadImage = async (
  filePath: string,
  folder: string = 'lome-food'
): Promise<ImageUploadResult> => {
  try {
    // Compression de l'image avec Sharp
    const compressedImageBuffer = await sharp(filePath)
      .resize(1200, 1200, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .jpeg({ quality: 80 })
      .toBuffer();

    // Upload vers Cloudinary depuis le buffer
    const result = await new Promise<any>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto:good' },
            { fetch_format: 'auto' },
          ],
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      uploadStream.end(compressedImageBuffer);
    });

    // Supprimer le fichier temporaire
    await fs.unlink(filePath).catch(() => {});

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    // Supprimer le fichier temporaire en cas d'erreur
    await fs.unlink(filePath).catch(() => {});
    throw error;
  }
};

/**
 * Supprime une image de Cloudinary
 */
export const deleteImage = async (publicId: string): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Erreur lors de la suppression de l\'image:', error);
    throw error;
  }
};

/**
 * Upload multiple images
 */
export const uploadMultipleImages = async (
  filePaths: string[],
  folder: string = 'lome-food'
): Promise<ImageUploadResult[]> => {
  const uploadPromises = filePaths.map((path) => uploadImage(path, folder));
  return Promise.all(uploadPromises);
};
