import { IMAGE_PATHS } from '../utils/imageHelper.js';

export const SEED_CATEGORIES = [
  {
    id: 'fresh-fish',
    slug: 'fresh-fish',
    name: 'Fresh Fish',
    description: 'Daily coastal catch cleaned, scaled, and cut to your curry or fry preference.',
    image: IMAGE_PATHS.categories['fresh-fish'],
    sortOrder: 1,
  },
  {
    id: 'premium-fish',
    slug: 'premium-fish',
    name: 'Premium Fish',
    description: 'Whole Silver Pomfret, King Surmai steaks, and Rawas fillets for special meals.',
    image: IMAGE_PATHS.categories['premium-fish'],
    sortOrder: 2,
  },
  {
    id: 'prawns',
    slug: 'prawns',
    name: 'Prawns',
    description: 'Sweet coastal, white, and tiger prawns — shell-on or deveined and cleaned.',
    image: IMAGE_PATHS.categories.prawns,
    sortOrder: 3,
  },
  {
    id: 'crabs',
    slug: 'crabs',
    name: 'Crabs',
    description: 'Meaty mud crabs and blue swimmer crabs ideal for rich coastal masalas.',
    image: IMAGE_PATHS.categories.crabs,
    sortOrder: 4,
  },
  {
    id: 'shellfish',
    slug: 'shellfish',
    name: 'Shellfish',
    description: 'Cleaned squid rings, mussels, clams, and tender coastal shellfish.',
    image: IMAGE_PATHS.categories.shellfish,
    sortOrder: 5,
  },
  {
    id: 'combos',
    slug: 'combos',
    name: 'Seafood Combos',
    description: 'Curated household packs combining fish, prawns, and fry favourites.',
    image: IMAGE_PATHS.categories.combos,
    sortOrder: 6,
  },
];
