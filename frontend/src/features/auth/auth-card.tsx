import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Logo from "@/components/logo"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LoginForm from "./login-form"
import RegisterForm from "./register-form"

interface AuthCardProps {
  defaultTab?: "login" | "register"
}

export function AuthCard({ defaultTab = "login" }: AuthCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="mb-4 flex items-center gap-2">
          <Logo />
          <div>
            <div className="text-lg font-bold text-accent">InternGate</div>
            <div className="text-sm text-muted-foreground">
              Hacettepe University · CS Department
            </div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue={defaultTab}>
          <TabsList className="w-full">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <LoginForm />
          </TabsContent>
          <TabsContent value="register">
            <RegisterForm />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
