<script setup lang="ts">
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  type SidebarProps,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Boxes,
  Briefcase,
  Building,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChartColumnBig,
  ChartPie,
  ClipboardList,
  KeyRound,
  LockKeyhole,
  LayoutDashboard,
  Megaphone,
  Pill,
  DoorOpen,
  ScrollText,
  ReceiptText,
  Settings2,
  ShieldCheck,
  Stethoscope,
  UserRoundSearch,
  Users,
  UsersRound,
  type LucideIcon,
  Hospital,
} from 'lucide-vue-next'
import NavMain from './NavMain.vue'

const props = defineProps<SidebarProps>()

const { open } = useSidebar()
const { can } = usePermissions()

const data: { navMain: { title: string; url: string; icon: LucideIcon; permission?: string }[] } = {
  navMain: [
    {
      title: 'Pulpit',
      url: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Ogłoszenia',
      url: '/announcements',
      permission: 'announcement.view',
      icon: Megaphone,
    },
    {
      title: 'Pracownicy',
      url: '/users',
      permission: 'user.view',
      icon: Users,
    },
    {
      title: 'Pacjenci',
      url: '/patients',
      permission: 'patient.view',
      icon: UserRoundSearch,
    },
    {
      title: 'Mój grafik',
      url: '/schedule',
      permission: 'own-schedule.view',
      icon: CalendarCheck,
    },
    {
      title: 'Grafik pracowników',
      url: '/employee-schedule',
      permission: 'employee-schedule.view',
      icon: CalendarRange,
    },
    {
      title: 'Grafik wizyt',
      url: '/schedule-room',
      permission: 'calendar.view',
      icon: CalendarDays,
    },
    {
      title: 'Grafik lekarzy',
      url: '/schedule-doctors',
      permission: 'calendar.view',
      icon: CalendarClock,
    },
    {
      title: 'Gabinety',
      url: '/rooms',
      permission: 'room.view',
      icon: DoorOpen,
    },
    {
      title: 'Recepty',
      url: '/prescriptions',
      permission: 'prescription.view',
      icon: ScrollText,
    },
    {
      title: 'Faktury',
      url: '/invoices',
      permission: 'invoice.view',
      icon: ReceiptText,
    },
    {
      title: 'Stanowiska',
      url: '/job-positions',
      permission: 'jobPosition.view',
      icon: Briefcase,
    },
    {
      title: 'Statystyki pracowników',
      url: '/statistics',
      permission: 'statistics.view',
      icon: ChartColumnBig,
    },
    {
      title: 'Statystyki GUS',
      url: '/statistics/gus',
      permission: 'statistics.view',
      icon: ChartPie,
    },
    {
      title: 'Usługi',
      url: '/treatments',
      permission: 'dentalExamination.view',
      icon: ClipboardList,
    },
    {
      title: 'Materiały',
      url: '/materials',
      permission: 'material.view',
      icon: Boxes,
    },
    {
      title: 'Leki',
      url: '/medicines',
      permission: 'medicine.view',
      icon: Pill,
    },
    {
      title: 'Działy',
      url: '/departments',
      permission: 'department.view',
      icon: Building,
    },
    {
      title: 'Role',
      url: '/roles',
      permission: 'role.view',
      icon: ShieldCheck,
    },
    {
      title: 'Grupy uprawnień',
      url: '/permission-groups',
      permission: 'permission-group.view',
      icon: KeyRound,
    },
    {
      title: 'Uprawnienia',
      url: '/permissions',
      permission: 'permission.view',
      icon: LockKeyhole,
    },
    {
      title: 'Grupy użytkowników',
      url: '/user-groups',
      permission: 'user-group.view',
      icon: UsersRound,
    },
    {
      title: 'Dane placówki',
      url: '/facility',
      permission: 'facility.view',
      icon: Hospital,
    },
    {
      title: 'Firmy',
      url: '/companies',
      permission: 'company.view',
      icon: Building2,
    },
  ],
}

const navItems = computed(() =>
  data.navMain.filter((item) => !item.permission || can(item.permission)),
)
</script>

<template>
  <Sidebar v-bind="props" collapsible="icon">
    <SidebarHeader :class="open ? 'border-b' : 'border-b-0'">
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton size="lg" as-child>
            <button>
              <div
                class="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"
              >
                <Stethoscope class="size-4" />
              </div>
              <div class="flex flex-col gap-0.5 leading-none">
                <span class="font-semibold">DentApp</span>
                <span class="text-muted-foreground text-xs">Klinika Stomatologiczna</span>
              </div>
            </button>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>
      <NavMain :items="navItems" />
    </SidebarContent>
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton :tooltip="'Ustawienia'" @click="navigateTo('/settings/notifications')">
            <Settings2 />
            <span>Ustawienia</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
</template>
