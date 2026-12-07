import { Router, type IRouter } from "express";
import healthRouter from "./health";
import parentRouter from "./parent";

const router: IRouter = Router();

router.use(healthRouter);
router.use(parentRouter);

export default router;
