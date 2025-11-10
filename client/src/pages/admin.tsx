import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Shield, Database, Cross, Sparkles } from "lucide-react";

interface UserData {
  id: number;
  isAdmin: boolean;
  displayName: string;
}

export default function Admin() {
  const [, setLocation] = useLocation();
  const { data, isLoading } = useQuery<{ user: UserData | null }>({
    queryKey: ["/api/me"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const user = data?.user;

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Authentication Required
            </CardTitle>
            <CardDescription>
              You must be signed in to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => window.location.href = "/api/login"} className="w-full" data-testid="button-admin-login">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user.isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Access Denied
            </CardTitle>
            <CardDescription>
              You do not have permission to access the admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => setLocation("/")} variant="outline" className="w-full" data-testid="button-go-home">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-primary mb-2" data-testid="heading-admin-dashboard">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground">
          Manage game content and educational resources
        </p>
      </div>

      <Tabs defaultValue="mass-parts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4" data-testid="tabs-admin">
          <TabsTrigger value="mass-parts" data-testid="tab-mass-parts">
            <Cross className="h-4 w-4 mr-2" />
            Mass Parts
          </TabsTrigger>
          <TabsTrigger value="liturgical-objects" data-testid="tab-liturgical-objects">
            <Sparkles className="h-4 w-4 mr-2" />
            Liturgical Objects
          </TabsTrigger>
          <TabsTrigger value="sacraments" data-testid="tab-sacraments">
            <Database className="h-4 w-4 mr-2" />
            Sacraments
          </TabsTrigger>
          <TabsTrigger value="saints" data-testid="tab-saints">
            <Shield className="h-4 w-4 mr-2" />
            Saints
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mass-parts">
          <Card>
            <CardHeader>
              <CardTitle>Mass Parts Management</CardTitle>
              <CardDescription>
                Manage the order and parts of the Holy Mass for different age groups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Mass Parts management coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="liturgical-objects">
          <Card>
            <CardHeader>
              <CardTitle>Liturgical Objects Management</CardTitle>
              <CardDescription>
                Manage sacred objects used during Mass and their educational content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Liturgical Objects management coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sacraments">
          <Card>
            <CardHeader>
              <CardTitle>Sacraments Management</CardTitle>
              <CardDescription>
                Manage content for the seven sacraments quiz game
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Sacraments management coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saints">
          <Card>
            <CardHeader>
              <CardTitle>Saints Management</CardTitle>
              <CardDescription>
                Manage saint biographies, feast days, and trivia content
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Saints management coming soon</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
