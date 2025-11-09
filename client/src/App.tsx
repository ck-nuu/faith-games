import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import GameSelection from "@/pages/game-selection";
import OrderOfMass from "@/pages/order-of-mass";
import NameThatObject from "@/pages/name-that-object";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/games/:ageGroup" component={GameSelection} />
      <Route path="/games/:ageGroup/order-of-mass" component={OrderOfMass} />
      <Route path="/games/:ageGroup/name-that-object" component={NameThatObject} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
