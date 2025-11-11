import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthHeader } from "@/components/AuthHeader";
import Home from "@/pages/home";
import GameSelection from "@/pages/game-selection";
import OrderOfMass from "@/pages/order-of-mass";
import NameThatObject from "@/pages/name-that-object";
import Admin from "@/pages/admin";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";

function Router() {
  useAnalytics();
  
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/games/:ageGroup" component={GameSelection} />
      <Route path="/games/:ageGroup/order-of-mass" component={OrderOfMass} />
      <Route path="/games/:ageGroup/name-that-object" component={NameThatObject} />
      <Route path="/admin/:rest*" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [location] = useLocation();
  const isAdminRoute = location.startsWith('/admin');

  useEffect(() => {
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    } else {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        {isAdminRoute ? (
          <Router />
        ) : (
          <div className="flex flex-col min-h-screen">
            <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
              <div className="container flex h-14 items-center justify-between px-4">
                <div className="font-serif text-lg font-semibold text-primary">
                  Catholic Faith Games
                </div>
                <AuthHeader />
              </div>
            </header>
            <main className="flex-1">
              <Router />
            </main>
          </div>
        )}
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
