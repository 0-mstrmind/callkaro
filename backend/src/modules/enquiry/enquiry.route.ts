import { Router } from "express";
import { validateBody } from "../../core/middlewares/validateRequest.middleware.js";
import {
  createEnquiryController,
  deleteEnquiryController,
  getAdminDashboardController,
} from "./enquiry.controller.js";
import { createEnquirySchema } from "./enquiry.validation.js";

const router = Router();

router.get("/admin", getAdminDashboardController);
router.delete("/admin/:id", deleteEnquiryController);
router.post("/", validateBody(createEnquirySchema), createEnquiryController);

export default router;
