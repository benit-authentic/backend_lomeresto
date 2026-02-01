# 🏆 Système de Fidélité - CHEF T

## 📊 Concept : Double Compteur de Points

Chaque client possède **deux compteurs de points** pour éviter la frustration lors des récompenses :

### 1️⃣ Points Totaux (`loyaltyPoints`)
- ✅ **Jamais réinitialisés**
- Accumulation à vie depuis l'inscription
- Visible pour le client → motivation psychologique
- Montre la fidélité globale du client

### 2️⃣ Points Saison (`seasonPoints`)
- 🔄 **Réinitialisables par le restaurant**
- Utilisés pour le classement actuel
- Reset après avoir récompensé les meilleurs
- Permet d'organiser des "concours" réguliers

---

## 💰 Calcul des Points

**Règle** : **1 point = 5 000 FCFA** de commande

| Montant commande | Points gagnés | Ajoutés à |
|------------------|---------------|-----------|
| 5 000 FCFA | 1 point | `loyaltyPoints` + `seasonPoints` |
| 10 000 FCFA | 2 points | `loyaltyPoints` + `seasonPoints` |
| 15 000 FCFA | 3 points | `loyaltyPoints` + `seasonPoints` |
| 22 500 FCFA | 4 points | `loyaltyPoints` + `seasonPoints` |

**À chaque commande, les deux compteurs augmentent simultanément.**

---

## 🎮 Workflow Restaurant

### Étape 1 : Consulter le classement
```
GET /api/admin/top-clients?limit=5
```

**Affichage dans le dashboard** :
```
TOP 5 CLIENTS - SAISON ACTUELLE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🥇 Amavi Koffi      42 pts (Total: 250)
🥈 Esinam Agbodjan  38 pts (Total: 180)
🥉 Kokou Mensah     35 pts (Total: 420)
4️⃣ Abla Sessou      28 pts (Total: 95)
5️⃣ Yao Kumako       22 pts (Total: 140)

[Voir classement complet] [🔄 Réinitialiser saison]
```

### Étape 2 : Récompenser les meilleurs
Le restaurant contacte et récompense les 3-5 meilleurs clients (cadeaux, remises, plats gratuits, etc.)

### Étape 3 : Réinitialiser la saison
```
POST /api/admin/reset-season
```

**Résultat** :
- `seasonPoints` → 0 pour tous les clients
- `loyaltyPoints` → **Inchangés** (toujours là !)
- Nouvelle compétition commence

---

## 👤 Affichage Client

### Dans le profil utilisateur
```json
{
  "name": "Amavi Koffi",
  "loyaltyPoints": 250,    // Points totaux à vie
  "seasonPoints": 42       // Points de la saison actuelle
}
```

### Interface frontend suggérée
```
🏆 Vos points de fidélité
━━━━━━━━━━━━━━━━━━━━━━━
💎 Total à vie     : 250 points
🎯 Saison actuelle : 42 points
━━━━━━━━━━━━━━━━━━━━━━━
📈 1 point = 5 000 FCFA
```

---

## 🔧 Endpoints Disponibles

### Pour les clients
- `GET /api/users/profile` - Voir ses points (total + saison)
- `GET /api/users/loyalty-points` - Détails des points

### Pour le restaurant
- `GET /api/admin/top-clients?limit=5` - Top 5 clients par `seasonPoints`
- `GET /api/admin/leaderboard` - Classement complet
- `POST /api/admin/reset-season` - Réinitialiser les points de saison

---

## ✅ Avantages du Système

| Aspect | Bénéfice |
|--------|----------|
| **Clients** | Gardent progression à vie → pas de frustration |
| **Restaurant** | Peut organiser saisons régulières (mensuel, trimestriel) |
| **Motivation** | Clients voient total grandir + compétition active |
| **Flexibilité** | Reset quand il veut sans frustrer personne |
| **Engagement** | Double objectif : accumulation + classement |

---

## 💳 Paiement

**Uniquement paiement en cash** (à la livraison)
- Pas de paiement mobile money
- Livraison contre remboursement
- Simplicité pour le client et le livreur

---

## 📝 Exemples Concrets

### Scénario 1 : Premier mois
1. Client commande pour 25 000 FCFA → **5 points**
   - `loyaltyPoints`: 5
   - `seasonPoints`: 5
2. Plus tard, commande 30 000 FCFA → **6 points**
   - `loyaltyPoints`: 11
   - `seasonPoints`: 11

### Scénario 2 : Après récompense
1. Client était 1er avec 42 points de saison
2. Restaurant le récompense et reset la saison
3. Après reset :
   - `loyaltyPoints`: 250 (inchangé !)
   - `seasonPoints`: 0 (remis à zéro)
4. Le client recommence à accumuler des points saison

---

## 🎯 Recommandations Fréquence

| Période | Type de business |
|---------|------------------|
| **Mensuel** | Restaurant très actif (beaucoup de commandes/jour) |
| **Trimestriel** | Restaurant moyen (permet accumulation significative) |
| **Semestriel** | Restaurant début (laisse temps pour fidéliser) |

**Le restaurant CHEF T est libre de choisir sa fréquence !**

---

**Date de mise en place** : 30 janvier 2026  
**Version** : 1.0.0
