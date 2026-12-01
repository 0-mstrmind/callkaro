import { Router } from "express";
import {
  bookSlotController,
  callConnectedController,
  callEndedController,
  sendBrochureController,
} from "./calls.controller.js";

const router = Router();

router.post("/connected", callConnectedController);
router.post("/ended", callEndedController);
router.post("/book-slot", bookSlotController);
router.post("/send-brochure", sendBrochureController);

export default router;
