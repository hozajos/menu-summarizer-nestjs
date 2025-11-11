import { Body, Controller, Post } from '@nestjs/common';
import { MenuService } from './menu.service';
import { ExtractMenuDto } from './dtos/extract-menu.dto';

@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Post('extract')
  async extractMenu(@Body() body: ExtractMenuDto) {
    return this.menuService.extractMenuFromUrl(body.url);
  }
}
