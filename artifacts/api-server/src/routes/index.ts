import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import lessonsRouter from "./lessons";
import projectsRouter from "./projects";
import resourcesRouter from "./resources";
import progressRouter from "./progress";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/lessons", lessonsRouter);
router.use("/projects", projectsRouter);
router.use("/resources", resourcesRouter);
router.use(progressRouter);
router.use("/admin", adminRouter);

export default router;
