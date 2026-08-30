import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { BenchmarksService } from './benchmarks.service';

@Controller('benchmarks')
export class BenchmarksController {
  constructor(private readonly benchmarksService: BenchmarksService) {}

  @Get()
  async getAll() {
    return this.benchmarksService.getBenchmarks();
  }

  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.benchmarksService.getBenchmarkById(id);
  }

  @Post()
  async create(@Body() dto: any) {
    return this.benchmarksService.createBenchmark(dto);
  }

  @Post(':id/run')
  async run(@Param('id') id: string, @Body() body: { selectedModels: any[]; consensusStrategy?: string }) {
    return this.benchmarksService.runBenchmark(id, body.selectedModels, body.consensusStrategy);
  }
}
