import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CalculatorCardProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export default function CalculatorCard({ title, children, className = "" }: CalculatorCardProps) {
  return (
    <Card className={`bg-muted border-border ${className}`}>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-secondary">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {children}
      </CardContent>
    </Card>
  );
}
