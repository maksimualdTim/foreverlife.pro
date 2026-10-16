import { useTranslation } from 'react-i18next';
import { money } from '@/features/commerce/components';
import i18n from '@/i18n';
import { useState } from 'react';

import {
  Label,
  ListBox,
  Pagination as HeroPagination,
  Select,
  Table,
} from '@heroui/react';

import { router } from '@inertiajs/react';

import { ChevronDown, ChevronUp } from 'lucide-react';

import BanUserModal from './ban-user-modal';
import EditUserModal from './edit-user-modal';
import UserActions from './user-actions';
import UsersSearch from './users-search';

import type {
  AdminUser,
  AdminUserSort,
  BanFilter,
  Market,
  MarketFilter,
  Pagination,
  SortDirection,
  UserRankValue,
  UsersFilters,
} from '../types';
import { UserRole } from '@/features/office/types';

type Props = {
  users: Pagination<AdminUser>;
  filters: UsersFilters;
};

type PaginationItem = number | 'ellipsis-left' | 'ellipsis-right';

const MARKET_OPTIONS: Array<{
  value: MarketFilter;
  label: string;
}> = [
  {
    value: 'all',
    label: 'Все ветки',
  },
  {
    value: 'uz',
    label: 'Узбекистан',
  },
  {
    value: 'kz',
    label: 'Казахстан',
  },
];

const RANK_OPTIONS: Array<{
  value: string;
  label: string;
}> = [
  {
    value: 'all',
    label: 'Все статусы',
  },
  {
    value: '-1',
    label: 'Без статуса',
  },
  {
    value: '0',
    label: 'Партнёр',
  },
  {
    value: '1',
    label: 'Лидер',
  },
  {
    value: '2',
    label: 'Бронза',
  },
  {
    value: '3',
    label: 'Серебро',
  },
  {
    value: '4',
    label: 'Золото',
  },
  {
    value: '5',
    label: 'Платина',
  },
  {
    value: '6',
    label: 'Рубин',
  },
  {
    value: '7',
    label: 'Изумруд',
  },
  {
    value: '8',
    label: 'Бриллиант',
  },
  {
    value: '9',
    label: 'Прайм',
  },
];

const BAN_OPTIONS = [
  {
    value: 'all',
    label: 'Все',
  },
  {
    value: 'banned',
    label: 'Заблокированные',
  },
  {
    value: 'not_banned',
    label: 'Не заблокированные',
  },
] as const;

const ROLE_LABELS: Record<UserRole, string> = {
  partner: 'Партнер',
  manager: 'Менеджер',
  storekeeper: 'Склад',
  accountant: 'Бухгалтер',
  admin: 'Администратор',
};

type NavigateParams = {
  search?: string | null;

  rank?: UserRankValue | null;

  ban?: Exclude<BanFilter, 'all'> | null;

  market?: Market | null;

  sort?: AdminUserSort | null;

  direction?: SortDirection;

  page?: number;
};

function formatNumber(value: string): string {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return '0';
  }

  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits: 2,
  }).format(number);
}

