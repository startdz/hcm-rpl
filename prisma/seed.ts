import { fakerID_ID as faker } from '@faker-js/faker'
import bcrypt from 'bcryptjs'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, Role, Gender, LeaveRequestStatus, ApprovalLevel, ApprovalDecision } from '../src/generated/prisma/client.js'
import { getDatabaseUrl } from '../src/database-url.js'

const adapter = new PrismaPg({
  connectionString: getDatabaseUrl(),
})

const prisma = new PrismaClient({ adapter })

const DEFAULT_PASSWORD = 'Password123.'
const EMAIL_DOMAIN = 'company.test'
const STAFF_PER_DEPARTMENT = 3 // + 1 manager = 4 karyawan x 5 department = 20

const DEPARTMENTS = [
  'Human Resources',
  'Information Technology',
  'Finance',
  'Marketing',
  'Operations',
]

const LEAVE_TYPES = [
  { name: 'Cuti Tahunan', quota_per_year: 12 },
  { name: 'Cuti Melahirkan', quota_per_year: 90 },
  { name: 'Cuti Menikah', quota_per_year: 3 },
]

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

async function main() {
  console.log('🌱 Seeding database...')
  faker.seed(2026) // data konsisten tiap kali seed dijalankan

  // ── 1. Bersihkan data lama (urut dari child ke parent) ──
  await prisma.leaveApproval.deleteMany()
  await prisma.leaveRequest.deleteMany()
  await prisma.leaveBalance.deleteMany()
  await prisma.session.deleteMany()
  await prisma.user.deleteMany()
  await prisma.employee.deleteMany()
  await prisma.leaveType.deleteMany()
  await prisma.department.deleteMany()

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10)

  // ── 2. Master jenis cuti ──
  const leaveTypes = await Promise.all(
    LEAVE_TYPES.map((lt) => prisma.leaveType.create({ data: lt })),
  )
  console.log(`✅ ${leaveTypes.length} jenis cuti`)

  // ── 3. Department ──
  const departments = await Promise.all(
    DEPARTMENTS.map((name) => prisma.department.create({ data: { name } })),
  )
  console.log(`✅ ${departments.length} department`)

  // ── 4. Employee + User ──
  let counter = 0
  const created: {
    id: string
    gender: Gender
    name: string
    email: string
    role: Role
    department: string
  }[] = []

  async function createPerson(opts: {
    departmentId: string
    departmentName: string
    role: Role
    fixed?: { firstName: string; lastName: string; username: string; gender: Gender }
  }) {
    counter++
    const gender: Gender =
      opts.fixed?.gender ?? (faker.person.sexType() === 'male' ? 'MALE' : 'FEMALE')
    const sex = gender === 'MALE' ? 'male' : 'female'

    const firstName = opts.fixed?.firstName ?? faker.person.firstName(sex)
    const lastName = opts.fixed?.lastName ?? faker.person.lastName(sex)
    const username = opts.fixed?.username ?? `${slug(firstName)}.${slug(lastName)}${counter}`
    const email = `${username}@${EMAIL_DOMAIN}`

    const employee = await prisma.employee.create({
      data: {
        first_name: firstName,
        last_name: lastName,
        phone: faker.phone.number(),
        gender,
        full_address: `${faker.location.streetAddress()}, ${faker.location.city()}`,
        date_birth: faker.date.birthdate({ min: 22, max: 50, mode: 'age' }),
        department_id: opts.departmentId,
        user: {
          create: {
            email,
            username,
            password_hash: passwordHash,
            role: opts.role,
          },
        },
      },
    })

    created.push({
      id: employee.id,
      gender,
      name: `${firstName} ${lastName}`,
      email,
      role: opts.role,
      department: opts.departmentName,
    })
  }

  // 4a. 20 karyawan: tiap department 1 MANAGER + 3 STAFF
  for (const dept of departments) {
    await createPerson({
      departmentId: dept.id,
      departmentName: dept.name,
      role: 'MANAGER',
    })
    for (let i = 0; i < STAFF_PER_DEPARTMENT; i++) {
      await createPerson({
        departmentId: dept.id,
        departmentName: dept.name,
        role: 'STAFF',
      })
    }
  }

  // 4b. 1 akun HR (di department Human Resources)
  const hrDept = departments.find((d) => d.name === 'Human Resources')!
  await createPerson({
    departmentId: hrDept.id,
    departmentName: hrDept.name,
    role: 'HR',
    fixed: { firstName: 'Sari', lastName: 'HR', username: 'hr', gender: 'FEMALE' },
  })

  // 4c. 1 akun ADMIN (di department Information Technology)
  const itDept = departments.find((d) => d.name === 'Information Technology')!
  await createPerson({
    departmentId: itDept.id,
    departmentName: itDept.name,
    role: 'ADMIN',
    fixed: { firstName: 'Budi', lastName: 'Admin', username: 'admin', gender: 'MALE' },
  })

  console.log(`✅ ${created.length} employee + user (20 karyawan + 1 HR + 1 ADMIN)`)

  // ── 5. Jatah cuti tahun berjalan ──
  const year = new Date().getFullYear()
  const maternity = leaveTypes.find((l) => l.name === 'Cuti Melahirkan')!

  const balances = created.flatMap((emp) =>
    leaveTypes
      // cuti melahirkan hanya untuk karyawan perempuan
      .filter((lt) => !(lt.id === maternity.id && emp.gender === 'MALE'))
      .map((lt) => ({
        employee_id: emp.id,
        leave_type_id: lt.id,
        year,
        quota: lt.quota_per_year,
        used_days: 0,
      })),
  )
  await prisma.leaveBalance.createMany({ data: balances })
  console.log(`✅ ${balances.length} leave balance (${year})`)

    // ── 5b. Contoh pengajuan cuti (untuk uji halaman pemantauan) ──
  const annual = leaveTypes.find((l) => l.name === 'Cuti Tahunan')!
  const marriage = leaveTypes.find((l) => l.name === 'Cuti Menikah')!
  const staff = created.filter((c) => c.role === 'STAFF')
  const hr = created.find((c) => c.role === 'HR')!
  const managerOf = (dept: string) =>
    created.find((c) => c.role === 'MANAGER' && c.department === dept)!

  const day = (month: number, d: number) => new Date(Date.UTC(year, month - 1, d))
  const DAY_MS = 86_400_000
  const now = new Date()
  const baseDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const rel = (n: number) => new Date(baseDay + n * DAY_MS)

  type Scenario = {
    who: number // indeks di daftar staff
    type: typeof annual
    start: [number, number] | Date // <- boleh Date
    end: [number, number] | Date 
    status: LeaveRequestStatus
    approvals: { level: ApprovalLevel; decision: ApprovalDecision; note?: string }[]
  }

  const scenarios: Scenario[] = [
    { who: 0, type: annual, start: [1, 12], end: [1, 14], status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
    { who: 1, type: annual, start: [3, 9], end: [3, 13], status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
    { who: 2, type: annual, start: [5, 18], end: [5, 20], status: 'REJECTED',
      approvals: [{ level: 'MANAGER', decision: 'REJECTED', note: 'Bentrok dengan jadwal proyek tim' }] },
     { who: 3, type: annual, start: rel(-1), end: rel(1), status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
    { who: 4, type: annual, start: rel(5), end: rel(7), status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
    { who: 5, type: annual, start: [12, 22], end: [12, 24], status: 'PENDING_MANAGER', approvals: [] },
    { who: 6, type: annual, start: [12, 29], end: [12, 31], status: 'PENDING_MANAGER', approvals: [] },
    { who: 7, type: marriage, start: [11, 3], end: [11, 5], status: 'PENDING_HR',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }] },
    { who: 8, type: annual, start: [10, 13], end: [10, 14], status: 'CANCELLED', approvals: [] },
    { who: 10, type: annual, start: [2, 2], end: [2, 4], status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
    { who: 11, type: annual, start: [8, 18], end: [8, 18], status: 'APPROVED',
      approvals: [{ level: 'MANAGER', decision: 'APPROVED' }, { level: 'HR', decision: 'APPROVED' }] },
  ]

  for (const s of scenarios) {
    const emp = staff[s.who % staff.length]
    const start = s.start instanceof Date ? s.start : day(...s.start)
    const end = s.end instanceof Date ? s.end : day(...s.end)
    const totalDays = Math.round((end.getTime() - start.getTime()) / DAY_MS) + 1 // kalender, bukan hari kerja
    const requestedAt = new Date(start.getTime() - 14 * DAY_MS)

    await prisma.leaveRequest.create({
      data: {
        employee_id: emp.id,
        leave_type_id: s.type.id,
        start_date: start,
        end_date: end,
        total_days: totalDays,
        reason: faker.helpers.arrayElement([
          'Keperluan keluarga',
          'Istirahat dan liburan',
          'Mengurus dokumen pribadi',
          'Acara keluarga di luar kota',
        ]),
        status: s.status,
        created_at: requestedAt,
        approvals: {
          create: s.approvals.map((a, i) => ({
            level: a.level,
            decision: a.decision,
            note: a.note ?? null,
            approver_id: a.level === 'HR' ? hr.id : managerOf(emp.department).id,
            created_at: new Date(requestedAt.getTime() + (i + 1) * DAY_MS),
          })),
        },
      },
    })

    // cuti yang sudah disetujui HR mengurangi jatah
    if (s.status === 'APPROVED') {
      await prisma.leaveBalance.updateMany({
        where: { employee_id: emp.id, leave_type_id: s.type.id, year },
        data: { used_days: { increment: totalDays } },
      })
    }
  }
  console.log(`✅ ${scenarios.length} contoh pengajuan cuti`)

  // ── 6. Ringkasan akun ──
  console.log(`\n🔑 Semua password: ${DEFAULT_PASSWORD}`)
  console.table(
    created
      .filter((c) => c.role !== 'STAFF')
      .map(({ name, email, role, department }) => ({ name, email, role, department })),
  )
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })