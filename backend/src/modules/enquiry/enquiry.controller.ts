import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../shared/utils/ApiResponse.js";
import CatchAsync from "../../shared/utils/CatchAsync.js";
import { createEnquiry } from "./enquiry.service.js";
import type { CreateEnquiryInput } from "./enquiry.validation.js";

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
