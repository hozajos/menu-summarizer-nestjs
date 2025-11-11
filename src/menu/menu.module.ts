import { Module } from '@nestjs/common';
import { LlmService } from '../llm/llm.service';
import { ScraperModule } from '../scraper/scraper.module';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';

@Module({
  imports: [ScraperModule],
  controllers: [MenuController],
  providers: [MenuService, LlmService],
})
export class MenuModule {}
