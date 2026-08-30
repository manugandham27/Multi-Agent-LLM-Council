import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ModelsService } from './models.service';

@Controller('models')
export class ModelsController {
  constructor(private readonly modelsService: ModelsService) {}

  @Get()
  async getAll() {
    return this.modelsService.getAllModels();
  }

  @Post(':id/test')
  async testConnection(@Param('id') id: string) {
    return this.modelsService.testModelConnection(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    return this.modelsService.updateModel(id, data);
  }
}
