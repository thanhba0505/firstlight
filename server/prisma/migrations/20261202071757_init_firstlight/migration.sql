-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "avatarUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "startpage_configs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "schemaVersion" INTEGER NOT NULL DEFAULT 1,
    "revision" INTEGER NOT NULL DEFAULT 1,
    "mood" TEXT NOT NULL DEFAULT 'dawn',
    "autoCircadian" BOOLEAN NOT NULL DEFAULT false,
    "fxPreset" TEXT NOT NULL DEFAULT 'rays',
    "motionPaused" BOOLEAN NOT NULL DEFAULT false,
    "motionAmplitude" INTEGER NOT NULL DEFAULT 100,
    "blurPx" INTEGER NOT NULL DEFAULT 24,
    "surfaceOpacity" INTEGER NOT NULL DEFAULT 72,
    "audioVolume" INTEGER NOT NULL DEFAULT 45,
    "searchEngine" TEXT NOT NULL DEFAULT 'Google',
    "zenIntention" TEXT NOT NULL DEFAULT '',
    "activeWorkspaceSlug" TEXT NOT NULL DEFAULT 'dev',
    "scratchpad" TEXT NOT NULL DEFAULT '',
    "widgetVisibility" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "startpage_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workspaces" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookmarks" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "glyph" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "accentHex" TEXT NOT NULL DEFAULT '#f59e0b',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "focus_tasks" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "isDone" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "focus_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "startpage_configs_userId_key" ON "startpage_configs"("userId");

-- CreateIndex
CREATE INDEX "workspaces_userId_sortOrder_idx" ON "workspaces"("userId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "workspaces_userId_slug_key" ON "workspaces"("userId", "slug");

-- CreateIndex
CREATE INDEX "bookmarks_workspaceId_sortOrder_idx" ON "bookmarks"("workspaceId", "sortOrder");

-- CreateIndex
CREATE INDEX "focus_tasks_workspaceId_sortOrder_idx" ON "focus_tasks"("workspaceId", "sortOrder");

-- AddForeignKey
ALTER TABLE "startpage_configs" ADD CONSTRAINT "startpage_configs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workspaces" ADD CONSTRAINT "workspaces_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "focus_tasks" ADD CONSTRAINT "focus_tasks_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "workspaces"("id") ON DELETE CASCADE ON UPDATE CASCADE;
