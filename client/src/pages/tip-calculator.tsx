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
import { calculateTip, type TipInputs, type TipResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";

const tipFormSchema = z.object({
  billAmount: z.coerce.number().min(0.01, "Bill amount must be greater than 0"),
  tipPercentage: z.coerce.number().min(0).max(100, "Tip percentage must be between 0 and 100"),
  splitBetween: z.coerce.number().min(1, "Must split between at least 1 person"),
});

type TipFormData = z.infer<typeof tipFormSchema>;

const commonTipPercentages = [15, 18, 20, 22, 25];

export default function TipCalculator() {
  const [results, setResults] = useState<TipResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<TipFormData>({
    resolver: zodResolver(tipFormSchema),
    defaultValues: {
      billAmount: 50,
      tipPercentage: 20,
      splitBetween: 1,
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

  function onSubmit(data: TipFormData) {
    try {
      const inputs: TipInputs = {
        billAmount: data.billAmount,
        tipPercentage: data.tipPercentage,
        splitBetween: data.splitBetween,
      };

      const calculationResults = calculateTip(inputs);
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
      calculatorType: 'tip',
      title: `Tip: $${formData.billAmount} bill with ${formData.tipPercentage}% tip`,
      inputs: formData,
      results: {
        primaryResult: `$${results.tipAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tip`,
        ...results
      },
    });
  };

  const setTipPercentage = (percentage: number) => {
    form.setValue('tipPercentage', percentage);
    // Automatically calculate when tip percentage is changed
    const currentValues = form.getValues();
    const inputs: TipInputs = {
      billAmount: currentValues.billAmount,
      tipPercentage: percentage,
      splitBetween: currentValues.splitBetween,
    };
    const calculationResults = calculateTip(inputs);
    setResults(calculationResults);
  };

  return (
    <CalculatorLayout title="Tip Calculator" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Bill Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="billAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bill Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="50.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-bill-amount"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tipPercentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tip Percentage</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="20.0"
                          className="pr-8"
                          {...field}
                          data-testid="input-tip-percentage"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">%</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quick tip percentage buttons */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-secondary">Quick Select:</p>
                <div className="flex flex-wrap gap-2">
                  {commonTipPercentages.map((percentage) => (
                    <Button
                      key={percentage}
                      type="button"
                      variant={form.watch('tipPercentage') === percentage ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTipPercentage(percentage)}
                      data-testid={`button-tip-${percentage}`}
                    >
                      {percentage}%
                    </Button>
                  ))}
                </div>
              </div>

              <FormField
                control={form.control}
                name="splitBetween"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Split Between (People)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="1"
                        {...field}
                        data-testid="input-split-between"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate Tip
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Tip Breakdown">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter bill details above to calculate tip</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <div className="grid grid-cols-1 gap-3">
              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Tip Amount</p>
                  <p className="text-2xl font-bold text-primary" data-testid="text-tip-amount">
                    ${results.tipAmount.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-muted-foreground mb-1">Total Bill</p>
                  <p className="text-2xl font-bold text-secondary" data-testid="text-total-bill">
                    ${results.totalBill.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </p>
                </CardContent>
              </Card>

              {form.watch('splitBetween') > 1 && (
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground mb-1">Per Person</p>
                    <p className="text-2xl font-bold text-green-600" data-testid="text-per-person">
                      ${results.perPersonAmount.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1" data-testid="text-split-details">
                      Split {form.watch('splitBetween')} ways
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            <Card>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Bill Amount:</span>
                    <span className="font-medium" data-testid="text-bill-breakdown">
                      ${form.watch('billAmount').toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tip ({form.watch('tipPercentage')}%):</span>
                    <span className="font-medium" data-testid="text-tip-breakdown">
                      ${results.tipAmount.toLocaleString(undefined, { 
                        minimumFractionDigits: 2, 
                        maximumFractionDigits: 2 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-border font-medium">
                    <span>Total:</span>
                    <span data-testid="text-total-breakdown">
                      ${results.totalBill.toLocaleString(undefined, { 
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
