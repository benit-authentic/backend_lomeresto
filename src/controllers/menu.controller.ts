import type { Response, NextFunction } from 'express';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import type { AuthRequest } from '../types/index.js';
import { uploadImage, deleteImage } from '../services/imageService.js';
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '../utils/constants.js';
import { emitMenuItemUpdate } from '../config/socket.js';

/**
 * Récupérer tous les items du menu (avec filtres)
 */
export const getMenuItems = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, search, featured, isAvailable, restaurant } = req.query;

    const filter: any = {};

    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';
    if (restaurant) filter.restaurant = restaurant;

    // Recherche textuelle
    if (search) {
      filter.$text = { $search: search as string };
    }

    const menuItems = await MenuItem.find(filter)
      .populate('restaurant', 'name logo')
      .sort({ featured: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: { menuItems },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer un item spécifique
 */
export const getMenuItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate(
      'restaurant',
      'name logo phone whatsappNumber'
    );

    if (!menuItem) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: { menuItem },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Créer un nouvel item
 */
export const createMenuItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      name,
      description,
      price,
      category,
      isPack,
      packItems,
      preparationTime,
      tags,
      featured,
      restaurant,
    } = req.body;

    // Vérifier qu'une image est fournie
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Une image est requise',
      });
      return;
    }

    // Upload de l'image
    const imageResult = await uploadImage(req.file.path, 'lome-food/menu');

    // Créer l'item
    const menuItem = await MenuItem.create({
      name,
      description,
      price,
      category,
      imageUrl: imageResult.url,
      imagePublicId: imageResult.publicId,
      isPack: isPack || false,
      packItems: packItems || [],
      preparationTime: preparationTime || 30,
      tags: tags || [],
      featured: featured || false,
      restaurant: restaurant || req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: SUCCESS_MESSAGES.MENU_ITEM_CREATED,
      data: { menuItem },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mettre à jour un item
 */
export const updateMenuItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    // Si nouvelle image
    if (req.file) {
      // Supprimer l'ancienne image
      await deleteImage(menuItem.imagePublicId);

      // Upload nouvelle image
      const imageResult = await uploadImage(req.file.path, 'lome-food/menu');
      req.body.imageUrl = imageResult.url;
      req.body.imagePublicId = imageResult.publicId;
    }

    // Mettre à jour
    menuItem = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: SUCCESS_MESSAGES.MENU_ITEM_UPDATED,
      data: { menuItem },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Supprimer un item
 */
export const deleteMenuItem = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);

    if (!menuItem) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    // Supprimer l'image de Cloudinary
    await deleteImage(menuItem.imagePublicId);

    // Supprimer l'item
    await menuItem.deleteOne();

    res.status(200).json({
      success: true,
      message: SUCCESS_MESSAGES.MENU_ITEM_DELETED,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Basculer la disponibilité d'un item
 */
export const toggleAvailability = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const menuItem = await MenuItem.findById(req.params.id).populate('restaurant');

    if (!menuItem) {
      res.status(404).json({
        success: false,
        message: ERROR_MESSAGES.NOT_FOUND,
      });
      return;
    }

    menuItem.isAvailable = !menuItem.isAvailable;
    await menuItem.save();

    // 🔔 Émettre la notification Socket.io de changement de disponibilité
    // Envoie vers: propriétaire du restaurant + tous les clients abonnés
    try {
      const restaurant = menuItem.restaurant as any;
      emitMenuItemUpdate(
        restaurant.owner.toString(),
        {
          menuItemId: menuItem._id.toString(),
          name: menuItem.name,
          isAvailable: menuItem.isAvailable,
        }
      );
      console.log(`📡 Notification changement disponibilité envoyée (${menuItem.name}: ${menuItem.isAvailable ? 'disponible' : 'indisponible'})`);
    } catch (error) {
      console.error('❌ Erreur lors de l\'émission de la notification de menu:', error);
    }

    res.status(200).json({
      success: true,
      message: `Article ${menuItem.isAvailable ? 'disponible' : 'indisponible'}`,
      data: { menuItem },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Récupérer les items en vedette (featured)
 */
export const getFeaturedItems = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const menuItems = await MenuItem.find({
      featured: true,
      isAvailable: true,
    })
      .populate('restaurant', 'name logo')
      .limit(10)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: menuItems.length,
      data: { menuItems },
    });
  } catch (error) {
    next(error);
  }
};
