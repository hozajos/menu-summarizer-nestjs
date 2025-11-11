export class ScrapeError extends Error {}
export class ScrapeTimeoutError extends ScrapeError {}
export class NetworkError extends ScrapeError {}
export class ContentNotFoundError extends ScrapeError {}
export class UpstreamServerError extends ScrapeError {}
