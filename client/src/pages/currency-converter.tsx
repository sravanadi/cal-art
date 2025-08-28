import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import CalculatorLayout from "@/components/calculator-layout";
import CalculatorCard from "@/components/calculator-card";
import { Calculator, RefreshCw } from "lucide-react";

const currencies = [
  { code: 'USD', name: 'US Dollar' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'JPY', name: 'Japanese Yen' },
  { code: 'CAD', name: 'Canadian Dollar' },
  { code: 'AUD', name: 'Australian Dollar' },
  { code: 'CHF', name: 'Swiss Franc' },
  { code: 'CNY', name: 'Chinese Yuan' },
  { code: 'INR', name: 'Indian Rupee' },
  { code: 'MXN', name: 'Mexican Peso' }
];

const currencyFormSchema = z.object({
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  fromCurrency: z.string().min(1, "Please select a currency"),
  toCurrency: z.string().min(1, "Please select a currency"),
});

type CurrencyFormData = z.infer<typeof currencyFormSchema>;

interface ExchangeRateResponse {
  from: string;
  to: string;
  rate: number;
  lastUpdated: string;
}

export default function CurrencyConverter() {
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [exchangeRate, setExchangeRate] = useState<ExchangeRateResponse | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CurrencyFormData>({
    resolver: zodResolver(currencyFormSchema),
    defaultValues: {
      amount: 100,
      fromCurrency: 'USD',
      toCurrency: 'EUR',
    },
  });

  const watchedValues = form.watch();

  const { data: rateData, isLoading: isLoadingRate, refetch } = useQuery<ExchangeRateResponse>({
    queryKey: ['/api/exchange-rates', watchedValues.fromCurrency, watchedValues.toCurrency],
    queryFn: async () => {
      const params = new URLSearchParams({
        from: watchedValues.fromCurrency,
        to: watchedValues.toCurrency
      });
      const response = await fetch(`/api/exchange-rates?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates');
      }
      return response.json();
    },
    enabled: !!(watchedValues.fromCurrency && watchedValues.toCurrency && watchedValues.fromCurrency !== watchedValues.toCurrency),
    refetchInterval: 60000, // Refresh every minute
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

  function onSubmit(data: CurrencyFormData) {
    if (!rateData) {
      toast({
        title: "Exchange rate not available",
        description: "Please wait for the exchange rate to load.",
        variant: "destructive",
      });
      return;
    }

    const converted = data.amount * rateData.rate;
    setConvertedAmount(converted);
    setExchangeRate(rateData);
  }

  const handleSave = () => {
    if (!convertedAmount || !exchangeRate) {
      toast({
        title: "No calculation to save",
        description: "Please convert a currency first.",
        variant: "destructive",
      });
      return;
    }

    const formData = form.getValues();
    saveCalculationMutation.mutate({
      calculatorType: 'currency',
      title: `${formData.amount} ${formData.fromCurrency} to ${formData.toCurrency}`,
      inputs: { ...formData, exchangeRate: exchangeRate.rate },
      results: {
        primaryResult: `${convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${formData.toCurrency}`,
        convertedAmount,
        exchangeRate: exchangeRate.rate,
        lastUpdated: exchangeRate.lastUpdated
      },
    });
  };

  return (
    <CalculatorLayout title="Currency Converter" onSave={handleSave}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <CalculatorCard title="Currency Conversion">
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="100.00"
                        {...field}
                        data-testid="input-amount"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="fromCurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From Currency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-from-currency">
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code}>
                            {currency.code} - {currency.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="toCurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To Currency</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} data-testid="select-to-currency">
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.code} value={currency.code}>
                            {currency.code} - {currency.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {rateData && (
                <div className="flex items-center justify-between p-3 bg-accent rounded-lg">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Exchange Rate:</span>
                    <span className="font-medium ml-2" data-testid="text-exchange-rate">
                      1 {rateData.from} = {rateData.rate.toFixed(4)} {rateData.to}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => refetch()}
                    disabled={isLoadingRate}
                    data-testid="button-refresh-rate"
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoadingRate ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isLoadingRate || !rateData}
              data-testid="button-convert"
            >
              {isLoadingRate ? 'Loading Rate...' : 'Convert'}
            </Button>
          </CalculatorCard>
        </form>
      </Form>

      <CalculatorCard title="Conversion Result">
        {!convertedAmount ? (
          <div className="text-center py-8" data-testid="empty-results">
            <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Enter amount and currencies above to see conversion</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="conversion-results">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-sm text-muted-foreground mb-1">Converted Amount</p>
                <p className="text-3xl font-bold text-primary" data-testid="text-converted-amount">
                  {convertedAmount.toLocaleString(undefined, { 
                    minimumFractionDigits: 2, 
                    maximumFractionDigits: 2 
                  })} {watchedValues.toCurrency}
                </p>
                <p className="text-sm text-secondary mt-2" data-testid="text-conversion-summary">
                  {watchedValues.amount} {watchedValues.fromCurrency} = {convertedAmount.toFixed(2)} {watchedValues.toCurrency}
                </p>
              </CardContent>
            </Card>

            {exchangeRate && (
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Exchange Rate:</span>
                      <span className="font-medium" data-testid="text-rate-details">
                        1 {exchangeRate.from} = {exchangeRate.rate.toFixed(4)} {exchangeRate.to}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Updated:</span>
                      <span className="font-medium" data-testid="text-last-updated">
                        {exchangeRate.lastUpdated}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </CalculatorCard>
    </CalculatorLayout>
  );
}
