'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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
import { $api } from '@/lib/api'

import { useAuthStore } from '@/stores/auth-store'

type Announcement = {
  id: number
  title: string
  body: string
  publishedAt: string
  expiresAt: string | null
}

type FaqItem = {
  id: number
  question: string
  answer: string
  displayOrder: number
}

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
    initialData?.expiresAt
      ? format(new Date(initialData.expiresAt), 'yyyy-MM-dd')
      : ''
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
                  {format(new Date(announcement.publishedAt), 'MMM d, yyyy')}
                </Badge>
                {announcement.expiresAt && (
                  <Badge variant='secondary' className='text-xs'>
                    Expires {format(new Date(announcement.expiresAt), 'MMM d')}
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
        <p className='text-sm text-muted-foreground'>
          {expanded
            ? announcement.body
            : `${announcement.body.slice(0, 240)}${announcement.body.length > 240 ? '...' : ''}`}
        </p>
        {announcement.body.length > 240 && (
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
        )}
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
  const queryClient = useQueryClient()

  const {
    data: announcements = [],
    isLoading: isAnnouncementsLoading,
    isError: isAnnouncementsError,
  } = useQuery({
    queryKey: ['announcements'],
    queryFn: async () => {
      const { data, error } = await ($api as any).GET('/api/v1/announcements')
      if (error) throw new Error('Failed to fetch announcements')
      return (data ?? []) as Announcement[]
    },
  })

  const {
    data: faqItems = [],
    isLoading: isFaqLoading,
    isError: isFaqError,
  } = useQuery({
    queryKey: ['faq-entries'],
    queryFn: async () => {
      const { data, error } = await ($api as any).GET('/api/v1/faq')
      if (error) throw new Error('Failed to fetch FAQ entries')
      return (data ?? []) as FaqItem[]
    },
  })

  const createAnnouncementMutation = useMutation({
    mutationFn: async (data: { title: string; body: string; expiresAt: string }) => {
      const { error } = await ($api as any).POST('/api/v1/announcements', {
        body: {
          title: data.title,
          body: data.body,
          expiresAt: data.expiresAt ? `${data.expiresAt}T23:59:59` : null,
        },
      })
      if (error) throw new Error('Failed to post announcement')
    },
    onSuccess: () => {
      toast.success('Announcement posted')
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
    },
    onError: () => toast.error('Failed to post announcement'),
  })

  const updateAnnouncementMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number
      data: { title: string; body: string; expiresAt: string }
    }) => {
      const { error } = await ($api as any).PUT('/api/v1/announcements/{id}', {
        params: { path: { id } },
        body: {
          title: data.title,
          body: data.body,
          expiresAt: data.expiresAt ? `${data.expiresAt}T23:59:59` : null,
        },
      })
      if (error) throw new Error('Failed to update announcement')
    },
    onSuccess: () => {
      toast.success('Announcement updated')
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
    },
    onError: () => toast.error('Failed to update announcement'),
  })

  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await ($api as any).DELETE('/api/v1/announcements/{id}', {
        params: { path: { id } },
      })
      if (error) throw new Error('Failed to delete announcement')
    },
    onSuccess: () => {
      toast.success('Announcement deleted')
      queryClient.invalidateQueries({ queryKey: ['announcements'] })
    },
    onError: () => toast.error('Failed to delete announcement'),
  })

  const createFaqMutation = useMutation({
    mutationFn: async (data: { question: string; answer: string }) => {
      const { error } = await ($api as any).POST('/api/v1/faq', {
        body: {
          question: data.question,
          answer: data.answer,
          displayOrder: faqItems.length + 1,
        },
      })
      if (error) throw new Error('Failed to add FAQ entry')
    },
    onSuccess: () => {
      toast.success('FAQ entry added')
      queryClient.invalidateQueries({ queryKey: ['faq-entries'] })
    },
    onError: () => toast.error('Failed to add FAQ entry'),
  })

  const updateFaqMutation = useMutation({
    mutationFn: async ({
      id,
      data,
      displayOrder,
    }: {
      id: number
      data: { question: string; answer: string }
      displayOrder: number
    }) => {
      const { error } = await ($api as any).PUT('/api/v1/faq/{id}', {
        params: { path: { id } },
        body: {
          question: data.question,
          answer: data.answer,
          displayOrder,
        },
      })
      if (error) throw new Error('Failed to update FAQ entry')
    },
    onSuccess: () => {
      toast.success('FAQ entry updated')
      queryClient.invalidateQueries({ queryKey: ['faq-entries'] })
    },
    onError: () => toast.error('Failed to update FAQ entry'),
  })

  const deleteFaqMutation = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await ($api as any).DELETE('/api/v1/faq/{id}', {
        params: { path: { id } },
      })
      if (error) throw new Error('Failed to delete FAQ entry')
    },
    onSuccess: () => {
      toast.success('FAQ entry deleted')
      queryClient.invalidateQueries({ queryKey: ['faq-entries'] })
    },
    onError: () => toast.error('Failed to delete FAQ entry'),
  })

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
      createAnnouncementMutation.mutate(data)
      return
    }

    if (!announcementEditData) return
    updateAnnouncementMutation.mutate({ id: announcementEditData.id, data })
  }

  const handleDeleteAnnouncement = (id: number) => {
    deleteAnnouncementMutation.mutate(id)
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
      createFaqMutation.mutate(data)
      return
    }

    if (!faqEditData) return
    updateFaqMutation.mutate({
      id: faqEditData.id,
      data,
      displayOrder: faqEditData.displayOrder,
    })
  }

  const handleDeleteFaq = (id: number) => {
    deleteFaqMutation.mutate(id)
  }

  const isLoading = isAnnouncementsLoading || isFaqLoading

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

      {isLoading && (
        <Card className='mb-6'>
          <CardContent className='pt-6 text-sm text-muted-foreground'>
            Loading FAQ and announcements...
          </CardContent>
        </Card>
      )}

      {(isAnnouncementsError || isFaqError) && (
        <Card className='mb-6 border-destructive/40'>
          <CardContent className='pt-6 text-sm text-destructive'>
            Failed to load FAQ data. Please refresh the page.
          </CardContent>
        </Card>
      )}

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
          {faqItems.length === 0 ? (
            <p className='text-sm text-muted-foreground'>
              No FAQ entries available yet.
            </p>
          ) : (
            faqItems.map((item) => (
              <FaqItemRow
                key={item.id}
                item={item}
                canEdit={canEdit}
                onEdit={() => openEditFaq(item)}
                onDelete={() => handleDeleteFaq(item.id)}
              />
            ))
          )}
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
