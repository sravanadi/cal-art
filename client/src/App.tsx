import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CurrencyProvider } from "@/contexts/currency-context";
import NotFound from "./pages/not-found";
import Home from "./pages/home";
import TvmCalculator from "./pages/tvm-calculator";
import LoanCalculator from "./pages/loan-calculator";
import CurrencyConverter from "./pages/currency-converter";
import CompoundInterest from "./pages/compound-interest";
import CreditCardPayoff from "./pages/credit-card-payoff";
import RetirementCalculator from "./pages/retirement-calculator";
import TipCalculator from "./pages/tip-calculator";
import AprCalculator from "./pages/apr-calculator";
import RoiCalculator from "./pages/roi-calculator";
import BreakEvenCalculator from "./pages/break-even-calculator";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/tvm" component={TvmCalculator} />
      <Route path="/loan" component={LoanCalculator} />
      <Route path="/currency" component={CurrencyConverter} />
      <Route path="/compound-interest" component={CompoundInterest} />
      <Route path="/credit-card" component={CreditCardPayoff} />
      <Route path="/retirement" component={RetirementCalculator} />
      <Route path="/tip" component={TipCalculator} />
      <Route path="/apr" component={AprCalculator} />
      <Route path="/roi" component={RoiCalculator} />
      <Route path="/break-even" component={BreakEvenCalculator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CurrencyProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </CurrencyProvider>
    </QueryClientProvider>
  );
}

export default App;
