import { useState, type FormEvent } from "react";
import { z } from "zod";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  Sparkles,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const CALLING_WINDOW_VALUES = [
  "09:00-18:00 IST",
  "09:00-12:00 IST",
  "12:00-15:00 IST",
  "15:00-18:00 IST",
  "18:00-21:00 IST",
] as const;

const CALLING_WINDOW_OPTIONS = [
  { value: "09:00-18:00 IST", label: "09:00-18:00 IST (Business Hours)" },
  { value: "09:00-12:00 IST", label: "09:00-12:00 IST (Morning)" },
  { value: "12:00-15:00 IST", label: "12:00-15:00 IST (Afternoon)" },
  { value: "15:00-18:00 IST", label: "15:00-18:00 IST (Evening)" },
  { value: "18:00-21:00 IST", label: "18:00-21:00 IST (Late Evening)" },
] as const;

const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer.")
    .regex(
      /^[a-zA-Z\s.'-]+$/,
      "Full name can only contain letters, spaces, dots, hyphens, and apostrophes."
    ),
  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .regex(/^[0-9\s-]+$/, "Enter digits only (without country code).")
    .refine((val) => val.replace(/\D/g, "").length === 10, {
      message: "Phone number must be exactly 10 digits.",
    }),
  project_name: z
    .string()
    .trim()
    .min(1, "Project name is required.")
    .min(2, "Project name must be at least 2 characters.")
    .max(120, "Project name must be 120 characters or fewer."),
  city: z
    .string()
    .trim()
    .min(1, "City is required.")
    .min(2, "City must be at least 2 characters.")
    .max(80, "City must be 80 characters or fewer.")
    .regex(
      /^[a-zA-Z\s.-]+$/,
      "City can only contain letters, spaces, dots, and hyphens."
    ),
  budget: z
    .string()
    .trim()
    .min(1, "Budget is required.")
    .refine(
      (val) => {
        const parsed = Number(val);
        return Number.isFinite(parsed) && Number.isInteger(parsed) && parsed > 0;
      },
      { message: "Budget must be a positive whole number." }
    ),
  calling_window: z.enum(CALLING_WINDOW_VALUES, {
    message: "Please select a valid calling window.",
  }),
});

export type EnquiryFormData = z.infer<typeof enquirySchema>;

export type EnquiryFormErrors = Partial<Record<keyof EnquiryFormData, string>>;

const API_BASE_URL = "http://localhost:4000/api/v1";

function createInitialFormState(): EnquiryFormData {
  return {
    name: "",
    phone: "",
    calling_window: "09:00-18:00 IST",
    budget: "",
    city: "",
    project_name: "",
  };
}

const SAMPLE_ENQUIRY_DATA: EnquiryFormData = {
  name: "Aarav Sharma",
  phone: "9876543210",
  project_name: "Apex Heights 3BHK",
  city: "Bengaluru",
  budget: "25000000",
  calling_window: "09:00-18:00 IST",
};

