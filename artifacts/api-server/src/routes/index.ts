import { Router, type IRouter } from "express";
import healthRouter from "./health";
import adminRouter from "./admin";
import gamesRouter from "./games";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(adminRouter);
router.use(gamesRouter);
router.use(dashboardRouter);

export default router;
