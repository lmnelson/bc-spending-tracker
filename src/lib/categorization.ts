// Automatic categorization for P-Card merchants and contracts

export type MerchantCategory =
  | 'Food & Dining'
  | 'Transportation'
  | 'Travel & Lodging'
  | 'Office Supplies'
  | 'Technology'
  | 'Fuel & Gas'
  | 'Telecommunications'
  | 'Professional Services'
  | 'Retail'
  | 'Government Fees'
  | 'Shipping & Courier'
  | 'Utilities'
  | 'Health & Safety'
  | 'Training & Education'
  | 'Other';

interface CategoryPattern {
  category: MerchantCategory;
  patterns: RegExp[];
}

const MERCHANT_PATTERNS: CategoryPattern[] = [
  {
    category: 'Food & Dining',
    patterns: [
      /tim horton/i,
      /mcdonald/i,
      /starbucks/i,
      /subway/i,
      /wendy/i,
      /a\s*&\s*w/i,
      /pizza/i,
      /restaurant/i,
      /cafe/i,
      /coffee/i,
      /doordash/i,
      /uber\s*eats/i,
      /skip\s*the\s*dishes/i,
      /catering/i,
      /bakery/i,
      /deli/i,
      /food/i,
      /dining/i,
      /burger/i,
      /sushi/i,
      /thai/i,
      /chinese/i,
      /indian/i,
      /boston\s*pizza/i,
      /white\s*spot/i,
      /cactus\s*club/i,
      /earls/i,
      /milestones/i,
      /joey/i,
      /triple\s*o/i,
    ],
  },
  {
    category: 'Transportation',
    patterns: [
      /taxi/i,
      /cab\s/i,
      /\bcab$/i,
      /uber(?!\s*eats)/i,
      /lyft/i,
      /transit/i,
      /translink/i,
      /bc\s*ferries/i,
      /ferry/i,
      /parking/i,
      /impark/i,
      /easypark/i,
      /car\s*rental/i,
      /hertz/i,
      /avis/i,
      /budget\s*car/i,
      /enterprise/i,
      /national\s*car/i,
    ],
  },
  {
    category: 'Travel & Lodging',
    patterns: [
      /air\s*can/i,
      /westjet/i,
      /airline/i,
      /hotel/i,
      /motel/i,
      /marriott/i,
      /hilton/i,
      /best\s*western/i,
      /holiday\s*inn/i,
      /comfort\s*inn/i,
      /days\s*inn/i,
      /ramada/i,
      /sandman/i,
      /coast\s*hotel/i,
      /fairmont/i,
      /hyatt/i,
      /sheraton/i,
      /airbnb/i,
      /expedia/i,
      /booking\.com/i,
      /travelodge/i,
      /super\s*8/i,
    ],
  },
  {
    category: 'Office Supplies',
    patterns: [
      /staples/i,
      /office\s*depot/i,
      /grand\s*&\s*toy/i,
      /monks/i,
      /office\s*supply/i,
      /stationery/i,
      /paper/i,
    ],
  },
  {
    category: 'Technology',
    patterns: [
      /apple/i,
      /microsoft/i,
      /amazon\s*web/i,
      /aws/i,
      /google\s*cloud/i,
      /adobe/i,
      /zoom/i,
      /software/i,
      /computer/i,
      /best\s*buy/i,
      /dell/i,
      /lenovo/i,
      /hp\s/i,
      /tech/i,
      /electronic/i,
      /memory\s*express/i,
      /canada\s*computer/i,
    ],
  },
  {
    category: 'Fuel & Gas',
    patterns: [
      /petro/i,
      /shell/i,
      /esso/i,
      /chevron/i,
      /husky/i,
      /gas\s*bar/i,
      /fuel/i,
      /7-eleven/i,
      /co-op\s*gas/i,
      /domo/i,
      /mobil/i,
    ],
  },
  {
    category: 'Telecommunications',
    patterns: [
      /telus/i,
      /rogers/i,
      /bell\s/i,
      /shaw/i,
      /fido/i,
      /koodo/i,
      /freedom\s*mobile/i,
      /virgin\s*mobile/i,
      /phone/i,
      /wireless/i,
      /cellular/i,
    ],
  },
  {
    category: 'Shipping & Courier',
    patterns: [
      /fedex/i,
      /ups\s/i,
      /purolator/i,
      /canada\s*post/i,
      /dhl/i,
      /courier/i,
      /shipping/i,
      /loomis/i,
    ],
  },
  {
    category: 'Professional Services',
    patterns: [
      /consulting/i,
      /legal/i,
      /law\s*firm/i,
      /accounting/i,
      /audit/i,
      /engineering/i,
      /architect/i,
      /surveyor/i,
    ],
  },
  {
    category: 'Retail',
    patterns: [
      /walmart/i,
      /costco/i,
      /canadian\s*tire/i,
      /home\s*depot/i,
      /lowes/i,
      /rona/i,
      /ikea/i,
      /amazon(?!\s*web)/i,
      /london\s*drugs/i,
      /shoppers/i,
      /save-on/i,
      /safeway/i,
      /superstore/i,
      /thrifty/i,
    ],
  },
  {
    category: 'Government Fees',
    patterns: [
      /icbc/i,
      /gov\.bc/i,
      /government/i,
      /ministry/i,
      /municipal/i,
      /city\s*of/i,
      /permit/i,
      /license/i,
      /registration/i,
    ],
  },
  {
    category: 'Health & Safety',
    patterns: [
      /first\s*aid/i,
      /safety/i,
      /medical/i,
      /pharmacy/i,
      /health/i,
      /ppe/i,
      /workwear/i,
      /mark'?s/i,
    ],
  },
  {
    category: 'Training & Education',
    patterns: [
      /training/i,
      /course/i,
      /seminar/i,
      /conference/i,
      /workshop/i,
      /education/i,
      /university/i,
      /college/i,
      /academy/i,
    ],
  },
  {
    category: 'Utilities',
    patterns: [
      /bc\s*hydro/i,
      /hydro/i,
      /fortis/i,
      /terasen/i,
      /water/i,
      /electric/i,
      /power/i,
    ],
  },
];

