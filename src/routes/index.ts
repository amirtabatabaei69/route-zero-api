import { Router } from "express";
import userRouter, { USER_ROUTER_ROOT } from "../user/user.router";
import authRouter, { AUTH_ROUTER_ROOT } from "../auth/auth.router";
import orgRouter, { ORG_ROUTER_ROOT } from "../organization/organization.router";
import modulesRouter, { MODULES_ROUTER_ROOT } from "../modules/modules.router";
import invitationRouter, { INVITATION_ROUTER_ROOT } from "../invitation/invitation.router";
import routeZeroRouter, { ROUTE_ZERO_ROUTER_ROOT } from "../services/route-zero";


const router = Router();

router.use(USER_ROUTER_ROOT, userRouter);
router.use(AUTH_ROUTER_ROOT, authRouter);
router.use(ORG_ROUTER_ROOT, orgRouter);
router.use(MODULES_ROUTER_ROOT, modulesRouter);
router.use(INVITATION_ROUTER_ROOT, invitationRouter);
router.use(ROUTE_ZERO_ROUTER_ROOT, routeZeroRouter);


export default router;
