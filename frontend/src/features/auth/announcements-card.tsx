import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Bell } from "lucide-react"

export default function AnnouncementsLoginPage() {
  return (
    <Card className="sm:max-h-[50dvh]">
      <CardHeader>
        <CardTitle className="flex items-center gap-4 font-bold text-accent">
          <Bell />
          Announcements
        </CardTitle>
      </CardHeader>
      <Separator />
      <CardContent className="space-y-3">
        <AnnouncementItem />
        <Separator />
        <AnnouncementItem />
        <Separator />
        <AnnouncementItem />
      </CardContent>
    </Card>
  )
}

function AnnouncementItem() {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground uppercase">20 Mar 2026</p>
      <p>BBM325 Application Period Open</p>
      <p className="text-sm text-muted-foreground">
        2025–2026 Spring internship applications are now being accepted as of
        March 20.
      </p>
    </div>
  )
}