function validateField<K extends keyof EnquiryFormData>(
  key: K,
  value: EnquiryFormData[K]
): string | undefined {
  const result = enquirySchema.shape[key].safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

function validateEnquiryForm(data: EnquiryFormData): EnquiryFormErrors {
  const result = enquirySchema.safeParse(data);
  if (result.success) {
    return {};
  }

  const errors: EnquiryFormErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof EnquiryFormData | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}

interface EnquiryPageProps {
  onNavigate?: (path: string) => void;
}

export function EnquiryPage({ onNavigate }: EnquiryPageProps) {
  const [formData, setFormData] = useState<EnquiryFormData>(
    createInitialFormState
  );
  const [errors, setErrors] = useState<EnquiryFormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof EnquiryFormData, boolean>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const updateField = <K extends keyof EnquiryFormData>(
    key: K,
    value: EnquiryFormData[K]
  ) => {
    setSuccessMessage(null);
    setSubmitError(null);
    setFormData((prev) => ({ ...prev, [key]: value }));

    if (touched[key] || errors[key]) {
      const errorMessage = validateField(key, value);
      setErrors((prev) => {
        const next = { ...prev };
        if (errorMessage) {
          next[key] = errorMessage;
        } else {
          delete next[key];
        }
        return next;
      });
    }
  };

  const handleBlur = <K extends keyof EnquiryFormData>(key: K) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
    const errorMessage = validateField(key, formData[key]);
    setErrors((prev) => {
      const next = { ...prev };
      if (errorMessage) {
        next[key] = errorMessage;
      } else {
        delete next[key];
      }
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateEnquiryForm(formData);
    setErrors(validationErrors);
    setTouched({
      name: true,
      phone: true,
      project_name: true,
      city: true,
      budget: true,
      calling_window: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      setSuccessMessage(null);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/enquiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone: `+91${formData.phone.replace(/\D/g, "")}`,
          project_name: formData.project_name.trim(),
          city: formData.city.trim(),
          budget: Number(formData.budget.trim()),
          calling_window: formData.calling_window,
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.message || "Failed to submit enquiry. Please try again."
        );
      }

      setSuccessMessage(
        data?.message ||
          "Your request has been received. Our agent will call you soon for more enquiry details."
      );
      setFormData(createInitialFormState());
      setErrors({});
      setTouched({});
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData(createInitialFormState());
    setErrors({});
    setTouched({});
    setSubmitError(null);
    setSuccessMessage(null);
  };

  const handleLoadSample = () => {
    setFormData(SAMPLE_ENQUIRY_DATA);
    setErrors({});
    setTouched({});
    setSubmitError(null);
    setSuccessMessage(null);
  };

  return (
    <main className="min-h-screen bg-muted/30 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onNavigate?.("/")}
          >
            <ArrowLeft className="size-4" />
            Back to Home
          </Button>
          <span className="text-xs font-medium text-muted-foreground">
            /enquiry
          </span>
        </div>

        <Card>
          <CardHeader className="border-b pb-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <User className="size-5" />
              </div>
              <div>
                <CardTitle className="text-xl">Lead Enquiry Form</CardTitle>
                <CardDescription>
                  Enter your contact details, project interest, and preferred
                  calling window.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <form onSubmit={handleSubmit} noValidate>
            <CardContent className="space-y-6 pt-6">
              {successMessage && (
                <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>{successMessage}</span>
                </div>
              )}

              {submitError && (
                <div className="flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="flex items-start gap-2.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-300">
                <PhoneCall className="mt-0.5 size-4 shrink-0" />
                <span>
                  Note: Please add a real phone number — our agent will call you
                  to confirm the details.
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Aarav Sharma"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    onBlur={() => handleBlur("name")}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    required
                  />
                  {errors.name && (
                    <p id="name-error" className="text-xs text-destructive">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex items-center">
                    <span
                      aria-label="Country code +91"
                      className="inline-flex h-9 shrink-0 items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm font-medium text-muted-foreground select-none"
                    >
                      +91
                    </span>
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="9876543210"
                      className="rounded-l-none"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      onBlur={() => handleBlur("phone")}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "phone-error" : undefined
                      }
                      required
                    />
                  </div>
                  {errors.phone && (
                    <p id="phone-error" className="text-xs text-destructive">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="project_name">Project Name</Label>
                  <Input
                    id="project_name"
                    name="project_name"
                    placeholder="e.g., Skyline Residency"
                    value={formData.project_name}
                    onChange={(e) =>
                      updateField("project_name", e.target.value)
                    }
                    onBlur={() => handleBlur("project_name")}
                    aria-invalid={Boolean(errors.project_name)}
                    aria-describedby={
                      errors.project_name ? "project_name-error" : undefined
                    }
                    required
                  />
                  {errors.project_name && (
                    <p
                      id="project_name-error"
                      className="text-xs text-destructive"
                    >
                      {errors.project_name}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="e.g., Mumbai"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    onBlur={() => handleBlur("city")}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={errors.city ? "city-error" : undefined}
                    required
                  />
                  {errors.city && (
                    <p id="city-error" className="text-xs text-destructive">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    name="budget"
                    type="number"
                    min={1}
                    step={1}
                    placeholder="e.g., 7500000"
                    value={formData.budget}
                    onChange={(e) => updateField("budget", e.target.value)}
                    onBlur={() => handleBlur("budget")}
                    aria-invalid={Boolean(errors.budget)}
                    aria-describedby={
                      errors.budget ? "budget-error" : undefined
                    }
                    required
                  />
                  {errors.budget && (
                    <p id="budget-error" className="text-xs text-destructive">
                      {errors.budget}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calling_window">Calling Window</Label>
                  <Select
                    id="calling_window"
                    name="calling_window"
                    value={formData.calling_window}
                    onChange={(e) =>
                      updateField(
                        "calling_window",
                        e.target.value as EnquiryFormData["calling_window"]
                      )
                    }
                    onBlur={() => handleBlur("calling_window")}
                    aria-invalid={Boolean(errors.calling_window)}
                    aria-describedby={
                      errors.calling_window
                        ? "calling_window-error"
                        : undefined
                    }
                    required
                  >
                    {CALLING_WINDOW_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                  {errors.calling_window && (
                    <p
                      id="calling_window-error"
                      className="text-xs text-destructive"
                    >
                      {errors.calling_window}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>

            <CardFooter className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
              <Button
                type="button"
                variant="secondary"
                onClick={handleLoadSample}
                disabled={isSubmitting}
              >
                <Sparkles className="size-4" />
                Load Sample Data
              </Button>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={isSubmitting}
                >
                  Reset
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Submitting..." : "Submit Enquiry"}
                </Button>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}

export default EnquiryPage;
