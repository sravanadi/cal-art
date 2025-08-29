import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCurrency, currencies } from "@/contexts/currency-context";

export default function CurrencySelector() {
  const { selectedCurrency, setSelectedCurrency } = useCurrency();

  return (
    <Select 
      value={selectedCurrency.code} 
      onValueChange={(value) => {
        const currency = currencies.find(c => c.code === value);
        if (currency) {
          setSelectedCurrency(currency);
        }
      }}
    >
      <SelectTrigger className="w-20 h-8 text-xs" data-testid="select-currency">
        <SelectValue placeholder={selectedCurrency.code} />
      </SelectTrigger>
      <SelectContent>
        {currencies.map((currency) => (
          <SelectItem key={currency.code} value={currency.code}>
            {currency.symbol} {currency.code}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}