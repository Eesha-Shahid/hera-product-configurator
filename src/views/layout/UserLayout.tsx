import { NavLink, Outlet, useLocation } from "react-router";
import { ActionIcon, AppShell, Avatar, Badge, Box, Group, Stack, Text, Title, Tooltip, UnstyledButton } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconChevronsLeft, IconChevronsRight, IconExternalLink, IconLogout } from "@tabler/icons-react";
import { ROUTES } from "../../routing";
import { Role } from "../../types";
import { useAuthContext } from "../../lib/hooks/useAuthContext";
import { useAuth } from "../../lib/hooks/useAuth";
import { avatarColor, initials } from "../tracking/pipeline";

const BrandMark = ({ collapsed }: { collapsed: boolean }) => (
  <Group gap={10} wrap="nowrap">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#26a4a1] to-[#027774] shadow-sm">
      <Text c="white" fw={800} fz={15} lts={-0.5}>H</Text>
    </div>
    {!collapsed && (
      <div className="leading-tight">
        <Text fw={800} fz="md" lts={2} c="dark.8">HERA</Text>
        <Text fz={11} c="dimmed" mt={-2}>Sales console</Text>
      </div>
    )}
  </Group>
);

export const UserLayout = () => {
  const [opened, { toggle }] = useDisclosure(true);
  const collapsed = !opened;
  const location = useLocation();
  const { user } = useAuthContext();
  const { useLogoutMutation } = useAuth();

  const normalizedPath = location.pathname.replace(/^\/user\//, "");
  const current = ROUTES.find((r) => r.path === normalizedPath);
  const routes = ROUTES.filter((r) => r.roles.includes(user?.role as Role));

  return (
    <AppShell
      w="100%"
      style={{ alignSelf: "flex-start" }}
      transitionDuration={250}
      navbar={{ width: collapsed ? 76 : 248, breakpoint: "sm" }}
      styles={{ main: { background: "var(--mantine-color-gray-0)" } }}
    >
      <AppShell.Navbar p="md" className="flex flex-col justify-between border-r border-gray-200">
        <Stack gap="lg">
          <Group justify={collapsed ? "center" : "space-between"} wrap="nowrap">
            <BrandMark collapsed={collapsed} />
            {!collapsed && (
              <ActionIcon variant="subtle" color="gray" onClick={toggle} aria-label="Collapse sidebar">
                <IconChevronsLeft size={18} />
              </ActionIcon>
            )}
          </Group>
          {collapsed && (
            <Group justify="center">
              <ActionIcon variant="subtle" color="gray" onClick={toggle} aria-label="Expand sidebar">
                <IconChevronsRight size={18} />
              </ActionIcon>
            </Group>
          )}

          <Stack gap={4}>
            {!collapsed && <Text fz={11} fw={700} c="dimmed" tt="uppercase" lts={1} px={10} mb={4}>Workspace</Text>}
            {routes.map(({ icon, label, path }) => (
              <Tooltip label={label} position="right" disabled={!collapsed} key={path} withArrow>
                <NavLink to={path} className="no-underline">
                  {({ isActive }) => (
                    <Group
                      gap={12}
                      wrap="nowrap"
                      justify={collapsed ? "center" : "flex-start"}
                      className="rounded-lg px-2.5 py-2 transition-colors hover:bg-gray-50"
                      style={{
                        background: isActive ? "var(--mantine-color-brand-light)" : undefined,
                        color: isActive ? "var(--mantine-color-brand-9)" : "var(--mantine-color-gray-7)",
                      }}
                    >
                      <Box className="flex" style={{ color: isActive ? "var(--mantine-color-brand-9)" : "var(--mantine-color-gray-6)" }}>{icon}</Box>
                      {!collapsed && <Text fz="sm" fw={isActive ? 700 : 500}>{label}</Text>}
                    </Group>
                  )}
                </NavLink>
              </Tooltip>
            ))}
          </Stack>

          {!collapsed && (
            <a href="/" target="_blank" rel="noopener noreferrer" className="no-underline">
              <Group gap={8} px={10} c="dimmed" className="hover:text-gray-700">
                <IconExternalLink size={15} />
                <Text fz="xs">Open the 3D configurator</Text>
              </Group>
            </a>
          )}
        </Stack>

        <Stack gap="xs">
          <Group gap="sm" wrap="nowrap" justify={collapsed ? "center" : "flex-start"} className="rounded-xl border border-gray-200 p-2.5">
            <Avatar radius="xl" color={avatarColor(user?.name || "")} variant="filled" size={36}>
              <Text fz={13} fw={700}>{initials(user?.name || "")}</Text>
            </Avatar>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <Group gap={6} wrap="nowrap">
                  <Text fz="sm" fw={600} truncate>{user?.name}</Text>
                  <Badge size="xs" variant="light" radius="sm" color={user?.role === Role.Admin ? "grape" : "brand"} tt="none">
                    {user?.role === Role.Admin ? "Admin" : "Sales"}
                  </Badge>
                </Group>
                <Text fz="xs" c="dimmed" truncate>{user?.email}</Text>
              </div>
            )}
          </Group>
          <Tooltip label="Log out" position="right" disabled={!collapsed} withArrow>
            <UnstyledButton
              component={NavLink}
              to="/auth"
              onClick={() => useLogoutMutation.mutate()}
              className="rounded-lg px-2.5 py-2 hover:bg-gray-50"
            >
              <Group gap={12} justify={collapsed ? "center" : "flex-start"} c="gray.7">
                <IconLogout size={20} />
                {!collapsed && <Text fz="sm">Log out</Text>}
              </Group>
            </UnstyledButton>
          </Tooltip>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main className="min-h-screen">
        <div className="mx-auto w-full max-w-[1480px] px-6 py-8 lg:px-10">
          <div className="mb-7">
            <Title order={2} fw={800} c="dark.8">{current?.label ?? "Not found"}</Title>
            {current?.description && <Text c="dimmed" mt={4}>{current.description}</Text>}
          </div>
          <Outlet />
        </div>
      </AppShell.Main>
    </AppShell>
  );
};