export function categorizeMerchant(merchantName: string): MerchantCategory {
  const name = merchantName.toLowerCase();

  for (const { category, patterns } of MERCHANT_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(name)) {
        return category;
      }
    }
  }

  return 'Other';
}

// Category colors for UI
export const CATEGORY_COLORS: Record<MerchantCategory, string> = {
  'Food & Dining': '#f97316',      // orange
  'Transportation': '#3b82f6',      // blue
  'Travel & Lodging': '#8b5cf6',    // purple
  'Office Supplies': '#6b7280',     // gray
  'Technology': '#06b6d4',          // cyan
  'Fuel & Gas': '#eab308',          // yellow
  'Telecommunications': '#14b8a6',  // teal
  'Professional Services': '#64748b', // slate
  'Retail': '#ec4899',              // pink
  'Government Fees': '#059669',     // emerald
  'Shipping & Courier': '#a855f7',  // violet
  'Utilities': '#0ea5e9',           // sky
  'Health & Safety': '#ef4444',     // red
  'Training & Education': '#22c55e', // green
  'Other': '#9ca3af',               // gray
};

// Contract categorization based on title keywords
export type ContractCategory =
  | 'Construction & Infrastructure'
  | 'IT & Technology'
  | 'Professional Services'
  | 'Environmental'
  | 'Healthcare'
  | 'Transportation'
  | 'Supplies & Equipment'
  | 'Facilities & Maintenance'
  | 'Communications & Marketing'
  | 'Research & Studies'
  | 'Training & Education'
  | 'Legal & Financial'
  | 'Emergency Services'
  | 'Other';

const CONTRACT_PATTERNS: { category: ContractCategory; patterns: RegExp[] }[] = [
  {
    category: 'Construction & Infrastructure',
    patterns: [
      /construct/i,
      /building/i,
      /bridge/i,
      /road/i,
      /highway/i,
      /paving/i,
      /excavat/i,
      /demolit/i,
      /renovation/i,
      /infrastructure/i,
    ],
  },
  {
    category: 'IT & Technology',
    patterns: [
      /software/i,
      /hardware/i,
      /computer/i,
      /network/i,
      /database/i,
      /cloud/i,
      /cyber/i,
      /digital/i,
      /system\s*integrat/i,
      /it\s*services/i,
      /application/i,
    ],
  },
  {
    category: 'Environmental',
    patterns: [
      /environment/i,
      /wildlife/i,
      /habitat/i,
      /ecosystem/i,
      /pollution/i,
      /remediat/i,
      /climate/i,
      /emission/i,
      /sustainab/i,
      /conservat/i,
      /forestry/i,
      /wildfire/i,
    ],
  },
  {
    category: 'Healthcare',
    patterns: [
      /health/i,
      /medical/i,
      /hospital/i,
      /clinic/i,
      /pharma/i,
      /nursing/i,
      /mental\s*health/i,
      /addiction/i,
    ],
  },
  {
    category: 'Professional Services',
    patterns: [
      /consult/i,
      /advisory/i,
      /professional\s*service/i,
      /management\s*service/i,
      /project\s*manage/i,
    ],
  },
  {
    category: 'Transportation',
    patterns: [
      /transport/i,
      /vehicle/i,
      /fleet/i,
      /aviation/i,
      /marine/i,
      /ferry/i,
      /transit/i,
    ],
  },
  {
    category: 'Supplies & Equipment',
    patterns: [
      /supply/i,
      /equipment/i,
      /material/i,
      /provision/i,
      /procurement/i,
      /furniture/i,
    ],
  },
  {
    category: 'Facilities & Maintenance',
    patterns: [
      /maintenance/i,
      /janitorial/i,
      /cleaning/i,
      /hvac/i,
      /security\s*service/i,
      /facility/i,
      /property\s*manage/i,
    ],
  },
  {
    category: 'Communications & Marketing',
    patterns: [
      /marketing/i,
      /advertising/i,
      /communications/i,
      /public\s*relations/i,
      /media/i,
      /creative/i,
      /design\s*service/i,
    ],
  },
  {
    category: 'Research & Studies',
    patterns: [
      /research/i,
      /study/i,
      /survey/i,
      /analysis/i,
      /assessment/i,
      /evaluation/i,
      /review/i,
    ],
  },
  {
    category: 'Training & Education',
    patterns: [
      /training/i,
      /education/i,
      /learning/i,
      /workshop/i,
      /curriculum/i,
    ],
  },
  {
    category: 'Legal & Financial',
    patterns: [
      /legal/i,
      /law\s/i,
      /audit/i,
      /accounting/i,
      /financial/i,
      /tax\s/i,
      /insurance/i,
    ],
  },
  {
    category: 'Emergency Services',
    patterns: [
      /emergency/i,
      /disaster/i,
      /rescue/i,
      /fire\s/i,
      /ambulance/i,
      /first\s*respond/i,
    ],
  },
];

export function categorizeContract(title: string): ContractCategory {
  for (const { category, patterns } of CONTRACT_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern.test(title)) {
        return category;
      }
    }
  }
  return 'Other';
}
