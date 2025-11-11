import { HttpService } from '@nestjs/axios';
import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import { ContentNotFoundError, ScrapeError } from './errors';
import { ScraperService } from './scraper.service';

describe('ScraperService.fetchPage', () => {
  let service: ScraperService;
  let httpServiceMock: { get: jest.Mock };

  beforeEach(async () => {
    httpServiceMock = { get: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ScraperService,
        { provide: HttpService, useValue: httpServiceMock },
      ],
    }).compile();

    service = module.get(ScraperService);
  });

  it('returns title, status, contentType, and cleaned text for valid HTML', async () => {
    const url = 'https://example.com';
    const html =
      '<html><head><title>My Page</title></head><body><p>Test</p></body></html>';

    httpServiceMock.get.mockReturnValue(
      of({
        status: 200,
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'content-length': '345',
        },
        data: html,
      }),
    );

    const result = await service.fetchPage(url);

    expect(result).toEqual({
      url,
      status: 200,
      contentType: 'text/html; charset=utf-8',
      title: 'My Page',
      text: 'Test',
    });
  });

  it('throws ContentNotFoundError when content-type is not HTML', async () => {
    httpServiceMock.get.mockReturnValue(
      of({
        status: 200,
        headers: { 'content-type': 'application/json', 'content-length': '42' },
        data: '{}',
      }),
    );

    await expect(
      service.fetchPage('https://example.com/json'),
    ).rejects.toBeInstanceOf(ContentNotFoundError);
  });

  it('throws ScrapeError when content-length exceeds limit', async () => {
    httpServiceMock.get.mockReturnValue(
      of({
        status: 200,
        headers: {
          'content-type': 'text/html',
          'content-length': String(2000001),
        },
        data: '<html><body>big</body></html>',
      }),
    );

    await expect(
      service.fetchPage('https://example.com/big'),
    ).rejects.toBeInstanceOf(ScrapeError);
  });
});
