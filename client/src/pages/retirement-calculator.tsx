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
import { Calculator } from "lucide-react";

const retirementFormSchema = z.object({
  currentAge: z.coerce.number().min(18).max(90, "Current age must be between 18 and 90"),
  retirementAge: z.coerce.number().min(50).max(100, "Retirement age must be between 50 and 100"),
  annualContribution: z.coerce.number().min(0, "Annual contribution cannot be negative"),
  employerMatch: z.coerce.number().min(0).max(100, "Employer match must be between 0 and 100"),
  expectedReturn: z.coerce.number().min(0).max(20, "Expected return must be between 0 and 20"),
  currentBalance: z.coerce.number().min(0, "Current balance cannot be negative"),
});

type RetirementFormData = z.infer<typeof retirementFormSchema>;

interface RetirementResults {
  estimatedBalance: number;
  totalContributions: number;
  employerContributions: number;
  investmentGrowth: number;
  yearsToRetirement: number;
}

export default function RetirementCalculator() {
  const [results, setResults] = useState<RetirementResults | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RetirementFormData>({
    resolver: zodResolver(retirementFormSchema),
    defaultValues: {
      currentAge: 30,
      retirementAge: 65,
      annualContribution: 5000,
      employerMatch: 50,
      expectedReturn: 7,
      currentBalance: 0,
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

  function calculateRetirement(data: RetirementFormData): RetirementResults {
    const yearsToRetirement = data.retirementAge - data.currentAge;
    const annualReturn = data.expectedReturn / 100;
    const employerMatchDecimal = data.employerMatch / 100;
    
    // Calculate future value of current balance
    const currentBalanceFV = data.currentBalance * Math.pow(1 + annualReturn, yearsToRetirement);
    
    // Calculate future value of annual contributions
    const totalAnnualContribution = data.annualContribution;
    const employerAnnualContribution = data.annualContribution * employerMatchDecimal;
    const combinedAnnualContribution = totalAnnualContribution + employerAnnualContribution;
    
    const contributionsFV = combinedAnnualContribution * 
      ((Math.pow(1 + annualReturn, yearsToRetirement) - 1) / annualReturn);
    
    const estimatedBalance = currentBalanceFV + contributionsFV;
    const totalContributions = data.annualContribution * yearsToRetirement;
    const employerContributions = employerAnnualContribution * yearsToRetirement;
    const investmentGrowth = estimatedBalance - data.currentBalance - totalContributions - employerContributions;

    return {
      estimatedBalance,
      totalContributions,
      employerContributions,
      investmentGrowth,
      yearsToRetirement,
    };
  }

  function onSubmit(data: RetirementFormData) {
    try {
      if (data.retirementAge <= data.currentAge) {
        toast({
          title: "Invalid Ages",
          description: "Retirement age must be greater than current age.",
          variant: "destructive",
        });
        return;
      }

      const calculationResults = calculateRetirement(data);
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
      calculatorType: 'retirement',
      title: `401K: ${results.yearsToRetirement} years to retirement`,
      inputs: formData,
      results: {
        primaryResult: `$${results.estimatedBalance.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`,
        ...results
      },
    });
  };

  return (
    <CalculatorLayout title="401K / Retirement Calculator" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Retirement Planning">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="currentAge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Age</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="30"
                          {...field}
                          data-testid="input-current-age"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="retirementAge"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Retirement Age</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="65"
                          {...field}
                          data-testid="input-retirement-age"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="currentBalance"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Current 401K Balance</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...field}
                          data-testid="input-current-balance"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="annualContribution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Annual Contribution</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          type="number"
                          placeholder="5,000"
                          className="pl-8"
                          {...field}
                          data-testid="input-annual-contribution"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="employerMatch"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employer Match (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="50"
                          className="pr-8"
                          {...field}
                          data-testid="input-employer-match"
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
                name="expectedReturn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expected Annual Return (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="number"
                          step="0.1"
                          placeholder="7.0"
                          className="pr-8"
                          {...field}
                          data-testid="input-expected-return"
                        />
                        <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">%</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" className="w-full" data-testid="button-calculate">
              Calculate Retirement
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Retirement Projection">
        {!results ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter retirement details above to see projections</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="calculation-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Estimated Retirement Balance</p>
                <p className="text-3xl font-bold text-primary" data-testid="text-estimated-balance">
                  ${results.estimatedBalance.toLocaleString(undefined, { 
                    minimumFractionDigits: 0, 
                    maximumFractionDigits: 0 
                  })}
                </p>
                <p className="text-sm text-secondary mt-1" data-testid="text-years-to-retirement">
                  After {results.yearsToRetirement} years
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Your Contributions:</span>
                    <span className="font-medium" data-testid="text-total-contributions">
                      ${results.totalContributions.toLocaleString(undefined, { 
                        minimumFractionDigits: 0, 
                        maximumFractionDigits: 0 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Employer Match:</span>
                    <span className="font-medium text-green-600" data-testid="text-employer-contributions">
                      ${results.employerContributions.toLocaleString(undefined, { 
                        minimumFractionDigits: 0, 
                        maximumFractionDigits: 0 
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Investment Growth:</span>
                    <span className="font-medium text-blue-600" data-testid="text-investment-growth">
                      ${results.investmentGrowth.toLocaleString(undefined, { 
                        minimumFractionDigits: 0, 
                        maximumFractionDigits: 0 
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
