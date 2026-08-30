import { Controller, Get } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';

@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('overview')
  async getOverview() {
    return this.analyticsService.getOverview();
  }

  @Get('models')
  async getModelMetrics() {
    return this.analyticsService.getModelMetrics();
  }

  @Get('categories')
  async getCategoryMetrics() {
    return this.analyticsService.getCategoryMetrics();
  }
}
