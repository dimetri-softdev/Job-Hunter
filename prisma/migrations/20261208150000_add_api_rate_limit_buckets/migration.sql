CREATE TABLE "ApiRateLimitBucket" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "keyHash" TEXT NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "requestCount" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiRateLimitBucket_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ApiRateLimitBucket_scope_keyHash_windowStart_key"
    ON "ApiRateLimitBucket"("scope", "keyHash", "windowStart");

CREATE INDEX "ApiRateLimitBucket_expiresAt_idx"
    ON "ApiRateLimitBucket"("expiresAt");
