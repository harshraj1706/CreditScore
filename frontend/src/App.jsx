import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./components/LandingPage"
import Payment from "./components/Payment"
import Success from "./components/Success"
import Failure from "./components/Failure"
import GetStarted from "./pages/GetStarted";
import PaymentDetails from "./pages/PaymentDetails";
import SignupPage from "./pages/Signup";
import SigninPage from "./pages/Signin";
import Frequency from "./pages/Frequency";
import Recharge from "./pages/Recharge";
import Bill from "./pages/Bill";
import Sms from "./pages/Sms";
import Dashboard from "./components/Dashboard";
import LoanEligibility from "./components/LoanEligibility";
import CreditScore from "./components/CreditScore";
import Certificate from "./pages/Certificate";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/get-started" element={<GetStarted />} />
        <Route path="/success" element={<Success />} />
        <Route path="/failure" element={<Failure />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/payment-details" element={<PaymentDetails />} />
        <Route path ="/signin" element={<SigninPage />} />
        <Route path="/frequency" element={<Frequency />} />
        <Route path="/recharge" element={<Recharge />} /> 
        <Route path="/bills" element={<Bill />} />  
        <Route path="/sms" element={<Sms />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/loan_eligibility" element={<LoanEligibility />} />
        <Route path="/loan-eligibility" element={<LoanEligibility />} />
        <Route path="/credit-score" element={<CreditScore />} />
        <Route path="/certificate" element={<Certificate />} />
      </Routes>

    </BrowserRouter>
  );
}

export default App;


