import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import coursesRouter from "./courses";
import lecturesRouter from "./lectures";
import enrollmentsRouter from "./enrollments";
import messagesRouter from "./messages";
import assignmentsRouter from "./assignments";
import progressRouter from "./progress";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(coursesRouter);
router.use(lecturesRouter);
router.use(enrollmentsRouter);
router.use(messagesRouter);
router.use(assignmentsRouter);
router.use(progressRouter);
router.use(dashboardRouter);

export default router;
