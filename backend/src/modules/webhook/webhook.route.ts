import { Router } from "express";
import {
  listWebhookLogsController,
  receiveWebhookController,
} from "./webhook.controller.js";

const router = Router();

router.get("/logs", listWebhookLogsController);
router.post("/", receiveWebhookController);
router.post("/:event", receiveWebhookController);

export default router;
