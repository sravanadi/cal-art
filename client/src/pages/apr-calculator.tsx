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
import { calculateApr, type AprInputs, type AprResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";

const aprFormSchema = z.object({
  loanAmount: z.coerce.number().min(1, "Loan amount must be greater than 0"),
  fees: z.coerce.number().min(0, "Fees cannot be negative"),
  interestRate: z.coerce.number().min(0).max(100, "Interest rate must be between 0 and 100"),
  termMonths: z.coerce.number().min(1, "Term must be at least 1 month"),
});

type AprFormData = z.infer<typeof aprFormSchema>;

export default function AprCalculator() {
  const [results, setResults] = useState<AprResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AprFormData>({
    resolver: zodResolver(aprFormSchema),
    defaultValues: {
      loanAmount: 10000,
      fees: 500,
      interestRate: 8.5,
      termMonths: 36,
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

  function onSubmit(data: AprFormData) {
    try {
      const inputs: AprInputs = {
        loanAmount: data.loanAmount,
        fees: data.fees,
        interestRate: data.interestRate,
        termMonths: data.termMonths,
      };

      const calculationResults = calculateApr(inputs);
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
      calculatorType: 'apr',
      title: `APR: $${formData.loanAmount.toLocaleString()} loan with ${formData.fees > 0 ? '$' + formData.fees.toLocaleString() + ' fees' : 'no fees'}`,
      inputs: formData,
      results: {
        primaryResult: `${results.effectiveApr.toFixed(2)}% APR`,
        ...results
      },
    });
  };

  return (
    <CalculatorLayout title="APR Calculator" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Loan Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="10,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-loan-amount"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fees"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Fees</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="500"
                          className="pl-8"
                          {...field}
                          data-testid="input-fees"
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
                    <FormLabel>Stated Interest Rate</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="8.50"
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
                name="termMonths"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Term (Months)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="36"
                        {...field}
                        data-testid="input-term-months"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate APR
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="APR Results">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter loan details above to calculate effective APR</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Effective APR</p>
                <p className="text-3xl font-bold text-primary" data-testid="text-effective-apr">
                  {results.effectiveApr.toFixed(2)}%
                </p>
                <p className="text-sm text-secondary mt-1" data-testid="text-stated-rate">
                  vs {form.watch('interestRate')}% stated rate
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Monthly Payment</p>
                  <p className="text-lg font-semibold text-secondary" data-testid="text-monthly-payment">
                    ${results.monthlyPayment.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Total Cost</p>
                  <p className="text-lg font-semibold text-secondary" data-testid="text-total-cost">
                    ${results.totalCost.toLocaleString(undefined, { 
                      minimumFractionDigits: 0, 
                      maximumFractionDigits: 0 
                    })}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Loan Amount:</span>
                    <span className="font-medium" data-testid="text-loan-amount-breakdown">
                      ${form.watch('loanAmount').toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Fees:</span>
                    <span className="font-medium text-red-600" data-testid="text-total-fees">
                      ${results.totalFees.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Net Amount Received:</span>
                    <span className="font-medium" data-testid="text-net-amount">
                      ${(form.watch('loanAmount') - results.totalFees).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-muted-foreground">APR Difference:</span>
                    <span className="font-medium text-orange-600" data-testid="text-apr-difference">
                      +{(results.effectiveApr - form.watch('interestRate')).toFixed(2)}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CalculatorCard>
    </CalculatorLayout>
  );
}
