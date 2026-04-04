import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Logo from "@/components/logo"
import { Link } from "@tanstack/react-router"
import LoginForm from "./login-form"

export function LoginCard() {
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
        <LoginForm />
        <p className="mt-4 text-center">
          Dont't have an account?{" "}
          <Link to="/auth/register" className="text-primary hover:underline">
            Register
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
