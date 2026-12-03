import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export class WeatherLocationDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  name!: string;

  @ApiProperty()
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat!: number;

  @ApiProperty()
  @IsNumber()
  @Min(-180)
  @Max(180)
  lon!: number;
}

export class SearchBangInputDto {
  @ApiProperty()
  @IsString()
  @MaxLength(16)
  code!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(32)
  name!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(512)
  urlTemplate!: string;
}

export class WidgetLinkItemDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  id!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(48)
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(96)
  desc?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(1024)
  url!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(16)
  accentHex?: string;
}

export class DashboardWidgetItemDto {
  @ApiProperty()
  @IsString()
  @MaxLength(64)
  id!: string;

  @ApiProperty({ enum: ['focus', 'notes', 'links'] })
  @IsIn(['focus', 'notes', 'links'])
  type!: 'focus' | 'notes' | 'links';

  @ApiProperty()
  @IsBoolean()
  visible!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(48)
  title?: string;

  @ApiProperty({ required: false, type: [WidgetLinkItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => WidgetLinkItemDto)
  items?: WidgetLinkItemDto[];
}

export class WidgetVisibilityDto {
  @ApiProperty() @IsBoolean() solar!: boolean;
  @ApiProperty() @IsBoolean() tilt!: boolean;
  @ApiProperty({ required: false }) @IsOptional() @IsBoolean() capsule?: boolean;
  @ApiProperty() @IsBoolean() focus!: boolean;
  @ApiProperty() @IsBoolean() notes!: boolean;
  @ApiProperty() @IsBoolean() eco!: boolean;
  @ApiProperty() @IsBoolean() grain!: boolean;
  @ApiProperty() @IsBoolean() weather!: boolean;

  @ApiProperty({ required: false, enum: ['vi', 'en'] })
  @IsOptional()
  @IsIn(['vi', 'en'])
  locale?: 'vi' | 'en';

  @ApiProperty({ required: false, enum: ['24h', '12h'] })
  @IsOptional()
  @IsIn(['24h', '12h'])
  clockFormat?: '24h' | '12h';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  showSeconds?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  showQuickBangs?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  openInNewTab?: boolean;

  @ApiProperty({ required: false, type: WeatherLocationDto, nullable: true })
  @IsOptional()
  @ValidateNested()
  @Type(() => WeatherLocationDto)
  weatherLocation?: WeatherLocationDto | null;

  @ApiProperty({ required: false, type: [SearchBangInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => SearchBangInputDto)
  customBangs?: SearchBangInputDto[];

  @ApiProperty({ required: false, type: [DashboardWidgetItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => DashboardWidgetItemDto)
  widgetItems?: DashboardWidgetItemDto[];
}

export class BookmarkInputDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  id?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(40)
  label!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(4)
  glyph!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(1024)
  url!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(16)
  accentHex!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class FocusTaskInputDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  id?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(200)
  text!: string;

  @ApiProperty()
  @IsBoolean()
  isDone!: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

export class WorkspaceInputDto {
  @ApiProperty()
  @IsString()
  @MaxLength(32)
  slug!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(32)
  name!: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;

  @ApiProperty({ type: [BookmarkInputDto] })
  @IsArray()
  @ArrayMaxSize(24)
  @ValidateNested({ each: true })
  @Type(() => BookmarkInputDto)
  bookmarks!: BookmarkInputDto[];

  @ApiProperty({ type: [FocusTaskInputDto] })
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => FocusTaskInputDto)
  focusTasks!: FocusTaskInputDto[];
}

export class SyncStartpageDto {
  @ApiProperty({ enum: ['dawn', 'daylight', 'dusk', 'midnight'] })
  @IsIn(['dawn', 'daylight', 'dusk', 'midnight'])
  mood!: 'dawn' | 'daylight' | 'dusk' | 'midnight';

  @ApiProperty()
  @IsBoolean()
  autoCircadian!: boolean;

  @ApiProperty({ enum: ['rays', 'firefly', 'constellation', 'aurora'] })
  @IsIn(['rays', 'firefly', 'constellation', 'aurora'])
  fxPreset!: 'rays' | 'firefly' | 'constellation' | 'aurora';

  @ApiProperty()
  @IsBoolean()
  motionPaused!: boolean;

  @ApiProperty({ minimum: 30, maximum: 150 })
  @IsInt()
  @Min(30)
  @Max(150)
  motionAmplitude!: number;

  @ApiProperty({ minimum: 0, maximum: 40 })
  @IsInt()
  @Min(0)
  @Max(40)
  blurPx!: number;

  @ApiProperty({ minimum: 35, maximum: 95 })
  @IsInt()
  @Min(35)
  @Max(95)
  surfaceOpacity!: number;

  @ApiProperty({ required: false, minimum: 0, maximum: 100 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  audioVolume?: number;

  @ApiProperty({ enum: ['Google', 'Perplexity', 'GitHub', 'DuckDuckGo'] })
  @IsIn(['Google', 'Perplexity', 'GitHub', 'DuckDuckGo'])
  searchEngine!: 'Google' | 'Perplexity' | 'GitHub' | 'DuckDuckGo';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MaxLength(240)
  zenIntention?: string;

  @ApiProperty()
  @IsString()
  @MaxLength(32)
  activeWorkspaceSlug!: string;

  @ApiProperty()
  @IsString()
  @MaxLength(8000)
  scratchpad!: string;

  @ApiProperty({ type: WidgetVisibilityDto })
  @ValidateNested()
  @Type(() => WidgetVisibilityDto)
  widgetVisibility!: WidgetVisibilityDto;

  @ApiProperty({ type: [WorkspaceInputDto] })
  @IsArray()
  @ArrayMaxSize(8)
  @ValidateNested({ each: true })
  @Type(() => WorkspaceInputDto)
  workspaces!: WorkspaceInputDto[];
}
