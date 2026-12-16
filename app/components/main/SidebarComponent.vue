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
  Settings2,
  ShieldCheck,
  Stethoscope,
  UserRoundSearch,
  Users,
  UsersRound,
} from 'lucide-vue-next'
import NavMain from './NavMain.vue'

const props = defineProps<SidebarProps>()

const { open } = useSidebar()

const data = {
  navMain: [
    {
      title: 'Pulpit',
      url: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      title: 'Ogłoszenia',
      url: '/announcements',
      icon: Megaphone,
    },
    {
      title: 'Pracownicy',
      url: '/users',
      icon: Users,
    },
    {
      title: 'Pacjenci',
      url: '/patients',
      icon: UserRoundSearch,
    },
    {
      title: 'Mój grafik',
      url: '/schedule',
      icon: CalendarCheck,
    },
    {
      title: 'Grafik pracowników',
      url: '/employee-schedule',
      icon: CalendarRange,
    },
    {
      title: 'Grafik wizyt',
      url: '/schedule-room',
      icon: CalendarDays,
    },
    {
      title: 'Grafik lekarzy',
      url: '/schedule-doctors',
      icon: CalendarClock,
    },
    {
      title: 'Gabinety',
      url: '/rooms',
      icon: DoorOpen,
    },
    {
      title: 'Recepty',
      url: '/prescriptions',
      icon: ScrollText,
    },
    {
      title: 'Stanowiska',
      url: '/job-positions',
      icon: Briefcase,
    },
    {
      title: 'Statystyki pracowników',
      url: '/statistics',
      icon: ChartColumnBig,
    },
    {
      title: 'Statystyki GUS',
      url: '/statistics/gus',
      icon: ChartPie,
    },
    {
      title: 'Usługi',
      url: '/treatments',
      icon: ClipboardList,
    },
    {
      title: 'Materiały',
      url: '/materials',
      icon: Boxes,
    },
    {
      title: 'Leki',
      url: '/medicines',
      icon: Pill,
    },
    {
      title: 'Działy',
      url: '/departments',
      icon: Building,
    },
    {
      title: 'Role',
      url: '/roles',
      icon: ShieldCheck,
    },
    {
      title: 'Grupy uprawnień',
      url: '/permission-groups',
      icon: KeyRound,
    },
    {
      title: 'Uprawnienia',
      url: '/permissions',
      icon: LockKeyhole,
    },
    {
      title: 'Grupy użytkowników',
      url: '/user-groups',
      icon: UsersRound,
    },
    {
      title: 'Firmy',
      url: '/companies',
      icon: Building2,
    },
  ],
}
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
      <NavMain :items="data.navMain" />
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
