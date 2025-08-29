import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Calculator, ChartLine, Home as HomeIcon, DollarSign, CreditCard, PiggyBank, Receipt, Percent, BarChart3, Scale, ArrowRightLeft, Trash2 } from "lucide-react";
import type { Calculation } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import CurrencySelector from "@/components/currency-selector";

const calculators = [
  {
    id: 'tvm',
    title: 'Time Value of Money',
    description: 'Calculate PV, FV, interest rates',
    icon: ChartLine,
    path: '/tvm',
    featured: true
  },
  {
    id: 'loan',
    title: 'Loan Calculator',
    description: 'Monthly payments & amortization',
    icon: HomeIcon,
    path: '/loan',
    featured: true
  },
  {
    id: 'currency',
    title: 'Currency Converter',
    description: 'Live exchange rates',
    icon: ArrowRightLeft,
    path: '/currency',
    featured: true
  },
  {
    id: 'compound-interest',
    title: 'Compound Interest',
    description: 'Growth over time',
    icon: Percent,
    path: '/compound-interest',
    featured: false
  },
  {
    id: 'credit-card',
    title: 'Credit Card Payoff',
    description: 'Pay off debt faster',
    icon: CreditCard,
    path: '/credit-card',
    featured: false
  },
  {
    id: 'retirement',
    title: '401K Calculator',
    description: 'Retirement planning',
    icon: PiggyBank,
    path: '/retirement',
    featured: false
  },
  {
    id: 'tip',
    title: 'Tip Calculator',
    description: 'Split bills easily',
    icon: Receipt,
    path: '/tip',
    featured: false
  },
  {
    id: 'apr',
    title: 'APR Calculator',
    description: 'True loan cost',
    icon: Percent,
    path: '/apr',
    featured: false
  },
  {
    id: 'roi',
    title: 'ROI Calculator',
    description: 'Investment returns',
    icon: BarChart3,
    path: '/roi',
    featured: false
  },
  {
    id: 'break-even',
    title: 'Break-Even',
    description: 'Business analysis',
    icon: Scale,
    path: '/break-even',
    featured: false
  }
];

export default function Home() {
  const { toast } = useToast();
  const { data: recentCalculations = [], isLoading } = useQuery<Calculation[]>({
    queryKey: ['/api/calculations'],
    refetchInterval: false,
  });

  const deleteCalculationMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/calculations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
      toast({
        title: "Calculation deleted",
        description: "The calculation has been removed from your history.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete calculation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDeleteCalculation = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    deleteCalculationMutation.mutate(id);
  };

  const featuredCalculators = calculators.filter(calc => calc.featured);
  const allCalculators = calculators.filter(calc => !calc.featured);

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-secondary">Cal-Art</h1>
          <div className="flex items-center space-x-2">
            <CurrencySelector />
            <Button variant="ghost" size="icon" data-testid="button-bookmark">
              <Calculator className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Welcome Section */}
        <div className="text-center py-6">
          <div className="mb-4">
            <Calculator className="h-12 w-12 text-primary mx-auto" />
          </div>
          <h2 className="text-lg font-semibold text-secondary mb-2" data-testid="text-welcome-title">
            Your Financial Calculator Suite
          </h2>
          <p className="text-sm text-muted-foreground" data-testid="text-welcome-subtitle">
            Professional tools for all your financial calculations
          </p>
        </div>

        {/* Quick Access Cards */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-secondary mb-3" data-testid="text-quick-access">
            Quick Access
          </h3>
          
          {featuredCalculators.map((calculator) => {
            const IconComponent = calculator.icon;
            return (
              <Link key={calculator.id} href={calculator.path}>
                <Card className="cursor-pointer hover:bg-accent hover:border-primary transition-all duration-200" data-testid={`card-calculator-${calculator.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-secondary" data-testid={`text-calculator-title-${calculator.id}`}>
                          {calculator.title}
                        </h4>
                        <p className="text-sm text-muted-foreground" data-testid={`text-calculator-description-${calculator.id}`}>
                          {calculator.description}
                        </p>
                      </div>
                      <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* All Calculators */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-secondary mb-3" data-testid="text-all-calculators">
            All Calculators
          </h3>
          
          <div className="grid grid-cols-2 gap-3">
            {allCalculators.map((calculator) => {
              const IconComponent = calculator.icon;
              return (
                <Link key={calculator.id} href={calculator.path}>
                  <Card className="cursor-pointer hover:bg-accent hover:border-primary transition-all duration-200 text-center" data-testid={`card-calculator-${calculator.id}`}>
                    <CardContent className="p-4">
                      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mx-auto mb-2">
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <h4 className="text-sm font-semibold text-secondary mb-1" data-testid={`text-calculator-title-${calculator.id}`}>
                        {calculator.title}
                      </h4>
                      <p className="text-xs text-muted-foreground" data-testid={`text-calculator-description-${calculator.id}`}>
                        {calculator.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Calculations */}
        <div className="space-y-3 pb-20">
          <h3 className="text-lg font-semibold text-secondary mb-3" data-testid="text-recent-calculations">
            Recent Calculations
          </h3>
          <div className="space-y-2">
            {isLoading ? (
              <div className="text-center py-4" data-testid="loading-recent-calculations">
                <p className="text-sm text-muted-foreground">Loading recent calculations...</p>
              </div>
            ) : recentCalculations.length === 0 ? (
              <Card data-testid="empty-recent-calculations">
                <CardContent className="p-4 text-center">
                  <Calculator className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recent calculations</p>
                  <p className="text-xs text-muted-foreground">Start using a calculator to see your history</p>
                </CardContent>
              </Card>
            ) : (
              recentCalculations.map((calculation) => (
                <Card key={calculation.id} data-testid={`card-recent-calculation-${calculation.id}`}>
                  <CardContent className="p-3">
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-secondary" data-testid={`text-calculation-title-${calculation.id}`}>
                          {calculation.title}
                        </p>
                        <p className="text-xs text-muted-foreground" data-testid={`text-calculation-type-${calculation.id}`}>
                          {calculation.calculatorType}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-semibold text-primary" data-testid={`text-calculation-result-${calculation.id}`}>
                          {typeof calculation.results === 'object' && calculation.results ? 
                            (calculation.results as any).primaryResult || 'Calculated' 
                            : 'Calculated'
                          }
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleDeleteCalculation(calculation.id, e)}
                          disabled={deleteCalculationMutation.isPending}
                          className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                          data-testid={`button-delete-calculation-${calculation.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
