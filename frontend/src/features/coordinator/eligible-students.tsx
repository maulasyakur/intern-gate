import { useState } from 'react'
import {
  FileSpreadsheet,
  Eye,
  Trash2,
  Upload,
  Download,
} from 'lucide-react'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileUpload } from '@/components/file-upload'
import { SimpleTable } from '@/components/simple-table'
import { StatCard } from '@/components/stat-card'

type EligibleListEntry = {
  id: number
  semester: string
  course: 'BBM325' | 'BBM425'
  studentCount: number
  uploadDate: string
  isActive: boolean
}

const mockLists: EligibleListEntry[] = [
  { id: 1, semester: '2025-2026 Fall', course: 'BBM325', studentCount: 48, uploadDate: '2025-09-10', isActive: true },
  { id: 2, semester: '2025-2026 Fall', course: 'BBM425', studentCount: 32, uploadDate: '2025-09-10', isActive: true },
  { id: 3, semester: '2025-2026 Spring', course: 'BBM325', studentCount: 52, uploadDate: '2026-02-15', isActive: false },
  { id: 4, semester: '2025-2026 Spring', course: 'BBM425', studentCount: 28, uploadDate: '2026-02-15', isActive: false },
  { id: 5, semester: '2024-2025 Fall', course: 'BBM325', studentCount: 45, uploadDate: '2024-09-12', isActive: false },
  { id: 6, semester: '2024-2025 Fall', course: 'BBM425', studentCount: 30, uploadDate: '2024-09-12', isActive: false },
]

export function CoordinatorEligibleStudents() {
  const [lists, setLists] = useState<EligibleListEntry[]>(mockLists)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<string>('')
  const [semesterInput, setSemesterInput] = useState('2025-2026 Fall')

  const totalStudents = lists.reduce((sum, l) => sum + l.studentCount, 0)
  const activeLists = lists.filter((l) => l.isActive).length

  const handleUpload = () => {
    if (!selectedFile) {
      toast.error('Please select a file to upload')
      return
    }
    if (!selectedCourse) {
      toast.error('Please select a course')
      return
    }

    const newEntry: EligibleListEntry = {
      id: Date.now(),
      semester: semesterInput || '2025-2026 Fall',
      course: selectedCourse as 'BBM325' | 'BBM425',
      studentCount: Math.floor(Math.random() * 30) + 20,
      uploadDate: format(new Date(), 'yyyy-MM-dd'),
      isActive: true,
    }
    setLists((prev) => [newEntry, ...prev])
    setSelectedFile(null)
    setSelectedCourse('')
    toast.success(`Eligible list for ${selectedCourse} uploaded successfully (mock)`)
  }

  return (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <div>
          <p className='text-sm text-muted-foreground'>Coordinator Portal</p>
          <h1 className='text-2xl font-bold tracking-tight'>Eligible Student Lists</h1>
        </div>
      </div>

      <div className='mb-4 grid gap-4 sm:grid-cols-3'>
        <StatCard label='Total Lists' value={lists.length} sub='All uploaded lists' icon={FileSpreadsheet} color='blue' />
        <StatCard label='Total Students' value={totalStudents} sub='Across all semesters' icon={FileSpreadsheet} color='green' />
        <StatCard label='Active Lists' value={activeLists} sub='Currently in use' icon={FileSpreadsheet} color='purple' />
      </div>

      <Card className='mb-4'>
        <CardHeader>
          <div className='flex items-center justify-between'>
            <div>
              <CardTitle>Upload BİLSİS Export</CardTitle>
              <CardDescription>
                Upload an Excel or CSV file exported from BİLSİS containing eligible students for BBM325 or BBM425
              </CardDescription>
            </div>
            <Button
              variant='outline'
              size='sm'
              onClick={() => toast.success('Template downloaded (mock)')}
            >
              <Download className='mr-2 h-4 w-4' />
              Template
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <FileUpload
              accept='.xlsx,.csv'
              value={selectedFile}
              onChange={(file) => setSelectedFile(file)}
              maxSizeLabel='Max 10 MB'
            />
            <div className='grid gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='course'>Course</Label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger id='course'>
                    <SelectValue placeholder='Select course' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='BBM325'>BBM325</SelectItem>
                    <SelectItem value='BBM425'>BBM425</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='semester'>Semester</Label>
                <Input
                  id='semester'
                  value={semesterInput}
                  onChange={(e) => setSemesterInput(e.target.value)}
                  placeholder='e.g. 2025-2026 Fall'
                />
              </div>
            </div>
            <Button onClick={handleUpload} className='w-full sm:w-auto'>
              <Upload className='mr-2 h-4 w-4' />
              Upload List
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Imported Lists</CardTitle>
          <CardDescription>Previously uploaded eligible student lists</CardDescription>
        </CardHeader>
        <CardContent>
          <SimpleTable
            data={lists}
            rowKey='id'
            columns={[
              {
                header: 'Semester',
                cell: (l: EligibleListEntry) => <span className='font-medium'>{l.semester}</span>,
              },
              {
                header: 'Course',
                className: 'text-muted-foreground',
                cell: (l: EligibleListEntry) => <Badge variant='outline'>{l.course}</Badge>,
              },
              {
                header: 'Students',
                className: 'text-muted-foreground',
                cell: (l: EligibleListEntry) => l.studentCount,
              },
              {
                header: 'Uploaded',
                className: 'text-muted-foreground',
                cell: (l: EligibleListEntry) => l.uploadDate,
              },
              {
                header: 'Status',
                cell: (l: EligibleListEntry) => (
                  <Badge variant={l.isActive ? 'default' : 'secondary'}>
                    {l.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                ),
              },
              {
                header: '',
                cell: (l: EligibleListEntry) => (
                  <div className='flex gap-1'>
                    <Button
                      size='icon'
                      variant='ghost'
                      onClick={(e) => {
                        e.stopPropagation()
                        toast.info(`Viewing ${l.course} list for ${l.semester} (mock)`)
                      }}
                    >
                      <Eye className='h-4 w-4' />
                    </Button>
                    <Button
                      size='icon'
                      variant='ghost'
                      onClick={(e) => {
                        e.stopPropagation()
                        setLists((prev) => prev.filter((x) => x.id !== l.id))
                        toast.success('List deleted (mock)')
                      }}
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  </div>
                ),
              },
            ]}
            emptyMessage='No eligible lists uploaded yet'
          />
        </CardContent>
      </Card>
    </>
  )
}
