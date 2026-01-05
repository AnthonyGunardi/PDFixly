jest.mock('../../models', () => ({

  User: {
    findAll: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    destroy: jest.fn(), // If instances are mocked, this might need adjustment
  },
}));

jest.mock('bcryptjs');

const UserService = require('../../services/user');
const { User } = require('../../models');
const bcrypt = require('bcryptjs');

describe('User Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getUsersByTenant', () => {
    it('should return users for a tenant', async () => {
      const mockUsers = [{ id: 1, email: 'user@test.com', role: 'member' }];
      User.findAll.mockResolvedValue(mockUsers);

      const result = await UserService.getUsersByTenant(10);
      expect(result).toEqual(mockUsers);
      expect(User.findAll).toHaveBeenCalledWith({
        where: { tenantId: 10 },
        attributes: ['id', 'email', 'role', 'createdAt'],
      });
    });
  });

  describe('createUser', () => {
    it('should throw 409 if user exists', async () => {
      User.findOne.mockResolvedValue({ id: 1 });
      
      await expect(UserService.createUser({ email: 'exist@test.com' }, 10))
        .rejects.toEqual({ status: 409, message: 'User already exists' });
    });

    it('should create user with hashed password', async () => {
      User.findOne.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue('hashed_pw');
      User.create.mockResolvedValue({ id: 2, email: 'new@test.com', role: 'member' });

      const result = await UserService.createUser({ email: 'new@test.com', password: 'pw' }, 10);
      
      expect(result).toHaveProperty('id', 2);
      expect(bcrypt.hash).toHaveBeenCalledWith('pw', 10);
      expect(User.create).toHaveBeenCalledWith(expect.objectContaining({
        email: 'new@test.com',
        password_hash: 'hashed_pw',
        tenantId: 10
      }));
    });
  });

  describe('deleteUser', () => {
    it('should throw 400 if deleting self', async () => {
      await expect(UserService.deleteUser(5, 10, 5))
        .rejects.toEqual({ status: 400, message: 'Cannot delete yourself' });
    });

    it('should throw 404 if user not found', async () => {
      User.findOne.mockResolvedValue(null);
      await expect(UserService.deleteUser(5, 10, 99))
        .rejects.toEqual({ status: 404, message: 'User not found' });
    });

    it('should delete user if found', async () => {
      const mockUser = { destroy: jest.fn() };
      User.findOne.mockResolvedValue(mockUser);

      await UserService.deleteUser(5, 10, 99);
      expect(mockUser.destroy).toHaveBeenCalled();
    });
  });
});
