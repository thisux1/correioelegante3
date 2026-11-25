// Setup global para todos os testes: define variáveis de ambiente e mocka o Prisma.
import { vi, beforeEach } from 'vitest';

// ── Variáveis de ambiente ────────────────────────────────────────────────────
process.env.JWT_SECRET = 'test-jwt-secret-32chars-minimum!!';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-32chars-min!!';
process.env.ADMIN_EMAILS = 'admin@example.com,test@example.com';
process.env.NODE_ENV = 'test';

// ── Mock global do Prisma ────────────────────────────────────────────────────
// Intercepta o módulo antes de qualquer import nos testes.
vi.mock('../utils/prisma', () => ({
    prisma: {
        user: {
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },

        userConsent: {
            findMany: vi.fn(),
        },
        subscription: {
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            findMany: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            delete: vi.fn(),
        },
        message: {
            findUnique: vi.fn(),
            findMany: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn(),
            delete: vi.fn(),
        },
        page: {
            findUnique: vi.fn(),
            findMany: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn(),
            delete: vi.fn(),
        },
        asset: {
            findUnique: vi.fn(),
            findMany: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn(),
            delete: vi.fn(),
        },
        mediaJob: {
            findUnique: vi.fn(),
            findFirst: vi.fn(),
            findMany: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            updateMany: vi.fn(),
        },
        refundRequest: {
            findMany: vi.fn(),
            findFirst: vi.fn(),
            create: vi.fn(),
        },
        supportTicket: {
            findUnique: vi.fn(),
            findMany: vi.fn(),
            findFirst: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
            count: vi.fn(),
        },
        supportTicketReply: {
            findMany: vi.fn(),
            create: vi.fn(),
            deleteMany: vi.fn(),
        },
        $transaction: vi.fn(async (arg: unknown) => {
            if (Array.isArray(arg)) {
                return Promise.all(arg);
            }
            if (typeof arg === 'function') {
                return (arg as (tx: unknown) => Promise<unknown>)({
                    mediaJob: { update: vi.fn() },
                    asset: { update: vi.fn() },
                    subscription: { create: vi.fn() },
                    user: { update: vi.fn() },
                    page: { updateMany: vi.fn() },
                    message: { updateMany: vi.fn() },
                });
            }
            return arg;
        }),
    },
}));

// ── Limpa todos os mocks entre cada teste ───────────────────────────────────
beforeEach(() => {
    vi.clearAllMocks();
});
