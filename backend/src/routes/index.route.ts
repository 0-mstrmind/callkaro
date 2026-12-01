import { Router } from "express";
/* <NEATNODE_IMPORTS> */
// Reserved for NeatNode file generation. Do not remove or modify.
import callsRoutes from "../modules/calls/calls.route.js";
import enquiryRoutes from "../modules/enquiry/enquiry.route.js";

const router = Router();
/* <NEATNODE_ROUTES> */
// Reserved for NeatNode file generation. Do not remove or modify.
router.use("/calls", callsRoutes);
router.use("/enquiry", enquiryRoutes);

export default router;
