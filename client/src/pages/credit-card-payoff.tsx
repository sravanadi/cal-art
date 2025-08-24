import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import CalculatorLayout from "@/components/calculator-layout";
import CalculatorCard from "@/components/calculator-card";
import { calculateCreditCardPayoff, type CreditCardInputs, type CreditCardResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";

const creditCardFormSchema = z.object({
  balance: z.coerce.number().min(1, "Balance must be greater than 0"),
  interestRate: z.coerce.number().min(0).max(100, "Interest rate must be between 0 and 100"),
  monthlyPayment: z.coerce.number().min(1, "Monthly payment must be greater than 0"),
});

type CreditCardFormData = z.infer<typeof creditCardFormSchema>;

export default function CreditCardPayoff() {
  const [results, setResults] = useState<CreditCardResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CreditCardFormData>({
    resolver: zodResolver(creditCardFormSchema),
    defaultValues: {
      balance: 5000,
      interestRate: 18.99,
      monthlyPayment: 200,
    },
  });

  const saveCalculationMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/calculations', data);
    },
    onSuccess: () => {
      toast({ title: "Calculation saved successfully!" });
      queryClient.invalidateQueries({ queryKey: ['/api/calculations'] });
    },
    onError: () => {
      toast({ 
        title: "Failed to save calculation", 
        variant: "destructive" 
      });
    },
  });

  function onSubmit(data: CreditCardFormData) {
    try {
      const inputs: CreditCardInputs = {
        balance: data.balance,
        interestRate: data.interestRate,
        monthlyPayment: data.monthlyPayment,
      };

      // Check if payment is sufficient to pay off the debt
      const monthlyInterest = (data.interestRate / 100) / 12 * data.balance;
      if (data.monthlyPayment <= monthlyInterest) {
        toast({
          title: "Payment Too Low",
          description: "Monthly payment must be greater than the monthly interest to pay off the debt.",
          variant: "destructive",
        });
        return;
      }

      const calculationResults = calculateCreditCardPayoff(inputs);
      setResults(calculationResults);
    } catch (error) {
      toast({
        title: "Calculation Error",
        description: "Please check your input values and try again.",
        variant: "destructive",
      });
    }
  }

  const handleSave = () => {
    if (!results) {
      toast({
        title: "No calculation to save",
        description: "Please calculate a result first.",
        variant: "destructive",
      });
      return;
    }

    const formData = form.getValues();
    saveCalculationMutation.mutate({
      calculatorType: 'credit-card',
      title: `Credit Card Payoff: $${formData.balance.toLocaleString()} balance`,
      inputs: formData,
      results: {
        primaryResult: `${Math.ceil(results.timeToPayoff)} months`,
        ...results
      },
    });
  };

  const formatMonths = (months: number) => {
    const years = Math.floor(months / 12);
    const remainingMonths = Math.ceil(months % 12);
    
    if (years === 0) {
      return `${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}`;
    } else if (remainingMonths === 0) {
      return `${years} year${years !== 1 ? 's' : ''}`;
    } else {
      return `${years} year${years !== 1 ? 's' : ''}, ${remainingMonths} month${remainingMonths !== 1 ? 's' : ''}`;
    }
  };

  return (
    <CalculatorLayout title="Credit Card Payoff" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Credit Card Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="balance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current Balance</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="5,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-balance"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (APR)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="18.99"
                          className="pr-8"
                          {...field}
                          data-testid="input-interest-rate"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">%</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="monthlyPayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Payment</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="200"
                          className="pl-8"
                          {...field}
                          data-testid="input-monthly-payment"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate Payoff
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Payoff Summary">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter credit card details above to see payoff timeline</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Time to Pay Off</p>
                <p className="text-2xl font-bold text-primary" data-testid="text-payoff-time">
                  {formatMonths(results.timeToPayoff)}
                </p>
                <p className="text-sm text-secondary mt-1" data-testid="text-payoff-months">
                  ({Math.ceil(results.timeToPayoff)} payments)
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Interest Paid:</span>
                      <span className="font-medium text-red-600" data-testid="text-total-interest">
                        ${results.totalInterestPaid.toLocaleString(undefined, { 
                          minimumFractionDigits: 2, 
                          maximumFractionDigits: 2 
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Amount Paid:</span>
                      <span className="font-medium" data-testid="text-total-amount">
                        ${results.totalAmountPaid.toLocaleString(undefined, { 
                          minimumFractionDigits: 2, 
                          maximumFractionDigits: 2 
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-muted-foreground">Interest as % of Balance:</span>
                      <span className="font-medium text-orange-600" data-testid="text-interest-percentage">
                        {((results.totalInterestPaid / form.getValues().balance) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </CalculatorCard>
    </CalculatorLayout>
  );
}
