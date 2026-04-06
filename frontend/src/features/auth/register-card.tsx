import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Logo from "@/components/logo"
import { Link } from "@tanstack/react-router"
import RegisterForm from "./register-form"

export default function RegisterCard() {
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
        <RegisterForm />
        <p className="mt-4 text-center">
          Already have an account?{" "}
          <Link
            to="/auth/login"
            search={{ redirect: "/" }}
            className="text-primary hover:underline"
          >
            Login
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
