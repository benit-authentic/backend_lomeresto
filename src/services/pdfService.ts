import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import type { IOrder } from '../types/index.js';

/**
 * Génère un bon de commande PDF pour le livreur
 */
export const generateOrderPDF = async (order: any): Promise<Buffer> => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      // Collecter les chunks du PDF
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .fontSize(20)
        .font('Helvetica-Bold')
        .text('LOMÉ FOOD EXPRESS', { align: 'center' })
        .moveDown();

      doc
        .fontSize(16)
        .text('BON DE COMMANDE', { align: 'center' })
        .moveDown();

      // Informations de commande
      doc
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(`Commande N°: ${order.orderNumber}`)
        .font('Helvetica')
        .text(`Date: ${new Date(order.createdAt).toLocaleString('fr-FR')}`)
        .text(`Statut: ${getStatusLabel(order.status)}`)
        .moveDown();

      // Ligne de séparation
      doc
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke()
        .moveDown();

      // Informations client
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('INFORMATIONS CLIENT')
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text(`Nom: ${order.customer.name}`)
        .text(`Téléphone: ${order.customer.phone}`)
        .moveDown();

      // Adresse de livraison
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('ADRESSE DE LIVRAISON')
        .moveDown(0.5);

      doc
        .fontSize(11)
        .font('Helvetica')
        .text(`Zone: ${order.deliveryAddress.zone}`)
        .text(`Point de repère: ${order.deliveryAddress.landmark}`)
        .text(
          `GPS: ${order.deliveryAddress.gpsCoordinates.latitude}, ${order.deliveryAddress.gpsCoordinates.longitude}`
        )
        .moveDown();

      // Ligne de séparation
      doc
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke()
        .moveDown();

      // Détails de la commande
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .text('DÉTAILS DE LA COMMANDE')
        .moveDown();

      // En-têtes du tableau
      const tableTop = doc.y;
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Article', 50, tableTop)
        .text('Qté', 350, tableTop)
        .text('Prix Unit.', 400, tableTop)
        .text('Total', 480, tableTop, { align: 'right' });

      doc.moveDown(0.5);

      // Articles
      doc.font('Helvetica');
      order.items.forEach((item: any) => {
        const y = doc.y;
        doc
          .text(item.name, 50, y, { width: 280 })
          .text(item.quantity.toString(), 350, y)
          .text(`${item.price} F`, 400, y)
          .text(`${item.quantity * item.price} F`, 480, y, { align: 'right' });
        doc.moveDown(0.8);
      });

      // Ligne de séparation
      doc
        .moveTo(50, doc.y)
        .lineTo(550, doc.y)
        .stroke()
        .moveDown(0.5);

      // Totaux
      const subtotal = order.totalAmount - order.deliveryFee;
      doc
        .fontSize(11)
        .font('Helvetica')
        .text('Sous-total:', 350, doc.y)
        .text(`${subtotal} F`, 480, doc.y, { align: 'right' })
        .moveDown(0.5);

      doc
        .text('Livraison:', 350, doc.y)
        .text(`${order.deliveryFee} F`, 480, doc.y, { align: 'right' })
        .moveDown(0.5);

      doc
        .fontSize(13)
        .font('Helvetica-Bold')
        .text('TOTAL:', 350, doc.y)
        .text(`${order.totalAmount} F`, 480, doc.y, { align: 'right' })
        .moveDown();

      // Méthode de paiement
      doc
        .fontSize(11)
        .font('Helvetica')
        .text(
          `Méthode de paiement: ${order.paymentMethod === 'cash' ? 'Espèces' : 'Mobile Money'}`
        )
        .moveDown();

      // Notes
      if (order.notes) {
        doc
          .fontSize(12)
          .font('Helvetica-Bold')
          .text('NOTES:')
          .font('Helvetica')
          .fontSize(10)
          .text(order.notes)
          .moveDown();
      }

      // Footer
      doc
        .moveDown(2)
        .fontSize(9)
        .font('Helvetica')
        .text('Merci pour votre commande !', { align: 'center' })
        .text('Lomé Food Express - Livraison rapide à Lomé', { align: 'center' });

      // Finaliser le PDF
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Convertit le statut en label français
 */
const getStatusLabel = (status: string): string => {
  const labels: { [key: string]: string } = {
    pending: 'En attente',
    accepted: 'Acceptée',
    preparing: 'En préparation',
    delivering: 'En livraison',
    delivered: 'Livrée',
    cancelled: 'Annulée',
  };
  return labels[status] || status;
};
