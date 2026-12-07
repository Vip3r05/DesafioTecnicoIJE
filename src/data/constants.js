export const TASK_STATUSES = ['a fazer', 'em curso', 'feito'];

export const STATUS_MODIFIER_MAP = {
  'a fazer': 'todo',
  'em curso': 'in-progress',
  feito: 'done',
};

export const DEFAULT_MAX_TASKS = '5';

export const DEFAULT_SORT_BY = 'created';
export const DEFAULT_SORT_DIRECTION = 'asc';

export const SORT_OPTIONS = [
  { value: 'created', label: 'Criação' },
  { value: 'deadline', label: 'Prazo' },
  { value: 'assignee', label: 'Responsável' },
  { value: 'department', label: 'Departamento' },
  { value: 'status', label: 'Estado' },
];

export const DEPARTMENTS = [
  'Financeiro e Administrativo',
  'Inovação e Projetos',
  'Marketing e Design',
  'Recursos Humanos',
  'Relações Externas',
  'Técnico e Desenvolvimento',
];
