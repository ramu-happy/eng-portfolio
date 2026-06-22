import { cache } from "react";
import { prisma } from "@/lib/prisma";

// React cache() で同一リクエスト内の重複 DB クエリを排除する。
// generateMetadata・layout・page が同じリクエストで profile を参照しても DB ヒットは1回になる。
export const getProfile = cache(() => prisma.profile.findFirst());
