import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { env } from "../../core/config/env.js";
import ApiError from "../../shared/utils/ApiError.js";
import sendResponse from "../../shared/utils/ApiResponse.js";
import CatchAsync from "../../shared/utils/CatchAsync.js";
import {
  createEnquiry,
  deleteEnquiryById,
  getAdminDashboardData,
} from "./enquiry.service.js";
import type { CreateEnquiryInput } from "./enquiry.validation.js";

function verifyAdminPassword(req: Request): void {
  const adminPassword = req.header("x-admin-password");
  if (!adminPassword || adminPassword !== env.ADMIN_PASSWORD) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid admin password.");
  }
}

export const createEnquiryController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    const enquiry = await createEnquiry(req.body as CreateEnquiryInput);

    sendResponse(
      res,
      StatusCodes.CREATED,
      "Your request has been received. Our agent will call you soon for more enquiry details.",
      { enquiry }
    );
  }
);

export const getAdminDashboardController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyAdminPassword(req);

    const dashboard = await getAdminDashboardData();

    sendResponse(
      res,
      StatusCodes.OK,
      "Admin dashboard data fetched.",
      dashboard
    );
  }
);

export const deleteEnquiryController = CatchAsync(
  async (req: Request, res: Response): Promise<void> => {
    verifyAdminPassword(req);

    const id = req.params.id as string;
    await deleteEnquiryById(id);

    sendResponse(res, StatusCodes.OK, "Enquiry deleted successfully.");
  }
);
