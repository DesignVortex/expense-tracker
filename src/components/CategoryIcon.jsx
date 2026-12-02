import React from 'react';
import {
  Milk,
  ShoppingBasket,
  Leaf,
  Flame,
  Zap,
  Bus,
  Heart,
  LayoutGrid,
} from 'lucide-react';
import { resolveCategory } from '../lib/categories';

const ICON_COMPONENTS = {
  Milk,
  ShoppingBasket,
  Leaf,
  Flame,
  Zap,
  Bus,
  Heart,
  LayoutGrid,
};

export const CategoryIcon = ({
  category,
  size = 18,
  color,
  strokeWidth = 2,
}) => {
  const resolved = typeof category === 'string' ? resolveCategory(category) : category;
  const IconComp = ICON_COMPONENTS[resolved?.icon] || LayoutGrid;
  return (
    <IconComp
      size={size}
      color={color || resolved?.iconFg || '#4A4C66'}
      strokeWidth={strokeWidth}
      aria-hidden="true"
    />
  );
};
