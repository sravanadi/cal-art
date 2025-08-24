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
import { calculateBreakEven, type BreakEvenInputs, type BreakEvenResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";

const breakEvenFormSchema = z.object({
  fixedCosts: z.coerce.number().min(0, "Fixed costs cannot be negative"),
  variableCostPerUnit: z.coerce.number().min(0, "Variable cost per unit cannot be negative"),
  salesPricePerUnit: z.coerce.number().min(0.01, "Sales price per unit must be greater than 0"),
  targetProfit: z.coerce.number().min(0, "Target profit cannot be negative").optional(),
});

type BreakEvenFormData = z.infer<typeof breakEvenFormSchema>;

export default function BreakEvenCalculator() {
  const [results, setResults] = useState<BreakEvenResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<BreakEvenFormData>({
    resolver: zodResolver(breakEvenFormSchema),
    defaultValues: {
      fixedCosts: 50000,
      variableCostPerUnit: 15,
      salesPricePerUnit: 25,
      targetProfit: 0,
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

  function onSubmit(data: BreakEvenFormData) {
    try {
      if (data.salesPricePerUnit <= data.variableCostPerUnit) {
        toast({
          title: "Invalid Pricing",
          description: "Sales price must be greater than variable cost per unit to be profitable.",
          variant: "destructive",
        });
        return;
      }

      const inputs: BreakEvenInputs = {
        fixedCosts: data.fixedCosts,
        variableCostPerUnit: data.variableCostPerUnit,
        salesPricePerUnit: data.salesPricePerUnit,
        targetProfit: data.targetProfit || 0,
      };

      const calculationResults = calculateBreakEven(inputs);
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
      calculatorType: 'break-even',
      title: `Break-Even: ${Math.ceil(results.breakEvenUnits).toLocaleString()} units needed`,
      inputs: formData,
      results: {
        primaryResult: `${Math.ceil(results.breakEvenUnits).toLocaleString()} units`,
        ...results
      },
    });
  };

  return (
    <CalculatorLayout title="Break-Even Calculator" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Business Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="fixedCosts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fixed Costs (Monthly)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="50,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-fixed-costs"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="variableCostPerUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Variable Cost Per Unit</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="15.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-variable-cost"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="salesPricePerUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sales Price Per Unit</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="25.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-sales-price"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="targetProfit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Profit (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...field}
                          data-testid="input-target-profit"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate Break-Even
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Break-Even Analysis">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter business details above to calculate break-even point</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Break-Even Point</p>
                <p className="text-3xl font-bold text-primary" data-testid="text-break-even-units">
                  {Math.ceil(results.breakEvenUnits).toLocaleString()}
                </p>
                <p className="text-sm text-secondary mt-1" data-testid="text-break-even-label">
                  units per month
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Break-Even Revenue</p>
                  <p className="text-lg font-semibold text-secondary" data-testid="text-break-even-revenue">
                    ${results.breakEvenRevenue.toLocaleString(undefined, { 
                      minimumFractionDigits: 0, 
                      maximumFractionDigits: 0 
                    })}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 text-center">
                  <p className="text-xs text-muted-foreground mb-1">Contribution Margin</p>
                  <p className="text-lg font-semibold text-secondary" data-testid="text-contribution-margin">
                    ${results.contributionMargin.toFixed(2)}
                  </p>
                </CardContent>
              </Card>
            </div>

            {form.watch('targetProfit') && form.watch('targetProfit')! > 0 && results.unitsForTargetProfit && (
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-secondary mb-3">Target Profit Analysis</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Units for Target Profit:</span>
                      <span className="font-medium" data-testid="text-target-profit-units">
                        {Math.ceil(results.unitsForTargetProfit).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Revenue for Target Profit:</span>
                      <span className="font-medium" data-testid="text-target-profit-revenue">
                        ${results.revenueForTargetProfit?.toLocaleString(undefined, { 
                          minimumFractionDigits: 0, 
                          maximumFractionDigits: 0 
                        })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fixed Costs:</span>
                    <span className="font-medium" data-testid="text-fixed-costs-breakdown">
                      ${form.watch('fixedCosts').toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Variable Cost per Unit:</span>
                    <span className="font-medium" data-testid="text-variable-cost-breakdown">
                      ${form.watch('variableCostPerUnit').toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sales Price per Unit:</span>
                    <span className="font-medium" data-testid="text-sales-price-breakdown">
                      ${form.watch('salesPricePerUnit').toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="text-muted-foreground">Contribution Margin Ratio:</span>
                    <span className="font-medium text-primary" data-testid="text-contribution-margin-ratio">
                      {(results.contributionMarginRatio * 100).toFixed(1)}%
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
