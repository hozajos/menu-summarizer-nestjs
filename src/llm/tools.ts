export function normalizePrice(priceString: string) {
  // Remove currency symbols, dashes, spaces
  let cleaned = priceString.replace(/[Kč\s-]/g, '');

  cleaned = cleaned.replace(',', '.');

  try {
    return Math.round(parseFloat(cleaned));
  } catch (error) {
    return 0;
  }
}

export const TOOLS = [
  {
    type: 'function' as const,
    name: 'normalize_price',
    description:
      "Parse and normalize price from various formats (example: '145,-', '145 Kč', '145,50') to integer",
    parameters: {
      type: 'object' as const,
      properties: {
        price_string: {
          type: 'string' as const,
          description:
            "The price string to normalize (example:'145,-', '145 Kč')",
        },
      },
      required: ['price_string'],
      additionalProperties: false,
    },
    strict: true,
  },
];
