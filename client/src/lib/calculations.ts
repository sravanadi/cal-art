// Time Value of Money calculations
export interface TvmInputs {
  presentValue: number;
  futureValue: number;
  interestRate: number;
  periods: number;
  payment: number;
  annuityDue: boolean;
}

export interface TvmResults {
  calculatedValue: number;
  calculatedField: string;
  description: string;
}

export function calculateTvm(inputs: Partial<TvmInputs>, solveFor: string): TvmResults {
  const { presentValue = 0, futureValue = 0, interestRate = 0, periods = 0, payment = 0, annuityDue = false } = inputs;
  const rate = interestRate / 100;
  
  let calculatedValue = 0;
  let description = "";

  switch (solveFor) {
    case 'fv':
      if (payment === 0) {
        calculatedValue = presentValue * Math.pow(1 + rate, periods);
      } else {
        const annuityMultiplier = annuityDue ? (1 + rate) : 1;
        calculatedValue = presentValue * Math.pow(1 + rate, periods) + 
                         payment * annuityMultiplier * ((Math.pow(1 + rate, periods) - 1) / rate);
      }
      description = `Future value after ${periods} periods at ${interestRate}% interest`;
      break;
      
    case 'pv':
      if (payment === 0) {
        calculatedValue = futureValue / Math.pow(1 + rate, periods);
      } else {
        const annuityMultiplier = annuityDue ? (1 + rate) : 1;
        calculatedValue = futureValue / Math.pow(1 + rate, periods) - 
                         payment * annuityMultiplier * ((1 - Math.pow(1 + rate, -periods)) / rate);
      }
      description = `Present value needed to reach $${futureValue} future value`;
      break;
      
    case 'payment':
      if (presentValue === 0 && futureValue === 0) {
        calculatedValue = 0;
      } else {
        const annuityMultiplier = annuityDue ? (1 + rate) : 1;
        const pvOfFv = futureValue / Math.pow(1 + rate, periods);
        calculatedValue = (presentValue + pvOfFv) * rate / (annuityMultiplier * (1 - Math.pow(1 + rate, -periods)));
      }
      description = `Payment required per period`;
      break;
      
    case 'rate':
      // Simplified rate calculation (would need iterative method for exact solution)
      if (presentValue > 0 && futureValue > 0 && periods > 0) {
        calculatedValue = (Math.pow(futureValue / presentValue, 1 / periods) - 1) * 100;
        description = `Interest rate required`;
      }
      break;
      
    case 'periods':
      if (presentValue > 0 && futureValue > 0 && rate > 0) {
        calculatedValue = Math.log(futureValue / presentValue) / Math.log(1 + rate);
        description = `Number of periods required`;
      }
      break;
  }

  return {
    calculatedValue,
    calculatedField: solveFor,
    description
  };
}

// Loan calculations
export interface LoanInputs {
  loanAmount: number;
  interestRate: number;
  loanTermYears: number;
  paymentFrequency: 'monthly' | 'biweekly' | 'weekly';
}

export interface LoanResults {
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
  paymentFrequency: string;
}

export function calculateLoan(inputs: LoanInputs): LoanResults {
  const { loanAmount, interestRate, loanTermYears, paymentFrequency } = inputs;
  
  let paymentsPerYear = 12;
  if (paymentFrequency === 'biweekly') paymentsPerYear = 26;
  if (paymentFrequency === 'weekly') paymentsPerYear = 52;
  
  const totalPayments = loanTermYears * paymentsPerYear;
  const periodicRate = (interestRate / 100) / paymentsPerYear;
  
  const monthlyPayment = loanAmount * (periodicRate * Math.pow(1 + periodicRate, totalPayments)) / 
                        (Math.pow(1 + periodicRate, totalPayments) - 1);
  
  const totalPayment = monthlyPayment * totalPayments;
  const totalInterest = totalPayment - loanAmount;

  return {
    monthlyPayment,
    totalInterest,
    totalPayment,
    paymentFrequency
  };
}

// Compound Interest calculations
export interface CompoundInterestInputs {
  principal: number;
  annualRate: number;
  timeYears: number;
  compoundingFrequency: number;
  monthlyContribution: number;
}

export interface CompoundInterestResults {
  futureValue: number;
  totalContributions: number;
  interestEarned: number;
}

export function calculateCompoundInterest(inputs: CompoundInterestInputs): CompoundInterestResults {
  const { principal, annualRate, timeYears, compoundingFrequency, monthlyContribution } = inputs;
  
  const rate = annualRate / 100;
  const n = compoundingFrequency;
  const t = timeYears;
  
  // Principal compound interest
  const principalFv = principal * Math.pow(1 + rate / n, n * t);
  
  // Monthly contributions compound interest
  const monthlyRate = rate / 12;
  const totalMonths = timeYears * 12;
  const contributionsFv = monthlyContribution * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate);
  
  const futureValue = principalFv + contributionsFv;
  const totalContributions = principal + (monthlyContribution * totalMonths);
  const interestEarned = futureValue - totalContributions;

  return {
    futureValue,
    totalContributions,
    interestEarned
  };
}

