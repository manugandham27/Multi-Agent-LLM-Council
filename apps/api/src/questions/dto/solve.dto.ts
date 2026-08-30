import { IsNotEmpty, IsArray, IsOptional, ValidateNested, IsBoolean, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class OptionDto {
  @IsNotEmpty()
  identifier: string;

  @IsNotEmpty()
  optionText: string;
}

export class ModelSelectionDto {
  @IsNotEmpty()
  provider: string;

  @IsNotEmpty()
  modelId: string;

  @IsNotEmpty()
  displayName: string;
}

export class SolveQuestionDto {
  @IsNotEmpty()
  questionText: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  options: OptionDto[];

  @IsOptional()
  category?: string = 'General Knowledge';

  @IsOptional()
  routingMode?: string = 'BALANCED'; // FAST | BALANCED | ACCURATE

  @IsOptional()
  consensusStrategy?: string = 'HYBRID'; // MAJORITY | WEIGHTED | JUDGE | HYBRID

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ModelSelectionDto)
  selectedModels?: ModelSelectionDto[];

  @IsOptional()
  @IsBoolean()
  isCouncilMode?: boolean = false;

  @IsOptional()
  @IsBoolean()
  demoMode?: boolean = false;
}
