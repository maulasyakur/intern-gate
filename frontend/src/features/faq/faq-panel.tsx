'use client'

import * as React from 'react'
import { useState } from 'react'
import {
  HelpCircle,
  Plus,
  Pencil,
  Trash2,
  Megaphone,
  ChevronDown,
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

import { useAuthStore } from '@/stores/auth-store'

type Announcement = {
  id: string
  title: string
  body: string
  createdAt: Date
  expiresAt: Date | null
  createdBy: string
}

type FaqItem = {
  id: string
  question: string
  answer: string
  displayOrder: number
}

const mockAnnouncements: Announcement[] = [
  {
    id: '1',
    title: 'BBM425 Internship Deadline: June 15, 2026',
    body: 'All third-year students (BBM425) must submit their commitment documents by June 15, 2026. Late submissions will not be accepted without a documented excuse.',
    createdAt: new Date('2026-05-01'),
    expiresAt: new Date('2026-06-15'),
    createdBy: 'Coordinator',
  },
  {
    id: '2',
    title: 'New: Multidisciplinary Internship Policy Update',
    body: 'Starting Fall 2026, all multidisciplinary internships require pre-approval from the Academic Advisor before submission. Please consult with your assigned advisor early.',
    createdAt: new Date('2026-04-20'),
    expiresAt: null,
    createdBy: 'Coordinator',
  },
  {
    id: '3',
    title: 'Supervisor Evaluation Form Updated',
    body: 'The supervisor evaluation form has been updated to include a new section on digital competency assessment. Supervisors will see the updated form when reviewing student reports.',
    createdAt: new Date('2026-04-10'),
    expiresAt: null,
    createdBy: 'Admin',
  },
]

const mockFaqItems: FaqItem[] = [
  {
    id: '1',
    question: 'How do I apply for an internship?',
    answer:
      'Navigate to "Register Internship" from the sidebar or click "New Application" on the dashboard. Fill in the required details including company information and submit your application for coordinator approval.',
    displayOrder: 1,
  },
  {
    id: '2',
    question: 'What documents do I need to submit?',
    answer:
      'You will need to submit your internship report in PDF format. For BBM425 (third-year) students, a multidisciplinary commitment document approved by your advisor is also required.',
    displayOrder: 2,
  },
  {
    id: '3',
    question: 'How long does the approval process take?',
    answer:
      'The coordinator typically reviews applications within 3-5 business days. You will receive email notifications about the status of your application.',
    displayOrder: 3,
  },
  {
    id: '4',
    question: 'Can I change my internship company after approval?',
    answer:
      'Once your internship is approved, changes require a new application. Please withdraw your current registration and submit a new one. Contact your coordinator for exceptional cases.',
    displayOrder: 4,
  },
  {
    id: '5',
    question: 'What happens if I miss the report deadline?',
    answer:
      'Missing the deadline may result in an unsuccessful internship outcome. Contact your coordinator immediately if you anticipate any delays.',
    displayOrder: 5,
  },
  {
    id: '6',
    question: 'How many working days are required?',
    answer:
      'BBM325 requires 90 working days and BBM425 requires 20 working days. You can track your progress on the dashboard.',
    displayOrder: 6,
  },
  {
    id: '7',
    question: 'How does the supervisor confirmation work?',
    answer:
      'Once your registration is approved by the coordinator, your company supervisor will receive an email with a unique link and a 6-digit OTP. They must verify and confirm your internship start.',
    displayOrder: 7,
  },
  {
    id: '8',
    question: 'What is a multidisciplinary internship?',
    answer:
      'A multidisciplinary internship involves components from multiple academic disciplines. Third-year students must submit a commitment document signed by their academic advisor for these internships.',
    displayOrder: 8,
  },
]

function isCoordinatorOrAdmin(user: AuthUser | null): boolean {
  return (
    user?.role?.includes('COORDINATOR') ||
    user?.role?.includes('ADMIN') ||
    false
  )
}

type FormMode = 'create' | 'edit'

function AnnouncementFormDialog({
  open,
  onOpenChange,
  mode,
  initialData,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: FormMode
  initialData?: Announcement
  onSubmit: (data: { title: string; body: string; expiresAt: string }) => void
}) {
  const [title, setTitle] = useState(initialData?.title ?? '')
  const [body, setBody] = useState(initialData?.body ?? '')
  const [expiresAt, setExpiresAt] = useState(
    initialData?.expiresAt ? format(initialData.expiresAt, 'yyyy-MM-dd') : ''
  )

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      key={mode + (initialData?.id ?? '')}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'New Announcement' : 'Edit Announcement'}
          </DialogTitle>
        </DialogHeader>
        <div className='space-y-4 py-2'>
          <div className='space-y-2'>
            <Label htmlFor='title'>Title</Label>
            <Input
              id='title'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='Announcement title'
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='body'>Body</Label>
            <Textarea
              id='body'
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder='Announcement content'
              rows={4}
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='expiresAt'>Expiry Date (optional)</Label>
            <Input
              id='expiresAt'
              type='date'
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!title.trim() || !body.trim()) {
                toast.error('Title and body are required')
                return
              }
              onSubmit({ title: title.trim(), body: body.trim(), expiresAt })
              onOpenChange(false)
            }}
          >
            {mode === 'create' ? 'Post' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function FaqFormDialog({
  open,
  onOpenChange,
  mode,
  initialData,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: FormMode
  initialData?: FaqItem
  onSubmit: (data: { question: string; answer: string }) => void
}) {
  const [question, setQuestion] = useState(initialData?.question ?? '')
  const [answer, setAnswer] = useState(initialData?.answer ?? '')

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      key={mode + (initialData?.id ?? '')}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Add FAQ Entry' : 'Edit FAQ Entry'}
          </DialogTitle>
        </DialogHeader>
        <div className='space-y-4 py-2'>
          <div className='space-y-2'>
            <Label htmlFor='question'>Question</Label>
            <Input
              id='question'
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='Enter the question'
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='answer'>Answer</Label>
            <Textarea
              id='answer'
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder='Enter the answer'
              rows={4}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              if (!question.trim() || !answer.trim()) {
                toast.error('Question and answer are required')
                return
              }
              onSubmit({ question: question.trim(), answer: answer.trim() })
              onOpenChange(false)
            }}
          >
            {mode === 'create' ? 'Add' : 'Save'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AnnouncementCard({
  announcement,
  canEdit,
  onEdit,
  onDelete,
}: {
  announcement: Announcement
  canEdit: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const isExpired =
    announcement.expiresAt && new Date(announcement.expiresAt) < new Date()

  return (
    <Card className={isExpired ? 'opacity-60' : ''}>
      <CardHeader className='pb-3'>
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-start gap-3'>
            <div className='flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-950'>
              <Megaphone className='h-4 w-4 text-red-600' />
            </div>
            <div>
              <CardTitle className='text-base leading-snug'>
                {announcement.title}
              </CardTitle>
              <div className='mt-1 flex items-center gap-2'>
                <Badge variant='outline' className='text-xs'>
                  {format(announcement.createdAt, 'MMM d, yyyy')}
                </Badge>
                {announcement.expiresAt && (
                  <Badge variant='secondary' className='text-xs'>
                    Expires {format(announcement.expiresAt, 'MMM d')}
                  </Badge>
                )}
                {isExpired && (
                  <Badge variant='destructive' className='text-xs'>
                    Expired
                  </Badge>
                )}
              </div>
            </div>
          </div>
          {canEdit && (
            <div className='flex flex-shrink-0 gap-1'>
              <Button
                variant='ghost'
                size='icon'
                onClick={onEdit}
                className='h-8 w-8'
              >
                <Pencil className='h-3.5 w-3.5' />
              </Button>
              <Button
                variant='ghost'
                size='icon'
                onClick={onDelete}
                className='h-8 w-8 text-destructive'
              >
                <Trash2 className='h-3.5 w-3.5' />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className='pt-0'>
        <p className='text-sm text-muted-foreground'>{announcement.body}</p>
        <button
          type='button'
          onClick={() => setExpanded(!expanded)}
          className='mt-2 flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground'
        >
          <span>{expanded ? 'Show less' : 'Read more'}</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
      </CardContent>
    </Card>
  )
}

function FaqItemRow({
  item,
  canEdit,
  onEdit,
  onDelete,
}: {
  item: FaqItem
  canEdit: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className='border-b border-border/50 last:border-0'>
      <div className='flex items-center gap-2 py-3'>
        <button
          type='button'
          onClick={() => setIsOpen(!isOpen)}
          className='flex flex-1 items-center justify-between text-left text-sm font-medium hover:text-foreground/80'
        >
          <span>{item.question}</span>
          <ChevronDown
            className={`h-4 w-4 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {canEdit && (
          <div className='flex flex-shrink-0 gap-1'>
            <Button
              variant='ghost'
              size='icon'
              onClick={onEdit}
              className='h-7 w-7'
            >
              <Pencil className='h-3 w-3' />
            </Button>
            <Button
              variant='ghost'
              size='icon'
              onClick={onDelete}
              className='h-7 w-7 text-destructive'
            >
              <Trash2 className='h-3 w-3' />
            </Button>
          </div>
        )}
      </div>
      {isOpen && (
        <div className='pb-3 pl-0 text-sm text-muted-foreground'>
          {item.answer}
        </div>
      )}
    </div>
  )
}

type AuthUser = {
  email: string
  role: string[]
  exp: number
  mustChangePassword: boolean
}

export function FaqPanel() {
  const auth = useAuthStore((state) => state.auth)
  const user = auth.user
  const canEdit = isCoordinatorOrAdmin(user)

  const [announcements, setAnnouncements] =
    useState<Announcement[]>(mockAnnouncements)
  const [faqItems, setFaqItems] = useState<FaqItem[]>(mockFaqItems)

  const [announcementDialogOpen, setAnnouncementDialogOpen] = useState(false)
  const [announcementEditData, setAnnouncementEditData] = useState<
    Announcement | undefined
  >()
  const [announcementDialogMode, setAnnouncementDialogMode] =
    useState<FormMode>('create')

  const [faqDialogOpen, setFaqDialogOpen] = useState(false)
  const [faqEditData, setFaqEditData] = useState<FaqItem | undefined>()
  const [faqDialogMode, setFaqDialogMode] = useState<FormMode>('create')

  const openCreateAnnouncement = () => {
    setAnnouncementEditData(undefined)
    setAnnouncementDialogMode('create')
    setAnnouncementDialogOpen(true)
  }

  const openEditAnnouncement = (a: Announcement) => {
    setAnnouncementEditData(a)
    setAnnouncementDialogMode('edit')
    setAnnouncementDialogOpen(true)
  }

  const handleAnnouncementSubmit = (data: {
    title: string
    body: string
    expiresAt: string
  }) => {
    if (announcementDialogMode === 'create') {
      setAnnouncements((prev) => [
        {
          id: crypto.randomUUID(),
          title: data.title,
          body: data.body,
          createdAt: new Date(),
          expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
          createdBy: user?.email ?? 'Unknown',
        },
        ...prev,
      ])
      toast.success('Announcement posted')
    } else {
      setAnnouncements((prev) =>
        prev.map((a) =>
          a.id === announcementEditData?.id
            ? {
                ...a,
                title: data.title,
                body: data.body,
                expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
              }
            : a
        )
      )
      toast.success('Announcement updated')
    }
  }

  const handleDeleteAnnouncement = (id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id))
    toast.success('Announcement deleted')
  }

  const openCreateFaq = () => {
    setFaqEditData(undefined)
    setFaqDialogMode('create')
    setFaqDialogOpen(true)
  }

  const openEditFaq = (item: FaqItem) => {
    setFaqEditData(item)
    setFaqDialogMode('edit')
    setFaqDialogOpen(true)
  }

  const handleFaqSubmit = (data: { question: string; answer: string }) => {
    if (faqDialogMode === 'create') {
      setFaqItems((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          question: data.question,
          answer: data.answer,
          displayOrder: prev.length + 1,
        },
      ])
      toast.success('FAQ entry added')
    } else {
      setFaqItems((prev) =>
        prev.map((f) =>
          f.id === faqEditData?.id
            ? { ...f, question: data.question, answer: data.answer }
            : f
        )
      )
      toast.success('FAQ entry updated')
    }
  }

  const handleDeleteFaq = (id: string) => {
    setFaqItems((prev) => prev.filter((f) => f.id !== id))
    toast.success('FAQ entry deleted')
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Help Center</p>
          <h1 className='text-2xl font-bold tracking-tight'>
            FAQ & Announcements
          </h1>
        </div>
        {canEdit && (
          <Button onClick={openCreateAnnouncement} size='sm'>
            <Plus className='mr-2 h-4 w-4' />
            New Announcement
          </Button>
        )}
      </div>

      {announcements.length > 0 && (
        <div className='mb-6 space-y-3'>
          {announcements.map((a) => (
            <AnnouncementCard
              key={a.id}
              announcement={a}
              canEdit={canEdit}
              onEdit={() => openEditAnnouncement(a)}
              onDelete={() => handleDeleteAnnouncement(a.id)}
            />
          ))}
        </div>
      )}

      <Card>
        <CardHeader className='pb-2'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-950'>
                <HelpCircle className='h-4 w-4 text-purple-600' />
              </div>
              <div>
                <CardTitle className='text-base'>
                  Frequently Asked Questions
                </CardTitle>
                <CardDescription>
                  Find answers to common questions
                </CardDescription>
              </div>
            </div>
            {canEdit && (
              <Button variant='outline' size='sm' onClick={openCreateFaq}>
                <Plus className='mr-2 h-4 w-4' />
                Add Question
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {faqItems.map((item) => (
            <FaqItemRow
              key={item.id}
              item={item}
              canEdit={canEdit}
              onEdit={() => openEditFaq(item)}
              onDelete={() => handleDeleteFaq(item.id)}
            />
          ))}
        </CardContent>
      </Card>

      <AnnouncementFormDialog
        open={announcementDialogOpen}
        onOpenChange={setAnnouncementDialogOpen}
        mode={announcementDialogMode}
        initialData={announcementEditData}
        onSubmit={handleAnnouncementSubmit}
      />

      <FaqFormDialog
        open={faqDialogOpen}
        onOpenChange={setFaqDialogOpen}
        mode={faqDialogMode}
        initialData={faqEditData}
        onSubmit={handleFaqSubmit}
      />
    </>
  )
}
