import { UserModel, IUser } from '../models/user.model.js';
import type { UserRole } from '@travelx/contracts';

export class UserRepository {
  async findById(id: string): Promise<IUser | null> {
    return UserModel.findById(id);
  }

  async findByEmail(email: string, includePassword = false): Promise<IUser | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    operatorApproved?: boolean;
    active?: boolean;
  }): Promise<IUser> {
    return UserModel.create(data);
  }

  async findPendingOperators(): Promise<IUser[]> {
    return UserModel.find({
      role: 'operator',
      operatorApproved: false,
      active: true
    }).sort({ createdAt: -1 });
  }

  async approveOperator(id: string): Promise<IUser | null> {
    return UserModel.findOneAndUpdate(
      { _id: id, role: 'operator', active: true },
      { $set: { operatorApproved: true } },
      { new: true }
    );
  }

  async updateActiveStatus(id: string, active: boolean): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, { $set: { active } }, { new: true });
  }
}

export const userRepository = new UserRepository();

