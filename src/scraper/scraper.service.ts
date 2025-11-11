import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import * as cheerio from 'cheerio';
import { firstValueFrom } from 'rxjs'; // turn response from httpservice to promise
import {
  ContentNotFoundError,
  NetworkError,
  ScrapeError,
  ScrapeTimeoutError,
  UpstreamServerError,
} from './errors';

const MAX_CONTENT_LENGTH = 2000000;

@Injectable()
export class ScraperService {
  constructor(private readonly httpservice: HttpService) {} // shared axios client (defined in scraper.module)

  // checks if scraped data are html and thet dont exceed the max_content_length
  private checkHtml(contentType: string, contentLength: string | undefined) {
    if (!contentType.toLowerCase().includes('text/html')) {
      throw new ContentNotFoundError(
        `Expected content type is HTML but got: ${contentType}`,
      );
    }

    // Check content length if provided
    if (contentLength && parseInt(contentLength) > MAX_CONTENT_LENGTH) {
      throw new ScrapeError(
        `Length of url content is too large: ${contentLength}`,
      );
    }
  }

  // cleaning the text - removing html tags and elements
  private getText(html: string) {
    const $ = cheerio.load(html);

    const unwantedTags = [
      'script',
      'style',
      'noscript',
      'head',
      'header',
      'footer',
      'form',
      'nav',
      'aside',
      'iframe',
      'svg',
      'img',
    ];

    unwantedTags.forEach((tag) => {
      $(tag).remove();
    });

    const unwantedSelectors = [
      '.gallery',
      '.social',
      '.cookie',
      '[class*="toggle"]',
      '[id*="foto"]',
      '[id*="kontakt"]',
      '[id*="onas"]',
      '[class*="contact"]',
    ];

    unwantedSelectors.forEach((selector) => {
      $(selector).remove();
    });

    const text = $('body').text();

    // Split into lines, trim each line, and remove empty lines
    const lines = text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    return lines.join('\n');
  }

  // helper for debugging
  logUrl(url: string) {
    console.log(url);
    return 'url loaded successfully';
  }

  async fetchPage(url: string) {
    try {
      const response = await firstValueFrom(this.httpservice.get(url));

      const contentType = response.headers['content-type'];
      const contentLength = response.headers['content-length'];

      this.checkHtml(contentType, contentLength);

      const $ = cheerio.load(response.data);
      const title = $('title').text().trim() || null;

      const cleanedText = this.getText(response.data);

      console.log('Page loaded successfully');

      return {
        url: url,
        status: response.status,
        contentType: contentType,
        title: title,
        text: cleanedText,
      };
    } catch (error) {
      if (error.code === 'ETIMEDOUT') {
        throw new ScrapeTimeoutError(
          `Timeout fetching your url: ${error.message}`,
        );
      }

      if (error.code === 'ENOTFOUND') {
        throw new NetworkError(`Network issue error: ${error.message}`);
      }

      if (error.response) {
        const status = error.response.status;

        if (status === 404) {
          throw new ContentNotFoundError(
            `Content of url cant be found error: ${error.message}`,
          );
        }

        if (status >= 500 && status <= 599) {
          throw new UpstreamServerError(
            `Upstream server error ${status}: ${error.message}`,
          );
        }

        throw new ScrapeError(`Error ${status}: ${error.message}`);
      }

      if (error instanceof ContentNotFoundError) {
        throw error;
      }

      if (error instanceof ScrapeError) {
        throw error;
      }

      throw new ScrapeError(`Unexpected error: ${error.message}`);
    }
  }
}
