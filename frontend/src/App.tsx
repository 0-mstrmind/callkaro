import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { AdminPage } from "@/pages/AdminPage";
import { EnquiryPage } from "@/pages/EnquiryPage";

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (to: string) => {
    if (to === pathname) return;
    window.history.pushState({}, "", to);
    setPathname(to);
  };

  if (pathname === "/enquiry" || pathname === "/enquiry/") {
    return <EnquiryPage onNavigate={navigate} />;
  }

  if (pathname === "/admin" || pathname === "/admin/") {
    return <AdminPage onNavigate={navigate} />;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center text-foreground">
      <h1 className="text-3xl font-bold tracking-tight">CallKaro Frontend</h1>
      <p className="text-muted-foreground">
        React + TypeScript + Tailwind CSS + shadcn/ui powered by Bun
      </p>
      <div className="flex items-center gap-3">
        <Button onClick={() => navigate("/enquiry")}>Open Enquiry Form</Button>
        <Button variant="outline" onClick={() => navigate("/admin")}>
          Admin Panel
        </Button>
      </div>
    </main>
  );
}

export default App;
