import { Body, Controller, Post } from '@nestjs/common';
import { UrlDto } from './dtos/url.dtos';
import { ScraperService } from './scraper.service';

@Controller('')
export class ScraperController {
  constructor(private scraper: ScraperService) {}

  @Post('log')
  logUrl(@Body() body: UrlDto) {
    const url = body.url;
    const result = this.scraper.logUrl(url);
    return result;
  }

  @Post('fetch')
  fetchUrl(@Body() body: UrlDto) {
    const response = this.scraper.fetchPage(body.url);
    return response;
  }
}
