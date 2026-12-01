import { useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, User } from "lucide-react";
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

const CALLING_WINDOW_OPTIONS = [
  { value: "09:00-18:00 IST", label: "09:00-18:00 IST (Business Hours)" },
  { value: "09:00-12:00 IST", label: "09:00-12:00 IST (Morning)" },
  { value: "12:00-15:00 IST", label: "12:00-15:00 IST (Afternoon)" },
  { value: "15:00-18:00 IST", label: "15:00-18:00 IST (Evening)" },
  { value: "18:00-21:00 IST", label: "18:00-21:00 IST (Late Evening)" },
] as const;

export interface EnquiryFormData {
  name: string;
  phone: string;
  calling_window: string;
  budget: string;
  city: string;
  project_name: string;
}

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

interface EnquiryPageProps {
  onNavigate?: (path: string) => void;
}

export function EnquiryPage({ onNavigate }: EnquiryPageProps) {
  const [formData, setFormData] = useState<EnquiryFormData>(
    createInitialFormState
  );
  const [submitted, setSubmitted] = useState(false);

  const updateField = <K extends keyof EnquiryFormData>(
    key: K,
    value: EnquiryFormData[K]
  ) => {
    setSubmitted(false);
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData(createInitialFormState());
    setSubmitted(false);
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

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6 pt-6">
              {submitted && (
                <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>
                    Enquiry details captured in UI preview for{" "}
                    <strong>{formData.name || "Lead"}</strong>.
                  </span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="e.g., Aarav Sharma"
                    value={formData.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="e.g., +91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    required
                  />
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
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    name="city"
                    placeholder="e.g., Mumbai"
                    value={formData.city}
                    onChange={(e) => updateField("city", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    name="budget"
                    type="number"
                    min={0}
                    step={1}
                    placeholder="e.g., 7500000"
                    value={formData.budget}
                    onChange={(e) => updateField("budget", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="calling_window">Calling Window</Label>
                  <Select
                    id="calling_window"
                    name="calling_window"
                    value={formData.calling_window}
                    onChange={(e) =>
                      updateField("calling_window", e.target.value)
                    }
                  >
                    {CALLING_WINDOW_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </CardContent>

            <CardFooter className="mt-6 flex items-center justify-end gap-3 border-t pt-6">
              <Button type="button" variant="outline" onClick={handleReset}>
                Reset
              </Button>
              <Button type="submit">Submit Enquiry</Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}

export default EnquiryPage;
