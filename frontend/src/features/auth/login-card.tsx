import { cn } from "@/lib/utils"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import Logo from "@/components/logo"
import { AlertCircleIcon } from "lucide-react"
import { Item, ItemContent, ItemMedia } from "@/components/ui/item"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LoginFormStudent from "./login-form-student"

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
          <CardDescription>
            <Item variant="muted">
              <ItemMedia variant="icon">
                <AlertCircleIcon />
              </ItemMedia>
              <ItemContent>
                Students log in using their cs.hacettepe.edu.tr institutional
                email. No password required — a one-time login link is sent to
                your inbox each time.
              </ItemContent>
            </Item>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="students" orientation="vertical">
            <TabsList>
              <TabsTrigger value="students">Students</TabsTrigger>
              <TabsTrigger value="password">Password</TabsTrigger>
            </TabsList>
            <TabsContent value="students">
              <LoginFormStudent />
            </TabsContent>
            <TabsContent value="password">
              Change your password here.
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
