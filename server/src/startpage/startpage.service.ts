import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SyncStartpageDto } from './dto/sync-startpage.dto';
import { createDefaultSnapshot } from './startpage-defaults';
import { StartpageMetaResponse, StartpageSnapshot, WorkspaceSnapshot } from './startpage.types';
import {
  clampNumber,
  normalizeWidgetVisibility,
  normalizeWorkspaces,
  resolveNextRevision,
  sanitizeFxPreset,
  sanitizeMood,
  sanitizeSearchEngine,
} from './sync-merge.util';

@Injectable()
export class StartpageService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrProvisionSnapshot(userId: string): Promise<StartpageSnapshot> {
    const existing = await this.readSnapshot(userId);
    if (existing) return existing;

    const defaults = createDefaultSnapshot();
    await this.persistSnapshot(userId, defaults, 1);
    return (await this.readSnapshot(userId)) ?? defaults;
  }

  async getSnapshotMeta(userId: string): Promise<StartpageMetaResponse> {
    const config = await this.prisma.startpageConfig.findUnique({
      where: { userId },
      select: { revision: true, updatedAt: true },
    });

    if (!config) {
      return { revision: 0, updatedAt: null };
    }

    return {
      revision: config.revision,
      updatedAt: config.updatedAt.toISOString(),
    };
  }

  async syncSnapshot(userId: string, dto: SyncStartpageDto): Promise<StartpageSnapshot> {
    const existingConfig = await this.prisma.startpageConfig.findUnique({
      where: { userId },
      select: { revision: true },
    });

    const nextRevision = resolveNextRevision(existingConfig?.revision ?? null);
    const normalizedWorkspaces = normalizeWorkspaces(
      dto.workspaces.map((ws, wsIdx) => ({
        slug: ws.slug,
        name: ws.name,
        sortOrder: ws.sortOrder ?? wsIdx,
        bookmarks: ws.bookmarks.map((bm, bmIdx) => ({
          id: bm.id ?? `${ws.slug}-bm-${bmIdx}`,
          label: bm.label,
          glyph: bm.glyph,
          url: bm.url,
          accentHex: bm.accentHex,
          sortOrder: bm.sortOrder ?? bmIdx,
        })),
        focusTasks: ws.focusTasks.map((task, taskIdx) => ({
          id: task.id ?? `${ws.slug}-task-${taskIdx}`,
          text: task.text,
          isDone: task.isDone,
          sortOrder: task.sortOrder ?? taskIdx,
        })),
      })),
    );

    const activeSlug = normalizedWorkspaces.some((ws) => ws.slug === dto.activeWorkspaceSlug)
      ? dto.activeWorkspaceSlug
      : normalizedWorkspaces[0].slug;

    const candidate: StartpageSnapshot = {
      schemaVersion: 1,
      revision: nextRevision,
      mood: sanitizeMood(dto.mood),
      autoCircadian: Boolean(dto.autoCircadian),
      fxPreset: sanitizeFxPreset(dto.fxPreset),
      motionPaused: Boolean(dto.motionPaused),
      motionAmplitude: clampNumber(dto.motionAmplitude, 30, 150),
      blurPx: clampNumber(dto.blurPx, 0, 40),
      surfaceOpacity: clampNumber(dto.surfaceOpacity, 35, 95),
      audioVolume: clampNumber(dto.audioVolume ?? 0, 0, 100),
      searchEngine: sanitizeSearchEngine(dto.searchEngine),
      zenIntention: (dto.zenIntention ?? '').trim().slice(0, 240),
      activeWorkspaceSlug: activeSlug,
      scratchpad: dto.scratchpad.slice(0, 8000),
      widgetVisibility: normalizeWidgetVisibility(dto.widgetVisibility),
      workspaces: normalizedWorkspaces,
      updatedAt: new Date().toISOString(),
    };

    await this.persistSnapshot(userId, candidate, nextRevision);
    return (await this.readSnapshot(userId)) ?? candidate;
  }

  private async readSnapshot(userId: string): Promise<StartpageSnapshot | null> {
    const [config, workspaces] = await Promise.all([
      this.prisma.startpageConfig.findUnique({ where: { userId } }),
      this.prisma.workspace.findMany({
        where: { userId },
        orderBy: { sortOrder: 'asc' },
        include: {
          bookmarks: { orderBy: { sortOrder: 'asc' } },
          focusTasks: { orderBy: { sortOrder: 'asc' } },
        },
      }),
    ]);

    if (!config) return null;

    const mappedWorkspaces: WorkspaceSnapshot[] = workspaces.map((ws) => ({
      slug: ws.slug,
      name: ws.name,
      sortOrder: ws.sortOrder,
      bookmarks: ws.bookmarks.map((bm) => ({
        id: bm.id,
        label: bm.label,
        glyph: bm.glyph,
        url: bm.url,
        accentHex: bm.accentHex,
        sortOrder: bm.sortOrder,
      })),
      focusTasks: ws.focusTasks.map((task) => ({
        id: task.id,
        text: task.text,
        isDone: task.isDone,
        sortOrder: task.sortOrder,
      })),
    }));

    return {
      schemaVersion: config.schemaVersion,
      revision: config.revision,
      mood: sanitizeMood(config.mood),
      autoCircadian: config.autoCircadian,
      fxPreset: sanitizeFxPreset(config.fxPreset),
      motionPaused: config.motionPaused,
      motionAmplitude: config.motionAmplitude,
      blurPx: config.blurPx,
      surfaceOpacity: config.surfaceOpacity,
      audioVolume: config.audioVolume,
      searchEngine: sanitizeSearchEngine(config.searchEngine),
      zenIntention: config.zenIntention,
      activeWorkspaceSlug: config.activeWorkspaceSlug,
      scratchpad: config.scratchpad,
      widgetVisibility: normalizeWidgetVisibility(config.widgetVisibility),
      workspaces: mappedWorkspaces,
      updatedAt: config.updatedAt.toISOString(),
    };
  }

  private async persistSnapshot(
    userId: string,
    snapshot: StartpageSnapshot,
    revision: number,
  ): Promise<void> {
    const widgetJson = snapshot.widgetVisibility as unknown as Prisma.InputJsonValue;

    await this.prisma.$transaction(async (tx) => {
      await tx.startpageConfig.upsert({
        where: { userId },
        update: {
          schemaVersion: snapshot.schemaVersion,
          revision,
          mood: snapshot.mood,
          autoCircadian: snapshot.autoCircadian,
          fxPreset: snapshot.fxPreset,
          motionPaused: snapshot.motionPaused,
          motionAmplitude: snapshot.motionAmplitude,
          blurPx: snapshot.blurPx,
          surfaceOpacity: snapshot.surfaceOpacity,
          audioVolume: snapshot.audioVolume,
          searchEngine: snapshot.searchEngine,
          zenIntention: snapshot.zenIntention,
          activeWorkspaceSlug: snapshot.activeWorkspaceSlug,
          scratchpad: snapshot.scratchpad,
          widgetVisibility: widgetJson,
        },
        create: {
          userId,
          schemaVersion: snapshot.schemaVersion,
          revision,
          mood: snapshot.mood,
          autoCircadian: snapshot.autoCircadian,
          fxPreset: snapshot.fxPreset,
          motionPaused: snapshot.motionPaused,
          motionAmplitude: snapshot.motionAmplitude,
          blurPx: snapshot.blurPx,
          surfaceOpacity: snapshot.surfaceOpacity,
          audioVolume: snapshot.audioVolume,
          searchEngine: snapshot.searchEngine,
          zenIntention: snapshot.zenIntention,
          activeWorkspaceSlug: snapshot.activeWorkspaceSlug,
          scratchpad: snapshot.scratchpad,
          widgetVisibility: widgetJson,
        },
      });

      await tx.workspace.deleteMany({ where: { userId } });

      for (const workspace of snapshot.workspaces) {
        await tx.workspace.create({
          data: {
            userId,
            slug: workspace.slug,
            name: workspace.name,
            sortOrder: workspace.sortOrder,
            bookmarks: {
              create: workspace.bookmarks.map((bm) => ({
                label: bm.label,
                glyph: bm.glyph,
                url: bm.url,
                accentHex: bm.accentHex,
                sortOrder: bm.sortOrder,
              })),
            },
            focusTasks: {
              create: workspace.focusTasks.map((task) => ({
                text: task.text,
                isDone: task.isDone,
                sortOrder: task.sortOrder,
              })),
            },
          },
        });
      }
    });
  }
}