export interface CreditCardInputs {
  balance: number;
  interestRate: number;
  monthlyPayment: number;
}

export interface CreditCardResults {
  timeToPayoff: number;
  totalInterestPaid: number;
  totalAmountPaid: number;
}

export function calculateCreditCardPayoff(inputs: CreditCardInputs): CreditCardResults {
  const { balance, interestRate, monthlyPayment } = inputs;
  const monthlyRate = (interestRate / 100) / 12;
  
  const timeToPayoff = -Math.log(1 - (balance * monthlyRate) / monthlyPayment) / Math.log(1 + monthlyRate);
  const totalAmountPaid = monthlyPayment * timeToPayoff;
  const totalInterestPaid = totalAmountPaid - balance;

  return {
    timeToPayoff,
    totalInterestPaid,
    totalAmountPaid
  };
}

export interface TipInputs {
  billAmount: number;
  tipPercentage: number;
  splitBetween: number;
}

export interface TipResults {
  tipAmount: number;
  totalBill: number;
  perPersonAmount: number;
}

export function calculateTip(inputs: TipInputs): TipResults {
  const { billAmount, tipPercentage, splitBetween } = inputs;
  
  const tipAmount = billAmount * (tipPercentage / 100);
  const totalBill = billAmount + tipAmount;
  const perPersonAmount = totalBill / splitBetween;

  return {
    tipAmount,
    totalBill,
    perPersonAmount
  };
}

// APR Calculator
export interface AprInputs {
  loanAmount: number;
  fees: number;
  interestRate: number;
  termMonths: number;
}

export interface AprResults {
  effectiveApr: number;
  totalCost: number;
  monthlyPayment: number;
  totalFees: number;
}

export function calculateApr(inputs: AprInputs): AprResults {
  const { loanAmount, fees, interestRate, termMonths } = inputs;
  
  // Calculate monthly payment based on stated interest rate
  const monthlyRate = (interestRate / 100) / 12;
  const monthlyPayment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                        (Math.pow(1 + monthlyRate, termMonths) - 1);
  
  // Total amount to be paid (including fees)
  const totalPayments = monthlyPayment * termMonths;
  const totalCost = totalPayments + fees;
  
  // Calculate effective APR using the net amount received (loan amount minus fees)
  const netLoanAmount = loanAmount - fees;
  
  // Iterative method to find APR (simplified Newton-Raphson)
  let apr = interestRate / 100;
  for (let i = 0; i < 20; i++) {
    const monthlyApr = apr / 12;
    const pv = monthlyPayment * ((1 - Math.pow(1 + monthlyApr, -termMonths)) / monthlyApr);
    const f = pv - netLoanAmount;
    const fprime = monthlyPayment * termMonths * Math.pow(1 + monthlyApr, -termMonths - 1) / 12;
    apr = apr - f / fprime;
  }
  
  const effectiveApr = apr * 100;

  return {
    effectiveApr,
    totalCost,
    monthlyPayment,
    totalFees: fees
  };
}

// ROI Calculator
export interface RoiInputs {
  initialInvestment: number;
  finalValue: number;
  additionalCosts: number;
}

export interface RoiResults {
  roiPercentage: number;
  totalGain: number;
  netProfit: number;
  totalCostBasis: number;
}

export function calculateRoi(inputs: RoiInputs): RoiResults {
  const { initialInvestment, finalValue, additionalCosts } = inputs;
  
  const totalCostBasis = initialInvestment + additionalCosts;
  const totalGain = finalValue - totalCostBasis;
  const roiPercentage = (totalGain / totalCostBasis) * 100;
  const netProfit = totalGain;

  return {
    roiPercentage,
    totalGain,
    netProfit,
    totalCostBasis
  };
}

// Break-Even Calculator (Business Operating Leverage)
export interface BreakEvenInputs {
  fixedCosts: number;
  variableCostPerUnit: number;
  salesPricePerUnit: number;
  targetProfit?: number;
}

export interface BreakEvenResults {
  breakEvenUnits: number;
  breakEvenRevenue: number;
  contributionMargin: number;
  contributionMarginRatio: number;
  unitsForTargetProfit?: number;
  revenueForTargetProfit?: number;
}

export function calculateBreakEven(inputs: BreakEvenInputs): BreakEvenResults {
  const { fixedCosts, variableCostPerUnit, salesPricePerUnit, targetProfit = 0 } = inputs;
  
  const contributionMargin = salesPricePerUnit - variableCostPerUnit;
  const contributionMarginRatio = contributionMargin / salesPricePerUnit;
  
  const breakEvenUnits = fixedCosts / contributionMargin;
  const breakEvenRevenue = breakEvenUnits * salesPricePerUnit;
  
  let unitsForTargetProfit;
  let revenueForTargetProfit;
  
  if (targetProfit > 0) {
    unitsForTargetProfit = (fixedCosts + targetProfit) / contributionMargin;
    revenueForTargetProfit = unitsForTargetProfit * salesPricePerUnit;
  }

  return {
    breakEvenUnits,
    breakEvenRevenue,
    contributionMargin,
    contributionMarginRatio,
    unitsForTargetProfit,
    revenueForTargetProfit
  };
}
