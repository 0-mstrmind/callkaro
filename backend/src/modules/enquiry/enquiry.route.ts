import { Router } from "express";
import { validateBody } from "../../core/middlewares/validateRequest.middleware.js";
import { createEnquiryController } from "./enquiry.controller.js";
import { createEnquirySchema } from "./enquiry.validation.js";

const router = Router();

router.post("/", validateBody(createEnquirySchema), createEnquiryController);

export default router;
