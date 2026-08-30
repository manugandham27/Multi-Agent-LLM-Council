import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private prisma: PrismaService) {}

  async getAllSettings() {
    const records = await this.prisma.setting.findMany();
    const settingsObj: Record<string, string> = {
      demo_mode: process.env.DEMO_MODE || 'true',
      default_consensus_strategy: 'HYBRID',
      default_routing_mode: 'BALANCED',
      judge_model_id: 'gpt-4o',
      request_timeout_ms: '15000',
    };

    records.forEach(r => {
      settingsObj[r.key] = r.value;
    });

    return settingsObj;
  }

  async updateSettings(settings: Record<string, string>) {
    for (const [key, value] of Object.entries(settings)) {
      await this.prisma.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      });
    }

    return this.getAllSettings();
  }
}
