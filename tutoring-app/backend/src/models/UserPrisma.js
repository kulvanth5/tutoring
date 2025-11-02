const { prisma } = require('../config/prisma');
const bcrypt = require('bcryptjs');

class UserPrisma {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.passwordHash = data.passwordHash;
    this.role = data.role;
    this.firstName = data.firstName;
    this.lastName = data.lastName;
    this.phone = data.phone;
    this.profileImageUrl = data.profileImageUrl;
    this.isVerified = data.isVerified;
    this.isActive = data.isActive;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Create a new user with role-specific profile
  static async create(userData) {
    const { email, password, role, firstName, lastName, phone } = userData;
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);
    
    // Create user with role-specific profile using transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          role: role.toLowerCase(), // Convert to lowercase to match DB
          firstName,
          lastName,
          phone: phone || null,
        },
      });

      // Create role-specific profile
      if (role.toLowerCase() === 'tutor') {
        await tx.tutor.create({
          data: {
            userId: user.id,
            qualifications: [],
            subjects: [],
            hourlyRate: 0.00,
            experienceYears: 0,
            bio: null,
            availabilitySchedule: null
          }
        });
      } else if (role.toLowerCase() === 'student') {
        await tx.student.create({
          data: {
            userId: user.id,
            gradeLevel: null,
            subjectsNeeded: [],
            learningGoals: null,
            preferredSchedule: null,
            guardianId: null
          }
        });
      } else if (role.toLowerCase() === 'guardian') {
        await tx.guardian.create({
          data: {
            userId: user.id,
            relationship: 'parent', // Default relationship
            emergencyContact: null
          }
        });
      }

      return user;
    });
    
    return new UserPrisma(result);
  }

  // Find user by email
  static async findByEmail(email) {
    const user = await prisma.user.findUnique({
      where: { email },
    });
    
    return user ? new UserPrisma(user) : null;
  }

  // Find user by phone number
  static async findByPhone(phone) {
    const user = await prisma.user.findFirst({
      where: { phone },
    });
    
    return user ? new UserPrisma(user) : null;
  }

  // Find user by ID
  static async findById(id) {
    const user = await prisma.user.findUnique({
      where: { id },
    });
    
    return user ? new UserPrisma(user) : null;
  }

  // Find user by ID with relations
  static async findByIdWithRelations(id) {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        tutor: true,
        student: true,
        guardian: true,
        notifications: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });
    
    return user ? new UserPrisma(user) : null;
  }

  // Update user
  async update(updateData) {
    const updatedUser = await prisma.user.update({
      where: { id: this.id },
      data: updateData,
    });
    
    return new UserPrisma(updatedUser);
  }

  // Update password
  async updatePassword(newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12);
    
    const updatedUser = await prisma.user.update({
      where: { id: this.id },
      data: { passwordHash },
    });
    
    return new UserPrisma(updatedUser);
  }

  // Verify user
  async verify() {
    const updatedUser = await prisma.user.update({
      where: { id: this.id },
      data: { isVerified: true },
    });
    
    return new UserPrisma(updatedUser);
  }

  // Deactivate user
  async deactivate() {
    const updatedUser = await prisma.user.update({
      where: { id: this.id },
      data: { isActive: false },
    });
    
    return new UserPrisma(updatedUser);
  }

  // Activate user
  async activate() {
    const updatedUser = await prisma.user.update({
      where: { id: this.id },
      data: { isActive: true },
    });
    
    return new UserPrisma(updatedUser);
  }

  // Delete user
  static async delete(id) {
    await prisma.user.delete({
      where: { id },
    });
  }

  // Get all users with pagination and filters
  static async findAll(filters = {}, limit = 20, offset = 0) {
    const where = {};
    
    if (filters.role) where.role = filters.role;
    if (filters.isActive !== undefined) where.isActive = filters.isActive;
    if (filters.isVerified !== undefined) where.isVerified = filters.isVerified;
    if (filters.search) {
      where.OR = [
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { email: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return users.map(user => new UserPrisma(user));
  }

  // Get user statistics
  static async getStatistics() {
    const [totalUsers, verifiedUsers, activeUsers, tutors, students, guardians] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isVerified: true } }),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: 'tutor' } }),
      prisma.user.count({ where: { role: 'student' } }),
      prisma.user.count({ where: { role: 'guardian' } }),
    ]);

    return {
      totalUsers,
      verifiedUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      tutors,
      students,
      guardians,
    };
  }

  // Verify password
  async verifyPassword(password) {
    return await bcrypt.compare(password, this.passwordHash);
  }

  // Get user profile data (without sensitive info)
  toJSON() {
    const { passwordHash, ...userData } = this;
    return userData;
  }
}

module.exports = UserPrisma;
