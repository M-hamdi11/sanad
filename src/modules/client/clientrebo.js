import { base_rebo } from "../../common/rebosatories/base_rebo.js";
import clientmodel from "../../models/clientschema.js";

export class client_repo extends base_rebo {
  constructor() {
    super(clientmodel);
  }

  async findByEmailOrPhone({ email, phone, phoneHash }) {
    return this.findOne({
      $or: [{ email }, { phoneHash }, { phone }],
    });
  }

  async findByEmailWithPassword(email) {
    return this.findOne({ email }, "+password");
  }

  async findPhoneConflict(clientId, { phone, phoneHash }) {
    return this.findOne({
      _id: { $ne: clientId },
      $or: [{ phoneHash }, { phone }],
    });
  }

  async updateProfile(clientId, updates) {
    return this.update(clientId, updates, {
      new: true,
      runValidators: true,
    });
  }

  async findAllForAdmin(filter = {}) {
    return this.findAll(filter, {
      select: "-password -phoneHash",
      sort: { createdAt: -1 },
    });
  }
}

export const clientRepo = new client_repo();
