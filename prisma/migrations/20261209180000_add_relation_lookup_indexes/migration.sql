-- Add indexes for common ownership filters and cascading relation lookups.
CREATE INDEX "Application_userId_idx" ON "Application"("userId");
CREATE INDEX "Roadmap_userId_idx" ON "Roadmap"("userId");
CREATE INDEX "ProjectTrack_roadmapId_idx" ON "ProjectTrack"("roadmapId");
CREATE INDEX "Task_projectTrackId_idx" ON "Task"("projectTrackId");
