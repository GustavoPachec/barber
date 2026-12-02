export const permissionDefinitions = [
  { key: "dashboard:read", name: "Ver dashboard", module: "dashboard" },
  { key: "agenda:read", name: "Ver agenda", module: "agenda" },
  { key: "agenda:write", name: "Gerenciar agenda", module: "agenda" },
  { key: "clients:read", name: "Ver clientes", module: "clients" },
  { key: "clients:write", name: "Gerenciar clientes", module: "clients" },
  {
    key: "professionals:read",
    name: "Ver profissionais",
    module: "professionals",
  },
  {
    key: "professionals:write",
    name: "Gerenciar profissionais",
    module: "professionals",
  },
  { key: "services:read", name: "Ver serviços", module: "services" },
  { key: "services:write", name: "Gerenciar serviços", module: "services" },
  { key: "finance:read", name: "Ver financeiro", module: "finance" },
  { key: "finance:write", name: "Gerenciar financeiro", module: "finance" },
  {
    key: "commissions:read",
    name: "Ver comissões",
    module: "commissions",
  },
  {
    key: "commissions:write",
    name: "Gerenciar comissões",
    module: "commissions",
  },
  { key: "inventory:read", name: "Ver estoque", module: "inventory" },
  {
    key: "inventory:write",
    name: "Gerenciar estoque",
    module: "inventory",
  },
  { key: "sales:read", name: "Ver vendas", module: "sales" },
  { key: "sales:write", name: "Gerenciar vendas", module: "sales" },
  { key: "reports:read", name: "Ver relatórios", module: "reports" },
  { key: "whatsapp:read", name: "Ver conversas", module: "whatsapp" },
  {
    key: "whatsapp:write",
    name: "Gerenciar WhatsApp",
    module: "whatsapp",
  },
  { key: "ai:use", name: "Usar assistente", module: "ai" },
  { key: "ai:approve", name: "Aprovar operações da IA", module: "ai" },
  {
    key: "settings:write",
    name: "Gerenciar configurações",
    module: "settings",
  },
] as const

export type PermissionKey = (typeof permissionDefinitions)[number]["key"]

export const rolePermissionMap = {
  OWNER: permissionDefinitions.map((permission) => permission.key),
  ADMIN: permissionDefinitions
    .filter((permission) => permission.key !== "settings:write")
    .map((permission) => permission.key),
  BARBER: [
    "agenda:read",
    "agenda:write",
    "clients:read",
    "services:read",
    "commissions:read",
  ],
} as const satisfies Record<string, readonly PermissionKey[]>

export type RoleKey = keyof typeof rolePermissionMap
