jest.mock('../../models', () => ({

  Tenant: {
    count: jest.fn(),
    findAll: jest.fn(),
    findByPk: jest.fn(),
  },
  User: {
    count: jest.fn(),
    findOne: jest.fn(),
  },
  Document: {
    count: jest.fn(),
  },
}));

const AdminService = require('../../services/admin');
const { Tenant, User, Document } = require('../../models');

describe('Admin Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getSystemStats', () => {
    it('should return correct stats', async () => {
      Tenant.count.mockResolvedValue(5);
      User.count.mockResolvedValue(20);
      Document.count.mockResolvedValue(100);

      const stats = await AdminService.getSystemStats();

      expect(stats).toEqual({
        tenants: 5,
        users: 20,
        documents: 100,
        storage: '50.00 MB',
      });
    });
  });

  describe('listTenants', () => {
    it('should return formatted tenant list', async () => {
      const mockTenants = [
        {
          id: 1,
          name: 'T1',
          plan: 'free',
          status: 'active',
          createdAt: new Date(),
          Users: [{}, {}],
          Documents: [{}],
        },
      ];
      Tenant.findAll.mockResolvedValue(mockTenants);

      const result = await AdminService.listTenants();
      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('userCount', 2);
      expect(result[0]).toHaveProperty('docCount', 1);
    });
  });

  describe('suspendTenant', () => {
    it('should toggle status', async () => {
      const mockTenant = { id: 1, status: 'active', save: jest.fn() };
      Tenant.findByPk.mockResolvedValue(mockTenant);

      const result = await AdminService.suspendTenant(1);
      
      expect(mockTenant.status).toBe('suspended');
      expect(mockTenant.save).toHaveBeenCalled();
      expect(result.status).toBe('suspended');
    });

    it('should toggle status back to active', async () => {
      const mockTenant = { id: 1, status: 'suspended', save: jest.fn() };
      Tenant.findByPk.mockResolvedValue(mockTenant);

      const result = await AdminService.suspendTenant(1);
      
      expect(mockTenant.status).toBe('active');
      expect(result.status).toBe('active');
    });

    it('should throw 404 if tenant not found', async () => {
      Tenant.findByPk.mockResolvedValue(null);
      await expect(AdminService.suspendTenant(99))
        .rejects.toEqual({ status: 404, message: 'Tenant not found' });
    });
  });

  describe('promoteToSuperAdmin', () => {
    it('should promote user', async () => {
      const mockUser = { email: 'admin@test.com', role: 'member', save: jest.fn() };
      User.findOne.mockResolvedValue(mockUser);

      await AdminService.promoteToSuperAdmin('admin@test.com');
      
      expect(mockUser.role).toBe('super_admin');
      expect(mockUser.save).toHaveBeenCalled();
    });

    it('should throw 404 if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      await expect(AdminService.promoteToSuperAdmin('no@test.com'))
        .rejects.toEqual({ status: 404, message: 'User not found' });
    });
  });
});
