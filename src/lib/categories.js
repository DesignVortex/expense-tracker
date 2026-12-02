export const CATEGORIES = [
  {
    id: 'milk_dairy',
    name: 'Milk & Dairy',
    shortName: 'Milk',
    icon: 'Milk',
    iconBg: '#E3E7FF',
    iconFg: '#3A4EFB',
    chartColor: '#3A4EFB',
  },
  {
    id: 'groceries',
    name: 'Groceries',
    shortName: 'Groceries',
    icon: 'ShoppingBasket',
    iconBg: '#F1FFB0',
    iconFg: '#586400',
    chartColor: '#252943',
  },
  {
    id: 'vegetables',
    name: 'Vegetables',
    shortName: 'Veggies',
    icon: 'Leaf',
    iconBg: '#E5F2DC',
    iconFg: '#3F7A22',
    chartColor: '#6BAA4A',
  },
  {
    id: 'gas',
    name: 'Gas',
    shortName: 'Gas',
    icon: 'Flame',
    iconBg: '#FBE1EA',
    iconFg: '#C2305F',
    chartColor: '#D63A6E',
  },
  {
    id: 'electricity',
    name: 'Electricity',
    shortName: 'Power',
    icon: 'Zap',
    iconBg: '#DDF0FF',
    iconFg: '#1A78C2',
    chartColor: '#33A4FA',
  },
  {
    id: 'transport',
    name: 'Transport',
    shortName: 'Transport',
    icon: 'Bus',
    iconBg: '#ECECF2',
    iconFg: '#4A4C66',
    chartColor: '#9A9CB4',
  },
  {
    id: 'health',
    name: 'Health',
    shortName: 'Health',
    icon: 'Heart',
    iconBg: '#FDE6E1',
    iconFg: '#B23A1E',
    chartColor: '#E05A3C',
  },
  {
    id: 'other',
    name: 'Other',
    shortName: 'Other',
    icon: 'LayoutGrid',
    iconBg: '#ECECF2',
    iconFg: '#4A4C66',
    chartColor: '#7B7E9A',
  },
];

// Backward-compatible legacy category map for older database entries
const LEGACY_MAP = {
  household_essentials: 'groceries',
  'Household Essentials': 'groceries',
  'Groceries / Kirana': 'groceries',
  vegetables_fruits: 'vegetables',
  'Vegetables & Fruits': 'vegetables',
  'Milk & Dairy': 'milk_dairy',
  lpg_gas: 'gas',
  'Cooking Gas (LPG)': 'gas',
  gas_bill: 'gas',
  'Gas Bill': 'gas',
  utilities: 'electricity',
  'Utilities & Bills': 'electricity',
  'Electricity Bill': 'electricity',
  water_supply: 'other',
  water_bill: 'other',
  household_supplies: 'groceries',
  internet: 'electricity',
  mobile: 'electricity',
  dth: 'electricity',
  fuel: 'transport',
  public_transport: 'transport',
  cab_auto: 'transport',
  vehicle_emi: 'transport',
  vehicle_maintenance: 'transport',
  tolls_parking: 'transport',
  Transport: 'transport',
  food: 'groceries',
  'Food & Dining': 'groceries',
  restaurant: 'groceries',
  street_food: 'groceries',
  online_food: 'groceries',
  snacks_tea: 'groceries',
  family_personal: 'other',
  'Family & Personal': 'other',
  'Health & Medical': 'health',
  doctor: 'health',
  medicines: 'health',
  insurance: 'health',
  tests: 'health',
  elder_care: 'health',
  education: 'other',
  housing: 'other',
  finance: 'other',
  religious_social: 'other',
  misc: 'other',
  others: 'other',
  Others: 'other',
};

export const resolveCategory = (rawCategory) => {
  if (!rawCategory) return CATEGORIES[CATEGORIES.length - 1];
  const normalized = String(rawCategory).trim();
  const direct = CATEGORIES.find(
    (c) =>
      c.id === normalized ||
      c.name.toLowerCase() === normalized.toLowerCase()
  );
  if (direct) return direct;

  const mappedId = LEGACY_MAP[normalized] || LEGACY_MAP[normalized.toLowerCase()];
  if (mappedId) {
    return CATEGORIES.find((c) => c.id === mappedId) || CATEGORIES[CATEGORIES.length - 1];
  }
  return CATEGORIES[CATEGORIES.length - 1];
};

// Preserve named export for any existing imports
export const categoryData = {
  currency: 'INR',
  iconLibrary: 'lucide-react',
  categories: CATEGORIES,
};
