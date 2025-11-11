import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import { z } from 'zod';
import { LlmApiError, LlmConfigError } from './errors';
import { normalizePrice, TOOLS } from './tools';

// schema for structured output (prices as strings from LLM)
const MenuItemSchema = z.object({
  category: z.string(),
  name: z.string(),
  price: z.string(), // Keep as string, - turn to integer with tool call later
  allergens: z.array(z.string()).nullable().optional(),
  weight: z.string().nullable().optional(),
});

const MenuSchema = z.object({
  restaurant_name: z.string().nullable().optional(),
  menu_items: z.array(MenuItemSchema),
  daily_menu: z.boolean(),
});

// Final menu type to get check from typescript and enforces required fields
export type Menu = {
  restaurant_name?: string | null;
  menu_items: Array<{
    category: string;
    name: string;
    price: number; // Normalized to integer
    allergens?: string[] | null;
    weight?: string | null;
  }>;
  daily_menu: boolean;
};

@Injectable()
export class LlmService {
  private readonly apiKey: string;
  private readonly openai: OpenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new LlmConfigError('OPENAI_API_KEY is invalid or not defined.');
    }
    this.apiKey = apiKey;
    this.openai = new OpenAI({ apiKey: this.apiKey });
  }

  async extractMenuLlm(
    systemPrompt: string,
    userPrompt: string,
    model: string,
    temperature: number,
    scrapedText: string,
  ): Promise<Menu> {
    try {
      const tools = TOOLS;

      // first llm call to get structured output
      console.log('Step 1: Extracting menu with structured output...');
      const firstResponse = await this.openai.responses.parse({
        model,
        input: userPrompt,
        instructions:
          systemPrompt + ' Keep prices as strings exactly as they appear.',
        text: {
          format: zodTextFormat(MenuSchema, 'menu'),
        },
        temperature,
      });

      if (!firstResponse.output_parsed) {
        throw new LlmApiError('No menu extracted');
      }

      const rawMenu = firstResponse.output_parsed;
      console.log(`Extracted ${rawMenu.menu_items.length} menu items`);

      // Step 2: Normalize prices using tool calling
      console.log('Step 2: Normalizing prices with tool calls...');

      // get the prices from menu and join them in one string(content field doesnt accept arrays only strings!)
      const prices: string[] = [];
      for (let i = 0; i < rawMenu.menu_items.length; i++) {
        const item = rawMenu.menu_items[i];
        prices.push(item.price);
      }
      const pricesString = prices.join(', ');

      const input = `Normalize these prices in order: ${pricesString}`;

      const secondResponse = await this.openai.responses.create({
        model,
        instructions:
          'Call normalize_price for EACH price string provided, in the exact order given.',
        tools,
        input,
        temperature: 0,
      });

      // Execute tool calls and collect normalized prices
      const normalizedPrices: number[] = [];
      secondResponse.output.forEach((item) => {
        if (item.type === 'function_call' && item.name === 'normalize_price') {
          const args = JSON.parse(item.arguments);
          const result = normalizePrice(args.price_string);
          normalizedPrices.push(result);
        }
      });

      console.log(`Normalized ${normalizedPrices.length} prices`);

      const items: Menu['menu_items'] = [];
      for (let i = 0; i < rawMenu.menu_items.length; i++) {
        const item = rawMenu.menu_items[i];
        items.push({
          category: item.category,
          name: item.name,
          price: normalizedPrices[i], // same order as const item = rawMenu.menu_items[i]
          allergens: item.allergens,
          weight: item.weight,
        });
      }

      const finalMenu: Menu = {
        restaurant_name: rawMenu.restaurant_name,
        daily_menu: rawMenu.daily_menu,
        menu_items: items,
      };

      return finalMenu;
    } catch (error) {
      if (error instanceof OpenAI.APIError) {
        throw new LlmApiError(`OpenAI API error: ${error.message}`);
      }
      if (error instanceof z.ZodError) {
        throw new LlmApiError(`Validation error: ${error.message}`);
      }
      throw new LlmApiError(`Unexpected error: ${error}`);
    }
  }
}
