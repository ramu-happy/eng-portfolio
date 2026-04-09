-- CreateTable
CREATE TABLE "Product" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "techStack" TEXT NOT NULL,
    "githubUrl" TEXT,
    "demoUrl" TEXT,
    "thumbnailPath" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0
);