function formatMoney(value: string): string {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return '0';
  }

  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(number);
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',

    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function buildPaginationItems(
  currentPage: number,
  lastPage: number,
): PaginationItem[] {
  if (lastPage <= 1) {
    return [];
  }

  if (lastPage <= 7) {
    return Array.from(
      {
        length: lastPage,
      },
      (_, index) => index + 1,
    );
  }

  const pages = new Set<number>([
    1,
    lastPage,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  const normalized = Array.from(pages)
    .filter((page) => page >= 1 && page <= lastPage)
    .sort((a, b) => a - b);

  const result: PaginationItem[] = [];

  normalized.forEach((page, index) => {
    const previous = normalized[index - 1];

    if (previous !== undefined && page - previous > 1) {
      result.push(previous === 1 ? 'ellipsis-left' : 'ellipsis-right');
    }

    result.push(page);
  });

  return result;
}

type SortColumnProps = {
  label: string;

  sort: AdminUserSort;

  activeSort: AdminUserSort | null;

  direction: SortDirection;

  onSort: (sort: AdminUserSort) => void;
};

function SortColumn({
  label,
  sort,
  activeSort,
  direction,
  onSort,
}: SortColumnProps) {
  const isActive = activeSort === sort;

  return (
    <button
      type="button"
      className="
        flex
        items-center
        gap-1
        whitespace-nowrap
        text-left
        font-medium
      "
      onClick={() => onSort(sort)}
    >
      {label}

      {isActive &&
        (direction === 'asc' ? (
          <ChevronUp size={14} />
        ) : (
          <ChevronDown size={14} />
        ))}
    </button>
  );
}

export default function UsersTable({ users, filters }: Props) {
  useTranslation();
  const [loading, setLoading] = useState(false);

  const [editUser, setEditUser] = useState<AdminUser | null>(null);

  const [editOpen, setEditOpen] = useState(false);

  const [banUser, setBanUser] = useState<AdminUser | null>(null);

  const [banOpen, setBanOpen] = useState(false);

  const navigate = (changes: NavigateParams) => {
    const next = {
      search: changes.search !== undefined ? changes.search : filters.search,

      rank: changes.rank !== undefined ? changes.rank : filters.rank,

      ban: changes.ban !== undefined ? changes.ban : filters.ban,

      market: changes.market !== undefined ? changes.market : filters.market,

      sort: changes.sort !== undefined ? changes.sort : filters.sort,

      direction: changes.direction ?? filters.direction,

      page: changes.page ?? 1,
    };

    const params: Record<string, string | number> = {};

    if (next.search) {
      params.search = next.search;
    }

    if (next.rank !== null) {
      params.rank = next.rank;
    }

    if (next.ban) {
      params.ban = next.ban;
    }

    if (next.market) {
      params.market = next.market;
    }

    if (next.sort) {
      params.sort = next.sort;

      params.direction = next.direction;
    }

    if (next.page > 1) {
      params.page = next.page;
    }

    router.get('/office/admin/users', params, {
      preserveState: true,
      preserveScroll: true,
      replace: true,

      only: ['users', 'filters'],

      onStart: () => {
        setLoading(true);
      },

      onFinish: () => {
        setLoading(false);
      },
    });
  };

  const handleMarketChange = (value: React.Key | null) => {
    if (value === null || value === 'all') {
      navigate({
        market: null,
      });

      return;
    }

    navigate({
      market: String(value) as Market,
    });
  };

  const handleRankChange = (value: React.Key | null) => {
    if (value === null || value === 'all') {
      navigate({
        rank: null,
      });

      return;
    }

    navigate({
      rank: Number(value) as UserRankValue,
    });
  };

  const handleBanChange = (value: React.Key | null) => {
    if (value === null || value === 'all') {
      navigate({
        ban: null,
      });

      return;
    }

    navigate({
      ban: String(value) as Exclude<BanFilter, 'all'>,
    });
  };

  const handleSort = (sort: AdminUserSort) => {
    if (filters.sort !== sort) {
      navigate({
        sort,
        direction: 'desc',
      });

      return;
    }

    navigate({
      sort,
      direction: filters.direction === 'desc' ? 'asc' : 'desc',
    });
  };

  const openEdit = (user: AdminUser) => {
    setEditUser(user);
    setEditOpen(true);
  };

  const openBan = (user: AdminUser) => {
    setBanUser(user);
    setBanOpen(true);
  };

  const marketValue = filters.market ?? 'all';

  const rankValue = filters.rank === null ? 'all' : String(filters.rank);

  const banValue = filters.ban ?? 'all';

  const paginationItems = buildPaginationItems(
    users.current_page,
    users.last_page,
  );

  return (
    <>
      <section
        className="
          flex
          flex-col
          gap-5
        "
      >
        <header>
          <h1
            className="
              text-2xl
              font-semibold
            "
          >
            Пользователи
          </h1>

          <p
            className="
              mt-1
              text-sm
              text-default-500
            "
          >
            Всего пользователей: {users.total}
          </p>
        </header>

        <div
          className="
            flex
            flex-col
            gap-3
            lg:flex-row
            lg:items-end
          "
        >
          <UsersSearch
            initialValue={filters.search ?? ''}
            onSearch={(search) => {
              navigate({
                search,
                page: 1,
              });
            }}
          />

          <Select
            className="
              w-full
              lg:w-56
            "
            placeholder="Все статусы"
            value={rankValue}
            onChange={handleRankChange}
          >
            <Label>Статус</Label>

            <Select.Trigger className="h-11 items-center py-0">
              <Select.Value />

              <Select.Indicator />
            </Select.Trigger>

            <Select.Popover>
              <ListBox>
                {RANK_OPTIONS.map((option) => (
                  <ListBox.Item
                    key={option.value}
                    id={option.value}
                    textValue={option.label}
                  >
                    {option.label}

                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <Select
            className="
                w-full
                lg:w-56
            "
            placeholder="Все ветки"
            value={marketValue}
            onChange={handleMarketChange}
          >
            <Label>Ветка</Label>

            <Select.Trigger className="h-11 items-center py-0">
              <Select.Value />

              <Select.Indicator />
            </Select.Trigger>

            <Select.Popover>
              <ListBox>
                {MARKET_OPTIONS.map((option) => (
                  <ListBox.Item
                    key={option.value}
                    id={option.value}
                    textValue={option.label}
                  >
                    {option.label}

                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>

          <Select
            className="
              w-full
              lg:w-56
            "
            placeholder="Все"
            value={banValue}
            onChange={handleBanChange}
          >
            <Label>Бан</Label>

            <Select.Trigger className="h-11 items-center py-0">
              <Select.Value />

              <Select.Indicator />
            </Select.Trigger>

            <Select.Popover>
              <ListBox>
                {BAN_OPTIONS.map((option) => (
                  <ListBox.Item
                    key={option.value}
                    id={option.value}
                    textValue={option.label}
                  >
                    {option.label}

                    <ListBox.ItemIndicator />
                  </ListBox.Item>
                ))}
              </ListBox>
            </Select.Popover>
          </Select>
        </div>

        <div className={loading ? 'pointer-events-none opacity-60' : undefined}>
          <Table>
            <Table.ScrollContainer>
              <Table.Content
                aria-label="Пользователи"
                className="
                  min-w-[1750px]
                "
              >
                <Table.Header>
                  <Table.Column id="id">ID</Table.Column>

                  <Table.Column id="name" isRowHeader>
                    Имя
                  </Table.Column>

                  <Table.Column id="balance">
                    <SortColumn
                      label="Баланс"
                      sort="balance"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="expected_income">
                    <SortColumn
                      label="Ожидаемый доход"
                      sort="expected_income"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="sponsor">Спонсор ID</Table.Column>

                  <Table.Column id="rank">Статус</Table.Column>

                  <Table.Column id="role">Роль</Table.Column>

                  <Table.Column id="market">Ветка</Table.Column>

                  <Table.Column id="left_volume">
                    <SortColumn
                      label="Левая"
                      sort="left_volume"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="right_volume">
                    <SortColumn
                      label="Правая"
                      sort="right_volume"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="left_without_upgrade">
                    <SortColumn
                      label="Левая без Upgrade"
                      sort="left_volume_without_upgrade"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="right_without_upgrade">
                    <SortColumn
                      label="Правая без Upgrade"
                      sort="right_volume_without_upgrade"
                      activeSort={filters.sort}
                      direction={filters.direction}
                      onSort={handleSort}
                    />
                  </Table.Column>

                  <Table.Column id="ban">Бан</Table.Column>

                  <Table.Column id="registered_at">
                    Дата регистрации
                  </Table.Column>

                  <Table.Column id="actions">Действия</Table.Column>
                </Table.Header>

                <Table.Body
                  items={users.data}
                  renderEmptyState={() => (
                    <div
                      className="
                        py-10
                        text-center
                        text-sm
                        text-default-500
                      "
                    >
                      Пользователи не найдены
                    </div>
                  )}
                >
                  {(user) => (
                    <Table.Row id={user.id}>
                      <Table.Cell>
                        <span
                          className="
                            font-medium
                          "
                        >
                          {user.id}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <div
                          className="
                            min-w-48
                          "
                        >
                          <div
                            className="
                              font-medium
                            "
                          >
                            {user.firstName} {user.lastName}
                          </div>

                          <div
                            className="
                              text-xs
                              text-default-500
                            "
                          >
                            {user.phone}
                          </div>
                        </div>
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className="
                            whitespace-nowrap
                          "
                        >
                          {money(user.balance)}
                          <span className="mt-1 block text-xs text-default-500">
                            {i18n.t('commerce.gift_balance')}:{' '}
                            {money(user.giftBalance)}
                          </span>
                          {user.balanceReviewRequired && (
                            <span className="mt-1 block text-xs text-warning-700">
                              {i18n.t('commerce.reviewBalance')}
                            </span>
                          )}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className="
                            whitespace-nowrap
                          "
                        >
                          {formatMoney(user.expectedIncome)}
                        </span>
                      </Table.Cell>

                      <Table.Cell>{user.sponsorId ?? '—'}</Table.Cell>

                      <Table.Cell className="min-w-[120px]">
                        <span
                          className="
                        inline-flex
                        whitespace-nowrap
                        rounded-full
                        bg-default-100
                        px-2.5
                        py-1
                        text-xs
                        font-medium
                        "
                        >
                          {user.rank?.label ?? 'Без статуса'}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className="
                            whitespace-nowrap
                          "
                        >
                          {ROLE_LABELS[user.role] ?? user.role}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className="
                            whitespace-nowrap
                          "
                        >
                          {user.market}
                        </span>
                      </Table.Cell>

                      <Table.Cell>{formatNumber(user.leftVolume)}</Table.Cell>

                      <Table.Cell>{formatNumber(user.rightVolume)}</Table.Cell>

                      <Table.Cell>
                        {formatNumber(user.leftVolumeWithoutUpgrade)}
                      </Table.Cell>

                      <Table.Cell>
                        {formatNumber(user.rightVolumeWithoutUpgrade)}
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className={
                            user.isBanned
                              ? `
                                inline-flex
                                rounded-full
                                bg-danger-50
                                px-2.5
                                py-1
                                text-xs
                                font-medium
                                text-danger
                              `
                              : `
                                inline-flex
                                rounded-full
                                bg-success-50
                                px-2.5
                                py-1
                                text-xs
                                font-medium
                                text-success
                              `
                          }
                        >
                          {user.isBanned ? 'Заблокирован' : 'Активен'}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <span
                          className="
                            whitespace-nowrap
                          "
                        >
                          {formatDate(user.registeredAt)}
                        </span>
                      </Table.Cell>

                      <Table.Cell>
                        <UserActions
                          user={user}
                          onEdit={openEdit}
                          onBan={openBan}
                        />
                      </Table.Cell>
                    </Table.Row>
                  )}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>

            {users.last_page > 1 && (
              <Table.Footer
                className="
                  flex
                  flex-wrap
                  items-center
                  justify-between
                  gap-3
                "
              >
                <div
                  className="
                    text-sm
                    text-default-500
                  "
                >
                  {users.from ?? 0}–{users.to ?? 0} из {users.total}
                </div>

                <HeroPagination size="sm">
                  <HeroPagination.Content>
                    <HeroPagination.Item>
                      <HeroPagination.Previous
                        isDisabled={users.current_page <= 1}
                        onPress={() =>
                          navigate({
                            page: users.current_page - 1,
                          })
                        }
                      >
                        <HeroPagination.PreviousIcon />
                      </HeroPagination.Previous>
                    </HeroPagination.Item>

                    {paginationItems.map((item) => {
                      if (
                        item === 'ellipsis-left' ||
                        item === 'ellipsis-right'
                      ) {
                        return (
                          <HeroPagination.Item key={item}>
                            <HeroPagination.Ellipsis />
                          </HeroPagination.Item>
                        );
                      }

                      return (
                        <HeroPagination.Item key={item}>
                          <HeroPagination.Link
                            isActive={users.current_page === item}
                            onPress={() =>
                              navigate({
                                page: item,
                              })
                            }
                          >
                            {item}
                          </HeroPagination.Link>
                        </HeroPagination.Item>
                      );
                    })}

                    <HeroPagination.Item>
                      <HeroPagination.Next
                        isDisabled={users.current_page >= users.last_page}
                        onPress={() =>
                          navigate({
                            page: users.current_page + 1,
                          })
                        }
                      >
                        <HeroPagination.NextIcon />
                      </HeroPagination.Next>
                    </HeroPagination.Item>
                  </HeroPagination.Content>
                </HeroPagination>
              </Table.Footer>
            )}
          </Table>
        </div>
      </section>

      <EditUserModal
        user={editUser}
        isOpen={editOpen}
        onOpenChange={setEditOpen}
      />

      <BanUserModal user={banUser} isOpen={banOpen} onOpenChange={setBanOpen} />
    </>
  );
}
