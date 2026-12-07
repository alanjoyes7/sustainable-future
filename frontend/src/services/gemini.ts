export type WasteInput = string | { data: string; mimeType: string };

export interface WasteClassification {
  category: "Recyclable" | "Organic" | "Hazardous" | "Non-Recyclable" | "Unknown";
  item: string;
  ecoScore: number;
  co2Savings: string;
  guidance: string;
  insight: string;
  materials: string[];
  binColor: string;
  contaminationTips?: string[];
  rewardBadge?: string;
  impactFact?: string;
  offlineMode?: boolean;
}

const offlineRules: Array<{ keywords: string[]; result: Omit<WasteClassification, 'offlineMode'> }> = [
  {
    keywords: ['plastic bottle', 'water bottle', 'pet bottle', 'soda bottle', 'bottle'],
    result: {
      category: 'Recyclable',
      item: 'Plastic Bottle',
      ecoScore: 86,
      co2Savings: '0.42kg',
      guidance: 'Empty the bottle, give it a quick rinse, squash it if possible, and place it in the Blue recycling bin.',
      insight: 'Clear PET bottles are among the easiest household plastics to recycle when kept clean.',
      materials: ['PET plastic'],
      binColor: 'Blue',
      contaminationTips: ['Rinse out sugary drinks', 'Keep it dry before disposal', 'Check if the cap should stay on locally'],
      rewardBadge: 'Plastic Saver',
      impactFact: 'Recycling one bottle can save enough energy to power a light bulb for hours.'
    }
  },
  {
    keywords: ['banana peel', 'food waste', 'leftovers', 'fruit peel', 'vegetable scrap', 'organic'],
    result: {
      category: 'Organic',
      item: 'Food Scraps',
      ecoScore: 91,
      co2Savings: '0.31kg',
      guidance: 'Collect the scraps separately and place them in the Green organic bin or compost unit.',
      insight: 'Organic waste becomes a resource again when composted instead of landfilled.',
      materials: ['biodegradable matter'],
      binColor: 'Green',
      contaminationTips: ['Keep plastic wrappers out', 'Drain excess liquid', 'Use a compostable liner if available'],
      rewardBadge: 'Compost Champion',
      impactFact: 'Composting food waste reduces methane emissions from landfills.'
    }
  },
  {
    keywords: ['battery', 'cell', 'power bank'],
    result: {
      category: 'Hazardous',
      item: 'Battery',
      ecoScore: 72,
      co2Savings: '0.18kg',
      guidance: 'Do not place this in general trash. Tape the terminals if possible and take it to a Red hazardous-waste collection point.',
      insight: 'Batteries contain metals that can leak into soil and water if dumped carelessly.',
      materials: ['lithium', 'metal', 'chemical electrolyte'],
      binColor: 'Red',
      contaminationTips: ['Keep away from heat', 'Do not crush or puncture', 'Store separately from paper or metal scraps'],
      rewardBadge: 'Hazard Handler',
      impactFact: 'Proper battery recycling recovers valuable metals and prevents toxic leakage.'
    }
  },
  {
    keywords: ['paper', 'newspaper', 'notebook', 'cardboard', 'carton'],
    result: {
      category: 'Recyclable',
      item: 'Paper / Cardboard',
      ecoScore: 82,
      co2Savings: '0.27kg',
      guidance: 'Fold or flatten the paper item, keep it dry, and place it in the Blue recycling bin.',
      insight: 'Dry paper fibers can be recycled multiple times before they wear out.',
      materials: ['paper fiber'],
      binColor: 'Blue',
      contaminationTips: ['Avoid greasy pizza-box sections', 'Remove plastic tape where possible', 'Keep it dry'],
      rewardBadge: 'Paper Protector',
      impactFact: 'Recycling paper cuts water and energy use compared with making fresh paper pulp.'
    }
  },
  {
    keywords: ['can', 'aluminium', 'tin', 'metal can'],
    result: {
      category: 'Recyclable',
      item: 'Metal Can',
      ecoScore: 88,
      co2Savings: '0.38kg',
      guidance: 'Rinse the can, crush lightly if safe, and place it in the Blue recycling bin.',
      insight: 'Aluminum can be recycled repeatedly with very little quality loss.',
      materials: ['aluminum', 'metal'],
      binColor: 'Blue',
      contaminationTips: ['Rinse food residue', 'Avoid sharp edges while crushing', 'Keep separate from hazardous waste'],
      rewardBadge: 'Metal Loop Hero',
      impactFact: 'Recycling aluminum saves up to 95% of the energy needed to make new metal.'
    }
  },
  {
    keywords: ['chip packet', 'wrapper', 'multi-layer packet', 'snack packet'],
    result: {
      category: 'Non-Recyclable',
      item: 'Multi-layer Wrapper',
      ecoScore: 34,
      co2Savings: '0.05kg',
      guidance: 'This usually goes into the Black residual-waste bin unless your city has special plastic collection.',
      insight: 'Multi-layer packaging is difficult to recycle because the materials are fused together.',
      materials: ['mixed plastic film', 'foil'],
      binColor: 'Black',
      contaminationTips: ['Empty crumbs before disposal', 'Do not mix with paper recycling', 'Check for store take-back programs'],
      rewardBadge: 'Waste Watcher',
      impactFact: 'Choosing refill packs or reusable containers can reduce this kind of waste significantly.'
    }
  }
];

function getUnknownOfflineResult(reason?: string): WasteClassification {
  return {
    category: 'Unknown',
    item: 'Unverified Waste Item',
    ecoScore: 40,
    co2Savings: '0.08kg',
    guidance: `Use the text box to describe the item for a stronger offline match, or retry when AI is available.${reason ? ` Reason: ${reason}.` : ''}`,
    insight: 'Even without live AI, separating wet, dry, and hazardous waste is a strong first step.',
    materials: ['mixed material'],
    binColor: 'Check locally',
    contaminationTips: ['Keep hazardous items separate', 'Remove visible food residue', 'When unsure, avoid contaminating the recycling bin'],
    rewardBadge: 'Eco Explorer',
    impactFact: 'Careful sorting prevents one incorrect item from contaminating an entire batch.',
    offlineMode: true,
  };
}

function classifyWasteOffline(input: string | { data: string; mimeType: string }, reason?: string): WasteClassification {
  if (typeof input !== 'string') {
    return getUnknownOfflineResult(reason);
  }

  const normalized = input.toLowerCase().trim();
  const matchedRule = offlineRules.find((rule) => rule.keywords.some((keyword) => normalized.includes(keyword)));

  if (!matchedRule) {
    return getUnknownOfflineResult(reason);
  }

  return {
    ...matchedRule.result,
    guidance: `${matchedRule.result.guidance}${reason ? ` Offline smart mode stepped in because ${reason}.` : ' Offline smart mode used cached disposal rules.'}`,
    offlineMode: true,
  };
}

export async function classifyWaste(input: WasteInput): Promise<WasteClassification> {
  if (import.meta.env.VITE_ENABLE_REMOTE_CLASSIFICATION !== 'true') {
    return classifyWasteOffline(input);
  }

  try {
    const response = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ input }),
    });
    if (!response.ok) throw new Error('Classification unavailable');
    return await response.json() as WasteClassification;
  } catch {
    return classifyWasteOffline(input, 'the AI service is temporarily unavailable');
  }
}
