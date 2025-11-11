import { Injectable } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import {
  currentTimePrague,
  currentWeekDay,
  SYSTEM_PROMPT,
  userPrompt,
} from '../llm/prompts';
import { ScraperService } from '../scraper/scraper.service';

@Injectable()
export class MenuService {
  constructor(
    private readonly scraperService: ScraperService,
    private readonly llmService: LlmService,
  ) {}

  async extractMenuFromUrl(url: string) {
    // Scrape the page
    const scrapedData = await this.scraperService.fetchPage(url);
    const scrapedText = scrapedData.text;

    // Generate user prompt
    const userPromptText = userPrompt(url, scrapedText);

    // Call LLM with tool and structured output
    const menu = await this.llmService.extractMenuLlm(
      SYSTEM_PROMPT,
      userPromptText,
      'gpt-4o-mini',
      0.0,
      scrapedText,
    );

    // Structure the data
    const data = {
      restaurant_name: menu.restaurant_name,
      date: currentTimePrague(),
      day_of_week: currentWeekDay(),
      menu_items: menu.menu_items,
      daily_menu: menu.daily_menu,
    };

    return data;
  }
}
