import { Router } from "express";
import { db } from "@workspace/db";
import { gamesTable, adminsTable, activityLogsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

function toJalaali(gy: number, gm: number, gd: number): [number, number, number] {
  const g_d_no = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let jy: number;
  let jm: number;
  let jd: number;

  let g_y = gy - 1600;
  let g_m = gm - 1;
  let g_d = gd - 1;

  let g_d_no2 = 365 * g_y + Math.floor((g_y + 3) / 4) - Math.floor((g_y + 99) / 100) + Math.floor((g_y + 399) / 400);
  for (let i = 0; i < g_m; ++i) g_d_no2 += g_d_no[i];
  if (g_m > 1 && ((g_y % 4 === 0 && g_y % 100 !== 0) || g_y % 400 === 0)) ++g_d_no2;
  g_d_no2 += g_d;

  let j_d_no = g_d_no2 - 79;

  const j_np = Math.floor(j_d_no / 12053);
  j_d_no %= 12053;

  jy = 979 + 33 * j_np + 4 * Math.floor(j_d_no / 1461);
  j_d_no %= 1461;

  if (j_d_no >= 366) {
    jy += Math.floor((j_d_no - 1) / 365);
    j_d_no = (j_d_no - 1) % 365;
  }

  const j_d_no2 = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335];
  for (let i = 11; i >= 0; --i) {
    if (j_d_no >= j_d_no2[i]) {
      jm = i + 1;
      jd = j_d_no - j_d_no2[i] + 1;
      break;
    }
  }

  return [jy, jm!, jd!];
}

function getPersianDate(): string {
  const now = new Date();
  const [jy, jm, jd] = toJalaali(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const persianMonths = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
  ];
  return `${jd} ${persianMonths[jm - 1]} ${jy}`;
}

router.get("/dashboard/summary", async (req, res) => {
  try {
    const [totalGamesResult, activeGamesResult, totalAdminsResult, activityCountResult] =
      await Promise.all([
        db.select({ count: count() }).from(gamesTable),
        db.select({ count: count() }).from(gamesTable).where(eq(gamesTable.isActive, true)),
        db.select({ count: count() }).from(adminsTable).where(eq(adminsTable.isActive, true)),
        db.select({ count: count() }).from(activityLogsTable),
      ]);

    return res.json({
      totalGames: totalGamesResult[0]?.count ?? 0,
      activeGames: activeGamesResult[0]?.count ?? 0,
      totalAdmins: totalAdminsResult[0]?.count ?? 0,
      recentActivityCount: activityCountResult[0]?.count ?? 0,
      persianDate: getPersianDate(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
