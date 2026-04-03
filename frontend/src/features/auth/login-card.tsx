import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Logo from "@/components/logo"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LoginFormStudent from "./login-form-student"
import LoginFormStaff from "./login-form-staff"

export function LoginCard({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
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
          <Tabs defaultValue="students">
            <TabsList className="w-full">
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="staff">Staff</TabsTrigger>
            </TabsList>
            <TabsContent value="students">
              <LoginFormStudent />
            </TabsContent>
            <TabsContent value="staff">
              <LoginFormStaff />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
