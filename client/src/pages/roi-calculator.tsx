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
import { calculateRoi, type RoiInputs, type RoiResults } from "@/lib/calculations";
import { Calculator, TrendingUp, TrendingDown } from "lucide-react";

const roiFormSchema = z.object({
  initialInvestment: z.coerce.number().min(0.01, "Initial investment must be greater than 0"),
  finalValue: z.coerce.number().min(0, "Final value cannot be negative"),
  additionalCosts: z.coerce.number().min(0, "Additional costs cannot be negative"),
});

type RoiFormData = z.infer<typeof roiFormSchema>;

export default function RoiCalculator() {
  const [results, setResults] = useState<RoiResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RoiFormData>({
    resolver: zodResolver(roiFormSchema),
    defaultValues: {
      initialInvestment: 10000,
      finalValue: 12000,
      additionalCosts: 0,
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

  function onSubmit(data: RoiFormData) {
    try {
      const inputs: RoiInputs = {
        initialInvestment: data.initialInvestment,
        finalValue: data.finalValue,
        additionalCosts: data.additionalCosts,
      };

      const calculationResults = calculateRoi(inputs);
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
      calculatorType: 'roi',
      title: `ROI: $${formData.initialInvestment.toLocaleString()} investment`,
      inputs: formData,
      results: {
        primaryResult: `${results.roiPercentage > 0 ? '+' : ''}${results.roiPercentage.toFixed(2)}%`,
        ...results
      },
    });
  };

  const isPositiveRoi = results && results.roiPercentage >= 0;
  const RoiIcon = results ? (isPositiveRoi ? TrendingUp : TrendingDown) : Calculator;
  const roiColor = results ? (isPositiveRoi ? "text-green-600" : "text-red-600") : "text-primary";

  return (
    <CalculatorLayout title="ROI Calculator" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Investment Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="initialInvestment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Investment</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="10,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-initial-investment"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="finalValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Final Value</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="12,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-final-value"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="additionalCosts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Costs (Fees, Taxes, etc.)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0"
                          className="pl-8"
                          {...field}
                          data-testid="input-additional-costs"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate ROI
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="ROI Results">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter investment details above to calculate ROI</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <RoiIcon className={`h-6 w-6 ${roiColor} mr-2`} />
                  <p className="text-sm text-muted-foreground">Return on Investment</p>
                </div>
                <p className={`text-3xl font-bold ${roiColor}`} data-testid="text-roi-percentage">
                  {results.roiPercentage > 0 ? '+' : ''}{results.roiPercentage.toFixed(2)}%
                </p>
                <p className="text-sm text-secondary mt-1" data-testid="text-roi-status">
                  {isPositiveRoi ? 'Profitable Investment' : 'Loss on Investment'}
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">
                    {results.netProfit >= 0 ? 'Net Profit' : 'Net Loss'}
                  </p>
                  <p className={`text-2xl font-bold ${results.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`} data-testid="text-net-profit">
                    {results.netProfit >= 0 ? '+' : ''}${results.netProfit.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Initial Investment:</span>
                    <span className="font-medium" data-testid="text-initial-breakdown">
                      ${form.watch('initialInvestment').toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Additional Costs:</span>
                    <span className="font-medium" data-testid="text-costs-breakdown">
                      ${form.watch('additionalCosts').toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Cost Basis:</span>
                    <span className="font-medium" data-testid="text-total-cost-basis">
                      ${results.totalCostBasis.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Final Value:</span>
                    <span className="font-medium" data-testid="text-final-value-breakdown">
                      ${form.watch('finalValue').toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-medium">
                    <span className="text-muted-foreground">Total Gain/Loss:</span>
                    <span className={results.totalGain >= 0 ? 'text-green-600' : 'text-red-600'} data-testid="text-total-gain">
                      {results.totalGain >= 0 ? '+' : ''}${results.totalGain.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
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
