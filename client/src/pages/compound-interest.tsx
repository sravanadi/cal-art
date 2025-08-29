import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import CalculatorLayout from "@/components/calculator-layout";
import CalculatorCard from "@/components/calculator-card";
import { calculateCompoundInterest, type CompoundInterestInputs, type CompoundInterestResults } from "@/lib/calculations";
import { Calculator } from "lucide-react";
import { useCurrency } from "@/contexts/currency-context";

const compoundFormSchema = z.object({
  principal: z.coerce.number().min(1, "Principal must be greater than 0"),
  annualRate: z.coerce.number().min(0).max(100, "Interest rate must be between 0 and 100"),
  timeYears: z.coerce.number().min(1, "Time must be at least 1 year"),
  compoundingFrequency: z.coerce.number().min(1, "Compounding frequency must be at least 1"),
  monthlyContribution: z.coerce.number().min(0, "Monthly contribution cannot be negative"),
});

type CompoundFormData = z.infer<typeof compoundFormSchema>;

export default function CompoundInterest() {
  const [results, setResults] = useState<CompoundInterestResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { formatCurrency, getCurrencySymbol } = useCurrency();

  const form = useForm<CompoundFormData>({
    resolver: zodResolver(compoundFormSchema),
    defaultValues: {
      principal: 10000,
      annualRate: 7,
      timeYears: 10,
      compoundingFrequency: 12,
      monthlyContribution: 0,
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

  function onSubmit(data: CompoundFormData) {
    try {
      const inputs: CompoundInterestInputs = {
        principal: data.principal,
        annualRate: data.annualRate,
        timeYears: data.timeYears,
        compoundingFrequency: data.compoundingFrequency,
        monthlyContribution: data.monthlyContribution,
      };

      const calculationResults = calculateCompoundInterest(inputs);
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
      calculatorType: 'compound-interest',
      title: `Compound Interest: $${formData.principal.toLocaleString()} over ${formData.timeYears} years`,
      inputs: formData,
      results: {
        primaryResult: `$${results.futureValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        ...results
      },
    });
  };

  return (
    <CalculatorLayout title="Compound Interest" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Investment Details">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="principal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Principal Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">{getCurrencySymbol()}</span>
                        <Input
                          type="number"
                          placeholder="10,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-principal"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="annualRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Interest Rate</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="7.00"
                          className="pr-8"
                          {...field}
                          data-testid="input-annual-rate"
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
                name="timeYears"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time Period (Years)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="10"
                        {...field}
                        data-testid="input-time-years"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="compoundingFrequency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Compounding Frequency</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()} data-testid="select-compounding-frequency">
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select compounding frequency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">Annually</SelectItem>
                        <SelectItem value="2">Semi-annually</SelectItem>
                        <SelectItem value="4">Quarterly</SelectItem>
                        <SelectItem value="12">Monthly</SelectItem>
                        <SelectItem value="365">Daily</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="monthlyContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Contribution</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">{getCurrencySymbol()}</span>
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="pl-8"
                          {...field}
                          data-testid="input-monthly-contribution"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate Growth
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Growth Results">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter investment details above to see growth projection</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Future Value</p>
                <p className="text-3xl font-bold text-primary" data-testid="text-future-value">
                  ${results.futureValue.toLocaleString(undefined, { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })}
                </p>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 gap-3">
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Contributions:</span>
                      <span className="font-medium" data-testid="text-total-contributions">
                        ${results.totalContributions.toLocaleString(undefined, { 
                          minimumFractionDigits: 2, 
                          maximumFractionDigits: 2 
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Interest Earned:</span>
                      <span className="font-medium text-green-600" data-testid="text-interest-earned">
                        ${results.interestEarned.toLocaleString(undefined, { 
                          minimumFractionDigits: 2, 
                          maximumFractionDigits: 2 
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t">
                      <span className="text-muted-foreground">Growth Percentage:</span>
                      <span className="font-medium text-primary" data-testid="text-growth-percentage">
                        {((results.interestEarned / results.totalContributions) * 100).toFixed(2)}%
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
