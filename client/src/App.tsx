import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Landing from "@/pages/landing";
import ThreadList from "@/pages/thread-list";
import ThreadDetail from "@/pages/thread-detail";
import NewThread from "@/pages/new-thread";
import NotFound from "@/pages/not-found";
import { isAuthenticated } from "@/lib/auth";
import { useEffect, useState } from "react";
import { initializeStorageSync } from "@/lib/storage-sync";
import { forumWS } from "@/lib/websocket";

function ProtectedRoute({ component: Component }: { component: () => JSX.Element | null }) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      setShouldRender(true);
    }
  }, []);

  if (!isAuthenticated()) {
    return <Redirect to="/" />;
  }

  if (!shouldRender) {
    return null;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/threads">
        {() => <ProtectedRoute component={ThreadList} />}
      </Route>
      <Route path="/threads/new">
        {() => <ProtectedRoute component={NewThread} />}
      </Route>
      <Route path="/threads/:id">
        {() => <ProtectedRoute component={ThreadDetail} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    initializeStorageSync();
    forumWS.connect();
  }, []);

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
