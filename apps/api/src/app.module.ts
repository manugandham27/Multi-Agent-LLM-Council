import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { QuestionsModule } from './questions/questions.module';
import { ModelsModule } from './models/models.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { BenchmarksModule } from './benchmarks/benchmarks.module';
import { SettingsModule } from './settings/settings.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    QuestionsModule,
    ModelsModule,
    AnalyticsModule,
    BenchmarksModule,
    SettingsModule,
  ],
})
export class AppModule {}
