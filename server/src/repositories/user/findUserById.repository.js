import { User } from '../../models/index.js';

const findUserByIdRepository = (userId, session = null) => {
  return User.findById(userId).select('-password').session(session);
};

export default findUserByIdRepository;
