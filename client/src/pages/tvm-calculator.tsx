import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import CalculatorLayout from "@/components/calculator-layout";
import CalculatorCard from "@/components/calculator-card";
import { calculateTvm, type TvmInputs, type TvmResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";

const tvmFormSchema = z.object({
  solveFor: z.enum(['fv', 'pv', 'rate', 'periods', 'payment']),
  presentValue: z.coerce.number().min(0).optional(),
  futureValue: z.coerce.number().min(0).optional(),
  interestRate: z.coerce.number().min(0).max(100).optional(),
  periods: z.coerce.number().min(0).optional(),
  payment: z.coerce.number().optional(),
  annuityDue: z.boolean().default(false),
});

type TvmFormData = z.infer<typeof tvmFormSchema>;

export default function TvmCalculator() {
  const [results, setResults] = useState<TvmResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { formatCurrency, getCurrencySymbol } = useCurrency();

  const form = useForm<TvmFormData>({
    resolver: zodResolver(tvmFormSchema),
    defaultValues: {
      solveFor: 'fv',
      presentValue: 0,
      futureValue: 0,
      interestRate: 0,
      periods: 0,
      payment: 0,
      annuityDue: false,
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

  function onSubmit(data: TvmFormData) {
    try {
      const inputs: Partial<TvmInputs> = {
        presentValue: data.presentValue || 0,
        futureValue: data.futureValue || 0,
        interestRate: data.interestRate || 0,
        periods: data.periods || 0,
        payment: data.payment || 0,
        annuityDue: data.annuityDue,
      };

      const calculationResults = calculateTvm(inputs, data.solveFor);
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
      calculatorType: 'tvm',
      title: `TVM: ${results.description}`,
      inputs: formData,
      results: {
        primaryResult: `${formatCurrency(results.calculatedValue)}`,
        ...results
      },
    });
  };

  return (
    <CalculatorLayout title="Time Value of Money" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Input Values">
            <FormField
              control={form.control}
              name="solveFor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Solve For:</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-solve-for">
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select what to calculate" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="fv">Future Value (FV)</SelectItem>
                      <SelectItem value="pv">Present Value (PV)</SelectItem>
                      <SelectItem value="rate">Interest Rate</SelectItem>
                      <SelectItem value="periods">Number of Periods</SelectItem>
                      <SelectItem value="payment">Payment (PMT)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 gap-4">
              <FormField
                control={form.control}
                name="presentValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Present Value (PV)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">{getCurrencySymbol()}</span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-present-value"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="futureValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Future Value (FV)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">{getCurrencySymbol()}</span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-future-value"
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
                    <FormLabel>Interest Rate (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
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
                name="periods"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Periods</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="12"
                        {...field}
                        data-testid="input-periods"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="payment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment (PMT)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">{getCurrencySymbol()}</span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-payment"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex items-center space-x-3">
              <Label className="text-sm font-medium">Annuity Type:</Label>
              <div className="flex bg-muted rounded-lg p-1">
                <Button
                  type="button"
                  variant={!form.watch('annuityDue') ? 'default' : 'ghost'}
                  size="sm"
                  className="text-xs"
                  onClick={() => form.setValue('annuityDue', false)}
                  data-testid="button-ordinary-annuity"
                >
                  Ordinary
                </Button>
                <Button
                  type="button"
                  variant={form.watch('annuityDue') ? 'default' : 'ghost'}
                  size="sm"
                  className="text-xs"
                  onClick={() => form.setValue('annuityDue', true)}
                  data-testid="button-annuity-due"
                >
                  Due
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Results">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter values above to see results</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4">
                <div className="text-center mb-4">
                  <p className="text-sm text-muted-foreground mb-1">Calculated Result</p>
                  <p className="text-3xl font-bold text-primary" data-testid="text-calculated-value">
                    ${results.calculatedValue.toLocaleString(undefined, { 
                      minimumFractionDigits: 2, 
                      maximumFractionDigits: 2 
                    })}
                  </p>
                  <p className="text-sm text-secondary" data-testid="text-result-description">
                    {results.description}
                  </p>
                </div>
                
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Field Calculated:</span>
                    <span className="font-medium" data-testid="text-calculated-field">
                      {results.calculatedField.toUpperCase()}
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
