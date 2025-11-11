# Menu Summarizer

A NestJS application that extracts and summarizes restaurant menus from website URLs using web scraping and OpenAI's GPT-4.

## Description

This application takes a restaurant website URL, scrapes the content, cleans the HTML, and uses OpenAI's API to extract structured menu information including:

- Restaurant name
- Menu items with categories, names, descriptions, and prices
- Daily menu specials
- This url has been used for testing: https://bistroprotiproudu.cz/menu

Built with NestJS, Cheerio for web scraping, and OpenAI API for intelligent menu extraction.

## Prerequisites

- Node.js (v18 or higher)
- npm
- OpenAI API key

## Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd menu-summarizer-nest
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

4. Add your OpenAI API key to `.env`:

```
OPENAI_API_KEY=your_api_key_here
```

## Running the Application

```bash

npm run start:dev

npm run start
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Extract Menu

```
POST /menu/extract
Content-Type: application/json

{
  "url": "https://bistroprotiproudu.cz/menu"
}
```

**Example Response:**

```json
{
  "restaurant_name": "Restaurant Name",
  "date": "2025-11-11",
  "day_of_week": "Úterý",
  "menu_items": "menu_items": [
        {
            "category": "polévka",
            "name": "Karotkový krém se zázvorem",
            "price": 75,
            "allergens": [
                "1",
                "7"
            ],
            "weight": null,
  "daily_menu": true,
}
```

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```
