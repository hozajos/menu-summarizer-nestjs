import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ScraperController } from './scraper.controller';
import { ScraperService } from './scraper.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 15000,
      maxRedirects: 5,
      maxContentLength: 2000000,
      headers: {
        'User-Agent': 'MenuSummarizer (https://github.com/hozajos)',
      },
    }),
  ],
  controllers: [ScraperController],
  providers: [ScraperService],
  exports: [ScraperService],
})
export class ScraperModule {}
