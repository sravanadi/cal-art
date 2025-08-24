import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Bookmark } from "lucide-react";
import { Link } from "wouter";

interface CalculatorLayoutProps {
  title: string;
  children: ReactNode;
  onSave?: () => void;
  showSave?: boolean;
}

export default function CalculatorLayout({ 
  title, 
  children, 
  onSave, 
  showSave = true 
}: CalculatorLayoutProps) {
  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-secondary" data-testid="text-page-title">
              {title}
            </h1>
          </div>
          {showSave && (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={onSave}
              data-testid="button-save"
            >
              <Bookmark className="h-5 w-5" />
            </Button>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="p-4 space-y-4">
        {children}
        <div className="pb-20"></div>
      </div>
    </div>
  );
}
