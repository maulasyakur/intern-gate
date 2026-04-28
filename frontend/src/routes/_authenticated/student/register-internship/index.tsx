import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { createFileRoute, Link } from "@tanstack/react-router"

export const Route = createFileRoute("/_authenticated/student/register-internship/")({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mt-10 flex flex-col gap-4">
      <Card size="sm" className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>BBM325</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            This is for second year students. Multidisciplinary internships are
            not allowed for this course.
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link to="/student/register-internship/bbm325">
              Register Internship
            </Link>
          </Button>
        </CardFooter>
      </Card>
      <Card size="sm" className="mx-auto w-full max-w-sm">
        <CardHeader>
          <CardTitle>BBM425</CardTitle>
        </CardHeader>
        <CardContent>
          <p>
            This is for third year students. Multidisciplinary internships are
            mandatory for this course.
          </p>
        </CardContent>
        <CardFooter>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link to="/student/register-internship/bbm425">
              Register Internship
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
